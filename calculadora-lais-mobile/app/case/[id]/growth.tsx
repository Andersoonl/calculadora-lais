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
  Select,
  Card,
  CardSection,
  Alert,
} from '../../../src/components/ui';
import { calculateGrowth } from '../../../src/core/engines/growth-engine';
import {
  GrowthInput,
  GrowthOutput,
  BiometryMeasurements,
  FetalSex,
  BiometryPercentile,
  formatGestationalAge,
} from '../../../src/lib/types';
import { Ionicons } from '@expo/vector-icons';

const FETAL_SEX_OPTIONS = [
  { label: 'Indeterminado', value: 'unknown' },
  { label: 'Masculino', value: 'male' },
  { label: 'Feminino', value: 'female' },
];

export default function GrowthScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { caseData, updateGrowth } = useCase(id);

  const [bpd, setBpd] = useState('');
  const [hc, setHc] = useState('');
  const [ac, setAc] = useState('');
  const [fl, setFl] = useState('');
  const [fetalSex, setFetalSex] = useState<FetalSex>('unknown');
  const [result, setResult] = useState<GrowthOutput | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Load existing growth data
  useEffect(() => {
    if (caseData?.growth) {
      setResult(caseData.growth);
    }
  }, [caseData?.growth]);

  const gestationalAge = caseData?.dating?.gestational_age;

  const handleCalculate = () => {
    setError(null);

    if (!gestationalAge) {
      setError('É necessário preencher a datação primeiro');
      return;
    }

    if (!bpd || !hc || !ac || !fl) {
      setError('Preencha todas as medidas biométricas');
      return;
    }

    try {
      const biometry: BiometryMeasurements = {
        bpd: { value: parseFloat(bpd), unit: 'mm' },
        hc: { value: parseFloat(hc), unit: 'mm' },
        ac: { value: parseFloat(ac), unit: 'mm' },
        fl: { value: parseFloat(fl), unit: 'mm' },
      };

      const input: GrowthInput = {
        gestational_age: gestationalAge,
        biometry,
        fetal_sex: fetalSex,
      };

      const growthResult = calculateGrowth(input);
      setResult(growthResult);
      updateGrowth(growthResult);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro no cálculo');
    }
  };

  const getPercentileColor = (percentile: number): string => {
    if (percentile < 3) return '#991B1B';
    if (percentile < 10) return '#DC2626';
    if (percentile <= 90) return '#059669';
    if (percentile <= 97) return '#D97706';
    return '#DC2626';
  };

  const getBiometryStatusColor = (status: BiometryPercentile['status']): string => {
    switch (status) {
      case 'low': return '#DC2626';
      case 'high': return '#D97706';
      default: return '#059669';
    }
  };

  const getBiometryStatusIcon = (status: BiometryPercentile['status']): string => {
    switch (status) {
      case 'low': return 'arrow-down-circle';
      case 'high': return 'arrow-up-circle';
      default: return 'checkmark-circle';
    }
  };

  const getHcAcStatusColor = (status: string): string => {
    switch (status) {
      case 'symmetric': return '#059669';
      case 'asymmetric_head_sparing': return '#D97706';
      case 'asymmetric_ac_sparing': return '#DC2626';
      default: return '#6B7280';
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
            message="Preencha a datação antes de calcular o crescimento fetal."
            style={styles.warningAlert}
          />
        )}

        {gestationalAge && (
          <View style={styles.gaBox}>
            <Text style={styles.gaLabel}>Idade Gestacional</Text>
            <Text style={styles.gaValue}>{formatGestationalAge(gestationalAge)}</Text>
          </View>
        )}

        <Card title="Biometria Fetal" variant="elevated">
          <CardSection title="Medidas (mm)">
            <View style={styles.measurementsGrid}>
              <Input
                label="BPD"
                value={bpd}
                onChangeText={setBpd}
                keyboardType="decimal-pad"
                suffix="mm"
                placeholder="Ex: 85"
                containerStyle={styles.measurementInput}
                required
              />
              <Input
                label="HC"
                value={hc}
                onChangeText={setHc}
                keyboardType="decimal-pad"
                suffix="mm"
                placeholder="Ex: 300"
                containerStyle={styles.measurementInput}
                required
              />
              <Input
                label="AC"
                value={ac}
                onChangeText={setAc}
                keyboardType="decimal-pad"
                suffix="mm"
                placeholder="Ex: 280"
                containerStyle={styles.measurementInput}
                required
              />
              <Input
                label="FL"
                value={fl}
                onChangeText={setFl}
                keyboardType="decimal-pad"
                suffix="mm"
                placeholder="Ex: 60"
                containerStyle={styles.measurementInput}
                required
              />
            </View>
          </CardSection>

          <Select
            label="Sexo Fetal"
            options={FETAL_SEX_OPTIONS}
            value={fetalSex}
            onChange={(value) => setFetalSex(value as FetalSex)}
          />

          {error && (
            <Alert variant="error" message={error} style={styles.alert} />
          )}

          <Button
            title="Calcular Peso Estimado"
            onPress={handleCalculate}
            fullWidth
            disabled={!gestationalAge}
            style={styles.calculateButton}
          />
        </Card>

        {result && (
          <Card title="Resultado" variant="elevated" style={styles.resultCard}>
            <View style={styles.efwBox}>
              <Text style={styles.efwLabel}>Peso Fetal Estimado</Text>
              <Text style={styles.efwValue}>
                {result.efw_grams.toFixed(0)} g
              </Text>
              <Text style={styles.efwKg}>
                ({result.efw_kg.toFixed(3)} kg)
              </Text>
              {/* Error margin */}
              <View style={styles.efwRange}>
                <Ionicons name="swap-horizontal" size={14} color="#6B7280" />
                <Text style={styles.efwRangeText}>
                  {result.efw_range.min}g - {result.efw_range.max}g (±{result.efw_range.margin_percent}%)
                </Text>
              </View>
              {/* Reference weight */}
              <Text style={styles.referenceWeight}>
                Peso p50 para IG: {result.reference_weight_p50.toFixed(0)}g
              </Text>
            </View>

            <View style={styles.resultInfo}>
              <View style={styles.resultRow}>
                <Text style={styles.resultRowLabel}>Fórmula:</Text>
                <Text style={styles.resultRowValue}>{result.formula}</Text>
              </View>
              <View style={styles.resultRow}>
                <Text style={styles.resultRowLabel}>Sexo:</Text>
                <Text style={styles.resultRowValue}>{result.fetal_sex}</Text>
              </View>
            </View>

            {/* HC/AC Ratio */}
            {result.hc_ac_ratio && (
              <View style={[styles.hcAcBox, { borderLeftColor: getHcAcStatusColor(result.hc_ac_ratio.status) }]}>
                <View style={styles.hcAcHeader}>
                  <Text style={styles.hcAcLabel}>Relação HC/AC</Text>
                  <Text style={[styles.hcAcValue, { color: getHcAcStatusColor(result.hc_ac_ratio.status) }]}>
                    {result.hc_ac_ratio.value.toFixed(2)}
                  </Text>
                </View>
                <Text style={styles.hcAcInterpretation}>{result.hc_ac_ratio.interpretation}</Text>
              </View>
            )}

            {/* Individual biometry percentiles */}
            <CardSection title="Percentis Biométricos">
              <View style={styles.biometryGrid}>
                {result.biometry_percentiles.map((bp, i) => (
                  <View key={i} style={styles.biometryItem}>
                    <View style={styles.biometryHeader}>
                      <Text style={styles.biometryName}>{bp.measurement}</Text>
                      <Ionicons
                        name={getBiometryStatusIcon(bp.status) as any}
                        size={16}
                        color={getBiometryStatusColor(bp.status)}
                      />
                    </View>
                    <Text style={styles.biometryValue}>{bp.value} {bp.unit}</Text>
                    <Text style={[styles.biometryPercentile, { color: getBiometryStatusColor(bp.status) }]}>
                      p{bp.percentile.toFixed(0)}
                    </Text>
                    <Text style={styles.biometryRef}>ref p50: {bp.reference_p50}</Text>
                  </View>
                ))}
              </View>
            </CardSection>

            {/* EFW Percentiles */}
            <CardSection title="Percentil do Peso">
              {result.percentiles.map((p, i) => (
                <View key={i} style={styles.percentileRow}>
                  <View style={styles.percentileHeader}>
                    <Text style={styles.standardName}>{p.standard}</Text>
                    <Text
                      style={[
                        styles.percentileValue,
                        { color: getPercentileColor(p.percentile) },
                      ]}
                    >
                      p{p.percentile.toFixed(1)}
                    </Text>
                  </View>
                  <View style={styles.percentileDetails}>
                    <Text style={styles.classification}>{p.classification}</Text>
                    {p.z_score !== undefined && (
                      <Text style={styles.zScore}>Z-score: {p.z_score.toFixed(2)}</Text>
                    )}
                  </View>
                </View>
              ))}
            </CardSection>

            <Alert
              variant="success"
              message="Crescimento salvo automaticamente"
              style={styles.savedAlert}
            />
          </Card>
        )}

        <Alert
          variant="info"
          message="BPD = Diâmetro biparietal, HC = Perímetro cefálico, AC = Circunferência abdominal, FL = Comprimento do fêmur"
          style={styles.legendAlert}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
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
  measurementsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  measurementInput: {
    width: '47%',
  },
  alert: {
    marginBottom: 16,
  },
  calculateButton: {
    marginTop: 8,
  },
  resultCard: {
    marginTop: 16,
  },
  efwBox: {
    alignItems: 'center',
    paddingVertical: 20,
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  efwLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  efwValue: {
    fontSize: 36,
    fontWeight: '700',
    color: '#0066CC',
  },
  efwKg: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 4,
  },
  efwRange: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 4,
  },
  efwRangeText: {
    fontSize: 12,
    color: '#6B7280',
  },
  referenceWeight: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 4,
  },
  hcAcBox: {
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    borderLeftWidth: 4,
  },
  hcAcHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  hcAcLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  hcAcValue: {
    fontSize: 18,
    fontWeight: '700',
  },
  hcAcInterpretation: {
    fontSize: 13,
    color: '#6B7280',
  },
  biometryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  biometryItem: {
    width: '48%',
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    padding: 10,
  },
  biometryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  biometryName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  biometryValue: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
  },
  biometryPercentile: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 2,
  },
  biometryRef: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 2,
  },
  resultInfo: {
    marginBottom: 16,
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
  percentileRow: {
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  percentileHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  standardName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  percentileValue: {
    fontSize: 18,
    fontWeight: '700',
  },
  percentileDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  classification: {
    fontSize: 13,
    color: '#374151',
  },
  zScore: {
    fontSize: 12,
    color: '#6B7280',
  },
  savedAlert: {
    marginTop: 8,
  },
  legendAlert: {
    marginTop: 16,
  },
});
