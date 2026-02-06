import { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useCase } from '../../../src/hooks/useCase';
import {
  Button,
  Input,
  Switch,
  Card,
  CardSection,
  Alert,
} from '../../../src/components/ui';
import { analyzeDoppler } from '../../../src/core/engines/doppler-engine';
import {
  DopplerInput,
  DopplerOutput,
  DopplerIndices,
  DopplerIndexResult,
  McaPsvResult,
  formatGestationalAge,
  createDefaultDopplerIndices,
} from '../../../src/lib/types';
import { Ionicons } from '@expo/vector-icons';

export default function DopplerScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { caseData, updateDoppler } = useCase(id);

  // Umbilical artery
  const [uaPi, setUaPi] = useState('');
  const [uaEdvAbsent, setUaEdvAbsent] = useState(false);
  const [uaEdvReversed, setUaEdvReversed] = useState(false);

  // Middle cerebral artery
  const [mcaPi, setMcaPi] = useState('');
  const [mcaPsv, setMcaPsv] = useState('');

  // Ductus venosus
  const [dvPi, setDvPi] = useState('');
  const [dvAWaveAbsent, setDvAWaveAbsent] = useState(false);
  const [dvAWaveReversed, setDvAWaveReversed] = useState(false);

  // Uterine arteries
  const [utPiRight, setUtPiRight] = useState('');
  const [utPiLeft, setUtPiLeft] = useState('');
  const [utNotchRight, setUtNotchRight] = useState(false);
  const [utNotchLeft, setUtNotchLeft] = useState(false);

  const [result, setResult] = useState<DopplerOutput | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Load existing doppler data
  useEffect(() => {
    if (caseData?.doppler) {
      setResult(caseData.doppler);
    }
  }, [caseData?.doppler]);

  const gestationalAge = caseData?.dating?.gestational_age;

  const handleCalculate = () => {
    setError(null);

    if (!gestationalAge) {
      setError('É necessário preencher a datação primeiro');
      return;
    }

    try {
      const indices: DopplerIndices = {
        ...createDefaultDopplerIndices(),
        ua_pi: uaPi ? parseFloat(uaPi) : undefined,
        ua_edv_absent: uaEdvAbsent,
        ua_edv_reversed: uaEdvReversed,
        mca_pi: mcaPi ? parseFloat(mcaPi) : undefined,
        mca_psv: mcaPsv ? parseFloat(mcaPsv) : undefined,
        dv_pi: dvPi ? parseFloat(dvPi) : undefined,
        dv_a_wave_absent: dvAWaveAbsent,
        dv_a_wave_reversed: dvAWaveReversed,
        ut_pi_right: utPiRight ? parseFloat(utPiRight) : undefined,
        ut_pi_left: utPiLeft ? parseFloat(utPiLeft) : undefined,
        ut_notch_right: utNotchRight,
        ut_notch_left: utNotchLeft,
      };

      const input: DopplerInput = {
        gestational_age: gestationalAge,
        indices,
      };

      const dopplerResult = analyzeDoppler(input);
      setResult(dopplerResult);
      updateDoppler(dopplerResult);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro no cálculo');
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {!gestationalAge && (
          <Alert
            variant="warning"
            title="Datação necessária"
            message="Preencha a datação antes de analisar o Doppler."
            style={styles.warningAlert}
          />
        )}

        {gestationalAge && (
          <View style={styles.gaBox}>
            <Text style={styles.gaLabel}>Idade Gestacional</Text>
            <Text style={styles.gaValue}>{formatGestationalAge(gestationalAge)}</Text>
          </View>
        )}

        {/* Umbilical Artery */}
        <Card title="Artéria Umbilical (AU)" variant="elevated">
          <Input
            label="IP (Índice de Pulsatilidade)"
            value={uaPi}
            onChangeText={setUaPi}
            keyboardType="decimal-pad"
            placeholder="Ex: 1.2"
          />
          <Switch
            label="Diástole zero (EDV ausente)"
            value={uaEdvAbsent}
            onChange={setUaEdvAbsent}
          />
          <Switch
            label="Diástole reversa"
            value={uaEdvReversed}
            onChange={setUaEdvReversed}
          />
        </Card>

        {/* Middle Cerebral Artery */}
        <Card title="Artéria Cerebral Média (ACM)" variant="elevated" style={styles.card}>
          <Input
            label="IP (Índice de Pulsatilidade)"
            value={mcaPi}
            onChangeText={setMcaPi}
            keyboardType="decimal-pad"
            placeholder="Ex: 1.5"
          />
          <Input
            label="PSV (Velocidade Pico Sistólico)"
            value={mcaPsv}
            onChangeText={setMcaPsv}
            keyboardType="decimal-pad"
            placeholder="Ex: 45"
            suffix="cm/s"
            hint="Para rastreamento de anemia fetal"
          />
        </Card>

        {/* Ductus Venosus */}
        <Card title="Ducto Venoso (DV)" variant="elevated" style={styles.card}>
          <Input
            label="IP (Índice de Pulsatilidade)"
            value={dvPi}
            onChangeText={setDvPi}
            keyboardType="decimal-pad"
            placeholder="Ex: 0.8"
          />
          <Switch
            label="Onda-A ausente"
            value={dvAWaveAbsent}
            onChange={setDvAWaveAbsent}
          />
          <Switch
            label="Onda-A reversa"
            value={dvAWaveReversed}
            onChange={setDvAWaveReversed}
          />
        </Card>

        {/* Uterine Arteries */}
        <Card title="Artérias Uterinas" variant="elevated" style={styles.card}>
          <View style={styles.utInputs}>
            <Input
              label="IP Direita"
              value={utPiRight}
              onChangeText={setUtPiRight}
              keyboardType="decimal-pad"
              placeholder="Ex: 1.0"
              containerStyle={styles.utInput}
            />
            <Input
              label="IP Esquerda"
              value={utPiLeft}
              onChangeText={setUtPiLeft}
              keyboardType="decimal-pad"
              placeholder="Ex: 1.0"
              containerStyle={styles.utInput}
            />
          </View>
          <Switch
            label="Incisura direita"
            value={utNotchRight}
            onChange={setUtNotchRight}
          />
          <Switch
            label="Incisura esquerda"
            value={utNotchLeft}
            onChange={setUtNotchLeft}
          />
        </Card>

        {error && (
          <Alert variant="error" message={error} style={styles.alert} />
        )}

        <Button
          title="Analisar Doppler"
          onPress={handleCalculate}
          fullWidth
          disabled={!gestationalAge}
          style={styles.calculateButton}
        />

        {result && (
          <Card title="Resultado" variant="elevated" style={styles.resultCard}>
            {/* Severity Badge */}
            <View style={[styles.severityBadge, { backgroundColor: getSeverityColor(result.severity_score) }]}>
              <Ionicons
                name={result.severity_score === 0 ? 'checkmark-circle' : 'warning'}
                size={20}
                color="#FFFFFF"
              />
              <Text style={styles.severityText}>{result.severity_label}</Text>
            </View>

            {/* CPR Box */}
            {result.cpr !== undefined && (
              <View style={styles.cprBox}>
                <Text style={styles.cprLabel}>Relação Cerebroplacentária (CPR)</Text>
                <Text
                  style={[
                    styles.cprValue,
                    { color: getStatusColor(result.cpr_status) },
                  ]}
                >
                  {result.cpr.toFixed(2)}
                </Text>
                {result.cpr_status !== 'normal' && (
                  <Text style={[styles.cprStatusText, { color: getStatusColor(result.cpr_status) }]}>
                    {result.cpr_status === 'abnormal' ? 'Anormal' : 'Limítrofe'}
                  </Text>
                )}
              </View>
            )}

            {/* Index Results Grid */}
            <CardSection title="Índices Doppler">
              <View style={styles.indexGrid}>
                {result.ua_pi_result && (
                  <View style={styles.indexCard}>
                    <View style={styles.indexHeader}>
                      <Text style={styles.indexName}>AU PI</Text>
                      <Ionicons
                        name={getStatusIcon(result.ua_pi_result.status)}
                        size={16}
                        color={getStatusColor(result.ua_pi_result.status)}
                      />
                    </View>
                    <Text style={styles.indexValue}>{result.ua_pi_result.value.toFixed(2)}</Text>
                    <Text style={[styles.indexPercentile, { color: getStatusColor(result.ua_pi_result.status) }]}>
                      p{result.ua_pi_result.percentile?.toFixed(0)}
                    </Text>
                    <Text style={styles.indexRef}>ref p50: {result.ua_pi_result.reference_p50?.toFixed(2)}</Text>
                  </View>
                )}

                {result.mca_pi_result && (
                  <View style={styles.indexCard}>
                    <View style={styles.indexHeader}>
                      <Text style={styles.indexName}>ACM PI</Text>
                      <Ionicons
                        name={getStatusIcon(result.mca_pi_result.status)}
                        size={16}
                        color={getStatusColor(result.mca_pi_result.status)}
                      />
                    </View>
                    <Text style={styles.indexValue}>{result.mca_pi_result.value.toFixed(2)}</Text>
                    <Text style={[styles.indexPercentile, { color: getStatusColor(result.mca_pi_result.status) }]}>
                      p{result.mca_pi_result.percentile?.toFixed(0)}
                    </Text>
                    <Text style={styles.indexRef}>ref p50: {result.mca_pi_result.reference_p50?.toFixed(2)}</Text>
                  </View>
                )}

                {result.dv_pi_result && (
                  <View style={styles.indexCard}>
                    <View style={styles.indexHeader}>
                      <Text style={styles.indexName}>DV PI</Text>
                      <Ionicons
                        name={getStatusIcon(result.dv_pi_result.status)}
                        size={16}
                        color={getStatusColor(result.dv_pi_result.status)}
                      />
                    </View>
                    <Text style={styles.indexValue}>{result.dv_pi_result.value.toFixed(2)}</Text>
                    <Text style={[styles.indexPercentile, { color: getStatusColor(result.dv_pi_result.status) }]}>
                      p{result.dv_pi_result.percentile?.toFixed(0)}
                    </Text>
                    <Text style={styles.indexRef}>ref p50: {result.dv_pi_result.reference_p50?.toFixed(2)}</Text>
                  </View>
                )}
              </View>
            </CardSection>

            {/* MCA PSV for Anemia Screening */}
            {result.mca_psv_result && (
              <View style={[styles.anemiaBox, { borderLeftColor: getAnemiaColor(result.mca_psv_result.anemia_risk) }]}>
                <View style={styles.anemiaHeader}>
                  <Text style={styles.anemiaTitle}>PSV ACM - Rastreio de Anemia</Text>
                  <Ionicons name="water" size={18} color={getAnemiaColor(result.mca_psv_result.anemia_risk)} />
                </View>
                <View style={styles.anemiaValues}>
                  <View style={styles.anemiaValueItem}>
                    <Text style={styles.anemiaValueLabel}>PSV</Text>
                    <Text style={styles.anemiaValueText}>{result.mca_psv_result.value} cm/s</Text>
                  </View>
                  <View style={styles.anemiaValueItem}>
                    <Text style={styles.anemiaValueLabel}>MoM</Text>
                    <Text style={[styles.anemiaValueText, { color: getAnemiaColor(result.mca_psv_result.anemia_risk) }]}>
                      {result.mca_psv_result.mom.toFixed(2)}
                    </Text>
                  </View>
                  <View style={styles.anemiaValueItem}>
                    <Text style={styles.anemiaValueLabel}>Mediana</Text>
                    <Text style={styles.anemiaValueText}>{result.mca_psv_result.median} cm/s</Text>
                  </View>
                </View>
                <Text style={styles.anemiaInterpretation}>{result.mca_psv_result.interpretation}</Text>
              </View>
            )}

            {(result.ut_pi_mean !== undefined) && (
              <View style={styles.resultRow}>
                <Text style={styles.resultRowLabel}>IP Médio A. Uterinas:</Text>
                <Text style={styles.resultRowValue}>
                  {result.ut_pi_mean.toFixed(2)}
                  {result.ut_pi_mean_percentile && ` (p${result.ut_pi_mean_percentile.toFixed(0)})`}
                </Text>
              </View>
            )}

            <View style={styles.summaryBox}>
              <Text style={styles.summaryLabel}>Resumo</Text>
              <Text style={styles.summaryText}>{result.summary}</Text>
            </View>

            <CardSection title="Alterações Identificadas">
              {Object.entries(result.flags)
                .filter(([_, value]) => value === true)
                .map(([key, _]) => (
                  <View key={key} style={styles.flagRow}>
                    <View style={styles.flagDot} />
                    <Text style={styles.flagText}>{getFlagLabel(key)}</Text>
                  </View>
                ))}
              {Object.values(result.flags).every((v) => v === false) && (
                <Text style={styles.noFlags}>Nenhuma alteração identificada</Text>
              )}
            </CardSection>

            <Alert
              variant="success"
              message="Doppler salvo automaticamente"
              style={styles.savedAlert}
            />
          </Card>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function getFlagLabel(flag: string): string {
  const labels: Record<string, string> = {
    ua_pi_elevated: 'IP da AU elevado',
    ua_edv_absent: 'Diástole zero na AU',
    ua_edv_reversed: 'Diástole reversa na AU',
    mca_pi_low: 'IP da ACM baixo (redistribuição)',
    cpr_abnormal: 'CPR anormal',
    dv_pi_elevated: 'IP do DV elevado',
    dv_a_wave_abnormal: 'Onda-A do DV anormal',
    ut_pi_right_elevated: 'IP da A. Uterina D elevado',
    ut_pi_left_elevated: 'IP da A. Uterina E elevado',
    ut_pi_mean_elevated: 'IP médio das A. Uterinas elevado',
    ut_notch_right: 'Incisura na A. Uterina D',
    ut_notch_left: 'Incisura na A. Uterina E',
  };
  return labels[flag] || flag;
}

function getSeverityColor(score: number): string {
  if (score === 0) return '#059669'; // Green
  if (score <= 1) return '#D97706'; // Yellow
  if (score <= 2) return '#EA580C'; // Orange
  if (score <= 3) return '#DC2626'; // Red
  return '#7F1D1D'; // Dark red
}

function getStatusColor(status?: string): string {
  switch (status) {
    case 'normal': return '#059669';
    case 'borderline': return '#D97706';
    case 'abnormal': return '#DC2626';
    default: return '#6B7280';
  }
}

function getStatusIcon(status?: string): any {
  switch (status) {
    case 'normal': return 'checkmark-circle';
    case 'borderline': return 'alert-circle';
    case 'abnormal': return 'close-circle';
    default: return 'ellipse-outline';
  }
}

function getAnemiaColor(risk: string): string {
  switch (risk) {
    case 'none': return '#059669';
    case 'mild': return '#D97706';
    case 'moderate': return '#EA580C';
    case 'severe': return '#DC2626';
    default: return '#6B7280';
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  warningAlert: {
    marginBottom: 16,
  },
  gaBox: {
    backgroundColor: '#0066CC',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  gaLabel: {
    fontSize: 14,
    color: '#BFDBFE',
    marginBottom: 4,
  },
  gaValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  card: {
    marginTop: 16,
  },
  utInputs: {
    flexDirection: 'row',
    gap: 12,
  },
  utInput: {
    flex: 1,
  },
  alert: {
    marginTop: 16,
  },
  calculateButton: {
    marginTop: 24,
  },
  resultCard: {
    marginTop: 16,
  },
  severityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 16,
    gap: 8,
  },
  severityText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  cprBox: {
    alignItems: 'center',
    paddingVertical: 16,
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  cprLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  cprValue: {
    fontSize: 32,
    fontWeight: '700',
  },
  cprAbnormal: {
    fontSize: 14,
    color: '#DC2626',
    fontWeight: '500',
    marginTop: 4,
  },
  cprStatusText: {
    fontSize: 13,
    fontWeight: '500',
    marginTop: 4,
  },
  indexGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  indexCard: {
    width: '31%',
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    padding: 10,
  },
  indexHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  indexName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
  },
  indexValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  indexPercentile: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
  },
  indexRef: {
    fontSize: 10,
    color: '#9CA3AF',
    marginTop: 2,
  },
  anemiaBox: {
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    borderLeftWidth: 4,
  },
  anemiaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  anemiaTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  anemiaValues: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  anemiaValueItem: {
    alignItems: 'center',
  },
  anemiaValueLabel: {
    fontSize: 11,
    color: '#6B7280',
  },
  anemiaValueText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  anemiaInterpretation: {
    fontSize: 12,
    color: '#374151',
    fontStyle: 'italic',
  },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  resultRowLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  resultRowValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
  },
  summaryBox: {
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    padding: 12,
    marginVertical: 16,
  },
  summaryLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  summaryText: {
    fontSize: 14,
    color: '#111827',
    lineHeight: 20,
  },
  flagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  flagDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#DC2626',
    marginRight: 8,
  },
  flagText: {
    fontSize: 14,
    color: '#374151',
  },
  noFlags: {
    fontSize: 14,
    color: '#059669',
    fontStyle: 'italic',
  },
  savedAlert: {
    marginTop: 16,
  },
});
