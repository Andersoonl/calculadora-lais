import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useCase } from '../../../src/hooks/useCase';
import { Card, CardSection, Button, Alert } from '../../../src/components/ui';
import { formatGestationalAge } from '../../../src/lib/types';
import { getSeverityColor } from '../../../src/core/engines/classification-engine';

export default function CaseSummaryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { caseData, deleteCase } = useCase(id);

  if (!caseData) {
    return (
      <View style={styles.container}>
        <Text>Carregando...</Text>
      </View>
    );
  }

  const handleDelete = () => {
    deleteCase();
    router.replace('/');
  };

  const examDate = format(parseISO(caseData.caseInfo.exam_date), "dd 'de' MMMM 'de' yyyy", {
    locale: ptBR,
  });

  const hasGa = caseData.dating?.gestational_age;
  const hasGrowth = caseData.growth;
  const hasDoppler = caseData.doppler;
  const hasClassification = caseData.classification;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Case Info */}
      <Card title="Informações do Caso" variant="elevated">
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>ID do Caso:</Text>
          <Text style={styles.infoValue}>#{caseData.caseInfo.case_id}</Text>
        </View>
        {caseData.caseInfo.patient_initials && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Paciente:</Text>
            <Text style={styles.infoValue}>{caseData.caseInfo.patient_initials}</Text>
          </View>
        )}
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Data do Exame:</Text>
          <Text style={styles.infoValue}>{examDate}</Text>
        </View>
        {caseData.caseInfo.examiner && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Examinador:</Text>
            <Text style={styles.infoValue}>{caseData.caseInfo.examiner}</Text>
          </View>
        )}
      </Card>

      {/* Dating Summary */}
      <Card title="Datação" variant="elevated" style={styles.card}>
        {hasGa ? (
          <>
            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>Idade Gestacional:</Text>
              <Text style={styles.resultValue}>
                {formatGestationalAge(caseData.dating!.gestational_age)}
              </Text>
            </View>
            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>DPP:</Text>
              <Text style={styles.resultValue}>
                {format(parseISO(caseData.dating!.edd), 'dd/MM/yyyy')}
              </Text>
            </View>
            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>Método:</Text>
              <Text style={styles.resultValue}>{caseData.dating!.method}</Text>
            </View>
          </>
        ) : (
          <TouchableOpacity
            style={styles.emptyModule}
            onPress={() => router.push(`/case/${id}/dating`)}
          >
            <Ionicons name="add-circle-outline" size={24} color="#0066CC" />
            <Text style={styles.emptyModuleText}>Preencher datação</Text>
          </TouchableOpacity>
        )}
      </Card>

      {/* Growth Summary */}
      <Card title="Crescimento" variant="elevated" style={styles.card}>
        {hasGrowth ? (
          <>
            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>Peso Estimado:</Text>
              <Text style={styles.resultValue}>
                {caseData.growth!.efw_grams.toFixed(0)}g ({caseData.growth!.efw_kg.toFixed(3)}kg)
              </Text>
            </View>
            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>Fórmula:</Text>
              <Text style={styles.resultValue}>{caseData.growth!.formula}</Text>
            </View>
            {caseData.growth!.percentiles.map((p, i) => (
              <View key={i} style={styles.resultRow}>
                <Text style={styles.resultLabel}>{p.standard}:</Text>
                <Text style={styles.resultValue}>
                  p{p.percentile.toFixed(1)} - {p.classification}
                </Text>
              </View>
            ))}
          </>
        ) : (
          <TouchableOpacity
            style={styles.emptyModule}
            onPress={() => router.push(`/case/${id}/growth`)}
          >
            <Ionicons name="add-circle-outline" size={24} color="#0066CC" />
            <Text style={styles.emptyModuleText}>Preencher biometria</Text>
          </TouchableOpacity>
        )}
      </Card>

      {/* Doppler Summary */}
      <Card title="Doppler" variant="elevated" style={styles.card}>
        {hasDoppler ? (
          <>
            {caseData.doppler!.cpr && (
              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>CPR:</Text>
                <Text style={styles.resultValue}>
                  {caseData.doppler!.cpr.toFixed(2)}
                  {caseData.doppler!.flags.cpr_abnormal && ' (Anormal)'}
                </Text>
              </View>
            )}
            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>Resumo:</Text>
              <Text style={styles.resultValue}>{caseData.doppler!.summary}</Text>
            </View>
          </>
        ) : (
          <TouchableOpacity
            style={styles.emptyModule}
            onPress={() => router.push(`/case/${id}/doppler`)}
          >
            <Ionicons name="add-circle-outline" size={24} color="#0066CC" />
            <Text style={styles.emptyModuleText}>Preencher doppler</Text>
          </TouchableOpacity>
        )}
      </Card>

      {/* Classification Summary */}
      <Card title="Classificação" variant="elevated" style={styles.card}>
        {hasClassification ? (
          <>
            <View
              style={[
                styles.stageBox,
                { backgroundColor: getSeverityColor(caseData.classification!.severity) + '20' },
              ]}
            >
              <Text
                style={[
                  styles.stageText,
                  { color: getSeverityColor(caseData.classification!.severity) },
                ]}
              >
                {caseData.classification!.stage.toUpperCase()}
              </Text>
              <Text style={styles.stageDescription}>
                {caseData.classification!.description}
              </Text>
            </View>
            <CardSection title="Recomendações">
              {caseData.classification!.recommendations.map((rec, i) => (
                <Text key={i} style={styles.recommendation}>
                  • {rec}
                </Text>
              ))}
            </CardSection>
          </>
        ) : (
          <TouchableOpacity
            style={styles.emptyModule}
            onPress={() => router.push(`/case/${id}/classification`)}
          >
            <Ionicons name="add-circle-outline" size={24} color="#0066CC" />
            <Text style={styles.emptyModuleText}>Calcular classificação</Text>
          </TouchableOpacity>
        )}
      </Card>

      {/* Actions */}
      <View style={styles.actions}>
        <Button
          title="Gerar Relatório"
          onPress={() => router.push(`/case/${id}/report`)}
          fullWidth
          disabled={!hasGa}
        />
        <Button
          title="Excluir Caso"
          variant="danger"
          onPress={handleDelete}
          fullWidth
          style={styles.deleteButton}
        />
      </View>

      <Alert
        variant="info"
        message="Todos os dados são armazenados apenas no seu dispositivo."
        style={styles.privacyAlert}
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
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
  },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
    flexWrap: 'wrap',
  },
  resultLabel: {
    fontSize: 14,
    color: '#6B7280',
    flex: 1,
  },
  resultValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
    flex: 2,
    textAlign: 'right',
  },
  emptyModule: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  emptyModuleText: {
    fontSize: 14,
    color: '#0066CC',
    fontWeight: '500',
    marginLeft: 8,
  },
  stageBox: {
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    alignItems: 'center',
  },
  stageText: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  stageDescription: {
    fontSize: 14,
    color: '#374151',
    textAlign: 'center',
  },
  recommendation: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 4,
    lineHeight: 20,
  },
  actions: {
    marginTop: 24,
  },
  deleteButton: {
    marginTop: 12,
  },
  privacyAlert: {
    marginTop: 24,
  },
});
