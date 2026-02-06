import { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useCase } from '../../../src/hooks/useCase';
import {
  Button,
  Select,
  Switch,
  Card,
  CardSection,
  Alert,
} from '../../../src/components/ui';
import {
  classify,
  getSeverityColor,
  BarcelonaStage,
} from '../../../src/core/engines/classification-engine';
import {
  ClassificationInput,
  ClassificationOutput,
  ClassificationSystem,
  GaSpecificRecommendation,
  formatGestationalAge,
} from '../../../src/lib/types';
import { Ionicons } from '@expo/vector-icons';

const CLASSIFICATION_SYSTEMS = [
  { label: 'Barcelona/Gratacós', value: 'barcelona' },
  { label: 'Neutro (sem estadiamento)', value: 'neutral' },
];

export default function ClassificationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { caseData, updateClassification } = useCase(id);

  const [system, setSystem] = useState<ClassificationSystem>('barcelona');
  const [ctgAbnormal, setCtgAbnormal] = useState(false);
  const [result, setResult] = useState<ClassificationOutput | null>(null);

  // Load existing classification data
  useEffect(() => {
    if (caseData?.classification) {
      setResult(caseData.classification);
      setSystem(caseData.classification.system);
    }
  }, [caseData?.classification]);

  const gestationalAge = caseData?.dating?.gestational_age;
  const dopplerFlags = caseData?.doppler?.flags;
  const growthPercentile = caseData?.growth?.percentiles[0]?.percentile;

  const handleCalculate = () => {
    const input: ClassificationInput = {
      system,
      gestational_age: gestationalAge,
      doppler_flags: dopplerFlags,
      growth_percentile: growthPercentile,
      ctg_abnormal: ctgAbnormal,
    };

    const classificationResult = classify(input);
    setResult(classificationResult);
    updateClassification(classificationResult);
  };

  const getStageDisplayName = (stage: string): string => {
    switch (stage) {
      case BarcelonaStage.NORMAL:
        return 'Normal';
      case BarcelonaStage.STAGE_I:
        return 'Estágio I';
      case BarcelonaStage.STAGE_II:
        return 'Estágio II';
      case BarcelonaStage.STAGE_III:
        return 'Estágio III';
      case BarcelonaStage.STAGE_IV:
        return 'Estágio IV';
      default:
        return stage;
    }
  };

  const getFlowStepColor = (status: string): string => {
    switch (status) {
      case 'passed': return '#22c55e';
      case 'current': return '#0066CC';
      case 'failed': return '#ef4444';
      case 'pending': return '#9CA3AF';
      default: return '#9CA3AF';
    }
  };

  const getFlowStepIcon = (status: string): any => {
    switch (status) {
      case 'passed': return 'checkmark';
      case 'current': return 'arrow-forward';
      case 'failed': return 'close';
      case 'pending': return 'ellipse-outline';
      default: return 'ellipse-outline';
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Current Data Summary */}
      <Card title="Dados Atuais" variant="elevated">
        <View style={styles.dataRow}>
          <Text style={styles.dataLabel}>Idade Gestacional:</Text>
          <Text style={styles.dataValue}>
            {gestationalAge ? formatGestationalAge(gestationalAge) : 'Não informada'}
          </Text>
        </View>
        <View style={styles.dataRow}>
          <Text style={styles.dataLabel}>Percentil de Crescimento:</Text>
          <Text style={styles.dataValue}>
            {growthPercentile !== undefined ? `p${growthPercentile.toFixed(1)}` : 'Não calculado'}
          </Text>
        </View>
        <View style={styles.dataRow}>
          <Text style={styles.dataLabel}>Doppler:</Text>
          <Text style={styles.dataValue}>
            {dopplerFlags ? 'Disponível' : 'Não avaliado'}
          </Text>
        </View>
      </Card>

      {/* Classification Settings */}
      <Card title="Classificação" variant="elevated" style={styles.card}>
        <Select
          label="Sistema de Classificação"
          options={CLASSIFICATION_SYSTEMS}
          value={system}
          onChange={(value) => setSystem(value as ClassificationSystem)}
        />

        <Switch
          label="CTG anormal"
          description="Cardiotocografia com padrão patológico"
          value={ctgAbnormal}
          onChange={setCtgAbnormal}
        />

        <Button
          title="Calcular Classificação"
          onPress={handleCalculate}
          fullWidth
          style={styles.calculateButton}
        />
      </Card>

      {/* Result */}
      {result && (
        <Card title="Resultado" variant="elevated" style={styles.card}>
          <View
            style={[
              styles.stageBox,
              { backgroundColor: getSeverityColor(result.severity) + '20' },
            ]}
          >
            <Text
              style={[
                styles.stageText,
                { color: getSeverityColor(result.severity) },
              ]}
            >
              {getStageDisplayName(result.stage)}
            </Text>
            <Text style={styles.severityText}>
              Gravidade: {result.severity.charAt(0).toUpperCase() + result.severity.slice(1)}
            </Text>
          </View>

          <View style={styles.descriptionBox}>
            <Text style={styles.descriptionText}>{result.description}</Text>
          </View>

          {/* Flow Summary - Visual Flowchart */}
          {result.flow_summary && (
            <CardSection title="Fluxo de Avaliação">
              <View style={styles.flowContainer}>
                {result.flow_summary.steps.map((step, i) => (
                  <View key={i} style={styles.flowStep}>
                    <View style={[
                      styles.flowIcon,
                      { backgroundColor: getFlowStepColor(step.status) }
                    ]}>
                      <Ionicons
                        name={getFlowStepIcon(step.status)}
                        size={14}
                        color="#FFFFFF"
                      />
                    </View>
                    <View style={styles.flowContent}>
                      <Text style={[
                        styles.flowStepName,
                        step.status === 'current' && styles.flowStepCurrent
                      ]}>
                        {step.name}
                      </Text>
                      {step.detail && (
                        <Text style={[
                          styles.flowStepDetail,
                          { color: getFlowStepColor(step.status) }
                        ]}>
                          {step.detail}
                        </Text>
                      )}
                    </View>
                    {i < result.flow_summary!.steps.length - 1 && (
                      <View style={styles.flowConnector} />
                    )}
                  </View>
                ))}
              </View>
            </CardSection>
          )}

          {result.criteria_met.length > 0 && (
            <CardSection title="Critérios Atendidos">
              {result.criteria_met.map((criterion, i) => (
                <View key={i} style={styles.criterionRow}>
                  <View style={styles.criterionDot} />
                  <Text style={styles.criterionText}>{criterion}</Text>
                </View>
              ))}
            </CardSection>
          )}

          {/* GA-Specific Recommendations */}
          {result.ga_specific && (
            <CardSection title={`Conduta para ${result.ga_specific.ga_range}`}>
              <View style={styles.gaSpecificBox}>
                <View style={styles.gaSpecificRow}>
                  <Ionicons name="calendar" size={16} color="#0066CC" />
                  <View style={styles.gaSpecificContent}>
                    <Text style={styles.gaSpecificLabel}>Timing do Parto</Text>
                    <Text style={styles.gaSpecificValue}>{result.ga_specific.timing_of_delivery}</Text>
                  </View>
                </View>
                <View style={styles.gaSpecificRow}>
                  <Ionicons name="pulse" size={16} color="#0066CC" />
                  <View style={styles.gaSpecificContent}>
                    <Text style={styles.gaSpecificLabel}>Monitorização</Text>
                    <Text style={styles.gaSpecificValue}>{result.ga_specific.monitoring_frequency}</Text>
                  </View>
                </View>
                {result.ga_specific.interventions.length > 0 && (
                  <View style={styles.gaSpecificRow}>
                    <Ionicons name="medkit" size={16} color="#0066CC" />
                    <View style={styles.gaSpecificContent}>
                      <Text style={styles.gaSpecificLabel}>Intervenções</Text>
                      {result.ga_specific.interventions.map((int, i) => (
                        <Text key={i} style={styles.gaSpecificIntervention}>• {int}</Text>
                      ))}
                    </View>
                  </View>
                )}
              </View>
            </CardSection>
          )}

          <CardSection title="Recomendações Gerais">
            {result.recommendations.map((rec, i) => (
              <View key={i} style={styles.recommendationRow}>
                <Text style={styles.recommendationNumber}>{i + 1}.</Text>
                <Text style={styles.recommendationText}>{rec}</Text>
              </View>
            ))}
          </CardSection>

          <Alert
            variant="success"
            message="Classificação salva automaticamente"
            style={styles.savedAlert}
          />
        </Card>
      )}

      {/* Information about Barcelona */}
      {system === 'barcelona' && (
        <Card title="Sobre a Classificação Barcelona" variant="outlined" style={styles.card}>
          <Text style={styles.infoText}>
            O protocolo Barcelona/Gratacós é um sistema de estadiamento para
            restrição de crescimento fetal (RCF) que considera:
          </Text>
          <View style={styles.infoList}>
            <Text style={styles.infoItem}>• Estágio I: IP da AU elevado isolado</Text>
            <Text style={styles.infoItem}>
              • Estágio II: IP da AU elevado + diástole zero ou IP do DV elevado
            </Text>
            <Text style={styles.infoItem}>
              • Estágio III: Diástole reversa na AU ou onda-A anormal no DV
            </Text>
            <Text style={styles.infoItem}>• Estágio IV: CTG anormal</Text>
          </View>
        </Card>
      )}

      <Alert
        variant="warning"
        title="Atenção"
        message="Esta classificação é uma ferramenta de apoio. A conduta clínica deve ser individualizada pelo médico responsável."
        style={styles.warningAlert}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  card: {
    marginTop: 16,
  },
  dataRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  dataLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  dataValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
  },
  calculateButton: {
    marginTop: 16,
  },
  stageBox: {
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    marginBottom: 16,
  },
  stageText: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 4,
  },
  severityText: {
    fontSize: 14,
    color: '#374151',
  },
  descriptionBox: {
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  descriptionText: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
    textAlign: 'center',
  },
  criterionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  criterionDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#F59E0B',
    marginRight: 8,
  },
  criterionText: {
    fontSize: 14,
    color: '#374151',
    flex: 1,
  },
  recommendationRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  recommendationNumber: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0066CC',
    width: 20,
  },
  recommendationText: {
    fontSize: 14,
    color: '#374151',
    flex: 1,
    lineHeight: 20,
  },
  savedAlert: {
    marginTop: 16,
  },
  infoText: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
    marginBottom: 12,
  },
  infoList: {
    marginLeft: 4,
  },
  infoItem: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 4,
    lineHeight: 18,
  },
  warningAlert: {
    marginTop: 16,
  },
  flowContainer: {
    marginTop: 8,
  },
  flowStep: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
    position: 'relative',
  },
  flowIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  flowContent: {
    flex: 1,
  },
  flowStepName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
  },
  flowStepCurrent: {
    fontWeight: '700',
    color: '#0066CC',
  },
  flowStepDetail: {
    fontSize: 12,
    marginTop: 2,
  },
  flowConnector: {
    position: 'absolute',
    left: 11,
    top: 24,
    width: 2,
    height: 12,
    backgroundColor: '#E5E7EB',
  },
  gaSpecificBox: {
    backgroundColor: '#F0F9FF',
    borderRadius: 8,
    padding: 12,
    borderLeftWidth: 3,
    borderLeftColor: '#0066CC',
  },
  gaSpecificRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
    gap: 10,
  },
  gaSpecificContent: {
    flex: 1,
  },
  gaSpecificLabel: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '600',
  },
  gaSpecificValue: {
    fontSize: 14,
    color: '#111827',
    marginTop: 2,
  },
  gaSpecificIntervention: {
    fontSize: 13,
    color: '#374151',
    marginTop: 2,
  },
});
