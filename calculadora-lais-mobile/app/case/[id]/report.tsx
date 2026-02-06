import { useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useCase } from '../../../src/hooks/useCase';
import { Button, Card, CardSection, Input, Alert } from '../../../src/components/ui';
import { generateReportPdf, sharePdf } from '../../../src/lib/pdf-generator';
import { formatGestationalAge } from '../../../src/lib/types';

export default function ReportScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { caseData, updateObservations } = useCase(id);

  const [observations, setObservations] = useState(caseData?.observations || '');
  const [generating, setGenerating] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [pdfUri, setPdfUri] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!caseData) {
    return (
      <View style={styles.container}>
        <Text>Carregando...</Text>
      </View>
    );
  }

  const hasRequiredData = caseData.dating;

  const handleSaveObservations = () => {
    updateObservations(observations);
  };

  const handleGeneratePdf = async () => {
    if (!hasRequiredData) {
      setError('É necessário preencher a datação para gerar o relatório');
      return;
    }

    setGenerating(true);
    setError(null);

    try {
      const uri = await generateReportPdf({
        case_info: caseData.caseInfo,
        gestational_age: caseData.dating!.gestational_age,
        edd: caseData.dating!.edd,
        growth: caseData.growth,
        doppler: caseData.doppler,
        classification: caseData.classification,
        observations,
      });
      setPdfUri(uri);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro ao gerar PDF');
    } finally {
      setGenerating(false);
    }
  };

  const handleSharePdf = async () => {
    if (!pdfUri) return;

    setSharing(true);
    try {
      await sharePdf(pdfUri);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro ao compartilhar');
    } finally {
      setSharing(false);
    }
  };

  const examDate = format(parseISO(caseData.caseInfo.exam_date), "dd 'de' MMMM 'de' yyyy", {
    locale: ptBR,
  });

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Report Preview */}
      <Card title="Prévia do Relatório" variant="elevated">
        <CardSection title="Identificação">
          <View style={styles.previewRow}>
            <Text style={styles.previewLabel}>Caso:</Text>
            <Text style={styles.previewValue}>#{caseData.caseInfo.case_id}</Text>
          </View>
          {caseData.caseInfo.patient_initials && (
            <View style={styles.previewRow}>
              <Text style={styles.previewLabel}>Paciente:</Text>
              <Text style={styles.previewValue}>{caseData.caseInfo.patient_initials}</Text>
            </View>
          )}
          <View style={styles.previewRow}>
            <Text style={styles.previewLabel}>Data do Exame:</Text>
            <Text style={styles.previewValue}>{examDate}</Text>
          </View>
          {caseData.caseInfo.examiner && (
            <View style={styles.previewRow}>
              <Text style={styles.previewLabel}>Examinador:</Text>
              <Text style={styles.previewValue}>{caseData.caseInfo.examiner}</Text>
            </View>
          )}
        </CardSection>

        {caseData.dating && (
          <CardSection title="Datação">
            <View style={styles.previewRow}>
              <Text style={styles.previewLabel}>Idade Gestacional:</Text>
              <Text style={styles.previewValue}>
                {formatGestationalAge(caseData.dating.gestational_age)}
              </Text>
            </View>
            <View style={styles.previewRow}>
              <Text style={styles.previewLabel}>DPP:</Text>
              <Text style={styles.previewValue}>
                {format(parseISO(caseData.dating.edd), 'dd/MM/yyyy')}
              </Text>
            </View>
            <View style={styles.previewRow}>
              <Text style={styles.previewLabel}>Método:</Text>
              <Text style={styles.previewValue}>{caseData.dating.method}</Text>
            </View>
          </CardSection>
        )}

        {caseData.growth && (
          <CardSection title="Crescimento Fetal">
            <View style={styles.previewRow}>
              <Text style={styles.previewLabel}>Peso Estimado:</Text>
              <Text style={styles.previewValue}>
                {caseData.growth.efw_grams.toFixed(0)}g
              </Text>
            </View>
            {caseData.growth.percentiles.map((p, i) => (
              <View key={i} style={styles.previewRow}>
                <Text style={styles.previewLabel}>{p.standard}:</Text>
                <Text style={styles.previewValue}>
                  p{p.percentile.toFixed(1)} - {p.classification}
                </Text>
              </View>
            ))}
          </CardSection>
        )}

        {caseData.doppler && (
          <CardSection title="Doppler">
            {caseData.doppler.cpr !== undefined && (
              <View style={styles.previewRow}>
                <Text style={styles.previewLabel}>CPR:</Text>
                <Text style={styles.previewValue}>
                  {caseData.doppler.cpr.toFixed(2)}
                </Text>
              </View>
            )}
            <View style={styles.previewRow}>
              <Text style={styles.previewLabel}>Resumo:</Text>
              <Text style={[styles.previewValue, styles.previewWrap]}>
                {caseData.doppler.summary}
              </Text>
            </View>
          </CardSection>
        )}

        {caseData.classification && (
          <CardSection title="Classificação">
            <View style={styles.previewRow}>
              <Text style={styles.previewLabel}>Estágio:</Text>
              <Text style={styles.previewValue}>{caseData.classification.stage}</Text>
            </View>
            <View style={styles.previewRow}>
              <Text style={styles.previewLabel}>Gravidade:</Text>
              <Text style={styles.previewValue}>{caseData.classification.severity}</Text>
            </View>
          </CardSection>
        )}
      </Card>

      {/* Observations */}
      <Card title="Observações" variant="elevated" style={styles.card}>
        <Input
          value={observations}
          onChangeText={setObservations}
          multiline
          numberOfLines={4}
          placeholder="Adicione observações ao relatório..."
          style={styles.observationsInput}
          onBlur={handleSaveObservations}
        />
      </Card>

      {/* Actions */}
      <View style={styles.actions}>
        {error && (
          <Alert variant="error" message={error} style={styles.alert} />
        )}

        <Button
          title="Gerar PDF"
          onPress={handleGeneratePdf}
          loading={generating}
          disabled={!hasRequiredData || generating}
          fullWidth
        />

        {pdfUri && (
          <Button
            title="Compartilhar PDF"
            onPress={handleSharePdf}
            variant="secondary"
            loading={sharing}
            fullWidth
            style={styles.shareButton}
          />
        )}
      </View>

      {!hasRequiredData && (
        <Alert
          variant="warning"
          title="Dados incompletos"
          message="Preencha pelo menos a datação para gerar o relatório."
          style={styles.warningAlert}
        />
      )}

      <Alert
        variant="info"
        message="O PDF gerado pode ser compartilhado por email, WhatsApp ou salvo no dispositivo."
        style={styles.infoAlert}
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
  previewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
    flexWrap: 'wrap',
  },
  previewLabel: {
    fontSize: 14,
    color: '#6B7280',
    flex: 1,
  },
  previewValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
    flex: 1,
    textAlign: 'right',
  },
  previewWrap: {
    flex: 2,
  },
  observationsInput: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  actions: {
    marginTop: 24,
  },
  alert: {
    marginBottom: 16,
  },
  shareButton: {
    marginTop: 12,
  },
  warningAlert: {
    marginTop: 16,
  },
  infoAlert: {
    marginTop: 16,
  },
});
