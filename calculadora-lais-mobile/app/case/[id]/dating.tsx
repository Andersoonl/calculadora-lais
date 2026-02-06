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
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useCase } from '../../../src/hooks/useCase';
import {
  Button,
  Input,
  Select,
  DatePicker,
  Card,
  CardSection,
  Alert,
} from '../../../src/components/ui';
import { calculateDating, formatGestationalAge, getTrimesterColor } from '../../../src/core/engines/dating-engine';
import { DatingInput, DatingOutput, GestationalAge, Measurement, GestationalMilestone } from '../../../src/lib/types';
import { Ionicons } from '@expo/vector-icons';

type DatingMethod = 'lmp' | 'edd' | 'crl' | 'ga' | 'previous';

const DATING_METHODS = [
  { label: 'DUM (Data da última menstruação)', value: 'lmp' },
  { label: 'DPP (Data provável do parto)', value: 'edd' },
  { label: 'CCN (Comprimento cabeça-nádega)', value: 'crl' },
  { label: 'IG informada diretamente', value: 'ga' },
  { label: 'Exame anterior', value: 'previous' },
];

export default function DatingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { caseData, updateDating, updateCaseInfo } = useCase(id);

  const [method, setMethod] = useState<DatingMethod>('lmp');
  const [lmpDate, setLmpDate] = useState('');
  const [eddDate, setEddDate] = useState('');
  const [crlValue, setCrlValue] = useState('');
  const [gaWeeks, setGaWeeks] = useState('');
  const [gaDays, setGaDays] = useState('');
  const [prevExamDate, setPrevExamDate] = useState('');
  const [prevGaWeeks, setPrevGaWeeks] = useState('');
  const [prevGaDays, setPrevGaDays] = useState('');
  const [result, setResult] = useState<DatingOutput | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Load existing dating data
  useEffect(() => {
    if (caseData?.dating) {
      setResult(caseData.dating);
    }
  }, [caseData?.dating]);

  const examDate = caseData?.caseInfo.exam_date || format(new Date(), 'yyyy-MM-dd');

  const handleCalculate = () => {
    setError(null);
    try {
      const input: DatingInput = {
        exam_date: examDate,
      };

      switch (method) {
        case 'lmp':
          if (!lmpDate) throw new Error('Informe a data da última menstruação');
          input.lmp = lmpDate;
          break;
        case 'edd':
          if (!eddDate) throw new Error('Informe a data provável do parto');
          input.edd = eddDate;
          break;
        case 'crl':
          if (!crlValue) throw new Error('Informe o CCN');
          input.crl = { value: parseFloat(crlValue), unit: 'mm' };
          break;
        case 'ga':
          if (!gaWeeks) throw new Error('Informe as semanas');
          input.gestational_age = {
            weeks: parseInt(gaWeeks, 10),
            days: parseInt(gaDays || '0', 10),
          };
          break;
        case 'previous':
          if (!prevExamDate || !prevGaWeeks)
            throw new Error('Preencha os dados do exame anterior');
          input.previous_exam = {
            date: prevExamDate,
            gestational_age: {
              weeks: parseInt(prevGaWeeks, 10),
              days: parseInt(prevGaDays || '0', 10),
            },
          };
          break;
      }

      const datingResult = calculateDating(input);
      setResult(datingResult);
      updateDating(datingResult);

      // Update exam date in case info if needed
      if (examDate !== caseData?.caseInfo.exam_date) {
        updateCaseInfo({ exam_date: examDate });
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro no cálculo');
    }
  };

  const renderMethodInputs = () => {
    switch (method) {
      case 'lmp':
        return (
          <DatePicker
            label="Data da última menstruação (DUM)"
            value={lmpDate}
            onChange={setLmpDate}
            maximumDate={new Date()}
            required
          />
        );
      case 'edd':
        return (
          <DatePicker
            label="Data provável do parto (DPP)"
            value={eddDate}
            onChange={setEddDate}
            required
          />
        );
      case 'crl':
        return (
          <Input
            label="CCN (Comprimento cabeça-nádega)"
            value={crlValue}
            onChangeText={setCrlValue}
            keyboardType="decimal-pad"
            suffix="mm"
            placeholder="Ex: 45"
            hint="Entre 10 e 84 mm"
            required
          />
        );
      case 'ga':
        return (
          <View style={styles.gaInputs}>
            <Input
              label="Semanas"
              value={gaWeeks}
              onChangeText={setGaWeeks}
              keyboardType="number-pad"
              containerStyle={styles.gaInput}
              required
            />
            <Input
              label="Dias"
              value={gaDays}
              onChangeText={setGaDays}
              keyboardType="number-pad"
              containerStyle={styles.gaInput}
              placeholder="0"
            />
          </View>
        );
      case 'previous':
        return (
          <>
            <DatePicker
              label="Data do exame anterior"
              value={prevExamDate}
              onChange={setPrevExamDate}
              maximumDate={parseISO(examDate)}
              required
            />
            <View style={styles.gaInputs}>
              <Input
                label="IG no exame anterior (semanas)"
                value={prevGaWeeks}
                onChangeText={setPrevGaWeeks}
                keyboardType="number-pad"
                containerStyle={styles.gaInput}
                required
              />
              <Input
                label="Dias"
                value={prevGaDays}
                onChangeText={setPrevGaDays}
                keyboardType="number-pad"
                containerStyle={styles.gaInput}
                placeholder="0"
              />
            </View>
          </>
        );
      default:
        return null;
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
        <Card title="Método de Datação" variant="elevated">
          <Select
            label="Selecione o método"
            options={DATING_METHODS}
            value={method}
            onChange={(value) => setMethod(value as DatingMethod)}
            required
          />

          <CardSection title="Dados para cálculo">
            {renderMethodInputs()}
          </CardSection>

          {error && (
            <Alert variant="error" message={error} style={styles.alert} />
          )}

          <Button
            title="Calcular"
            onPress={handleCalculate}
            fullWidth
            style={styles.calculateButton}
          />
        </Card>

        {result && (
          <Card title="Resultado" variant="elevated" style={styles.resultCard}>
            {/* Main GA display with trimester badge */}
            <View style={styles.resultMain}>
              <View style={[styles.trimesterBadge, { backgroundColor: getTrimesterColor(result.trimester) }]}>
                <Text style={styles.trimesterBadgeText}>{result.trimester_label}</Text>
              </View>
              <Text style={styles.resultLabel}>Idade Gestacional</Text>
              <Text style={styles.resultValue}>
                {formatGestationalAge(result.gestational_age)}
              </Text>
              <Text style={styles.monthsLabel}>{result.months_label} de gestação</Text>
              {result.confidence_range && (
                <View style={styles.confidenceRange}>
                  <Ionicons name="information-circle-outline" size={14} color="#6B7280" />
                  <Text style={styles.confidenceText}>
                    Margem: {result.confidence_range.label}
                  </Text>
                </View>
              )}
            </View>

            <View style={styles.resultRow}>
              <Text style={styles.resultRowLabel}>DPP:</Text>
              <Text style={styles.resultRowValue}>
                {format(parseISO(result.edd), "dd 'de' MMMM 'de' yyyy", {
                  locale: ptBR,
                })}
              </Text>
            </View>

            <View style={styles.resultRow}>
              <Text style={styles.resultRowLabel}>Método:</Text>
              <Text style={styles.resultRowValue}>{result.method}</Text>
            </View>

            {result.lmp_date && (
              <View style={styles.resultRow}>
                <Text style={styles.resultRowLabel}>DUM:</Text>
                <Text style={styles.resultRowValue}>
                  {format(parseISO(result.lmp_date), 'dd/MM/yyyy')}
                </Text>
              </View>
            )}

            {result.conception_date && (
              <View style={styles.resultRow}>
                <Text style={styles.resultRowLabel}>Data concepção:</Text>
                <Text style={styles.resultRowValue}>
                  {format(parseISO(result.conception_date), 'dd/MM/yyyy')}
                </Text>
              </View>
            )}

            {/* Milestones Section */}
            <CardSection title="Marcos Gestacionais">
              {result.milestones.map((milestone, index) => (
                <View key={index} style={styles.milestoneRow}>
                  <View style={styles.milestoneInfo}>
                    <Ionicons
                      name={
                        milestone.status === 'passed'
                          ? 'checkmark-circle'
                          : milestone.status === 'current'
                          ? 'radio-button-on'
                          : 'ellipse-outline'
                      }
                      size={18}
                      color={
                        milestone.status === 'passed'
                          ? '#10B981'
                          : milestone.status === 'current'
                          ? '#0066CC'
                          : '#9CA3AF'
                      }
                    />
                    <View style={styles.milestoneTextContainer}>
                      <Text
                        style={[
                          styles.milestoneName,
                          milestone.status === 'passed' && styles.milestonePassed,
                          milestone.status === 'current' && styles.milestoneCurrent,
                        ]}
                      >
                        {milestone.name}
                      </Text>
                      <Text style={styles.milestoneWeeks}>{milestone.weeks} semanas</Text>
                    </View>
                  </View>
                  {milestone.status === 'upcoming' && milestone.days_until && (
                    <Text style={styles.milestoneDaysUntil}>
                      em {Math.ceil(milestone.days_until / 7)} sem
                    </Text>
                  )}
                  {milestone.status === 'current' && (
                    <View style={styles.currentBadge}>
                      <Text style={styles.currentBadgeText}>Atual</Text>
                    </View>
                  )}
                </View>
              ))}
            </CardSection>

            <Alert
              variant="success"
              message="Datação salva automaticamente"
              style={styles.savedAlert}
            />
          </Card>
        )}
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
  gaInputs: {
    flexDirection: 'row',
    gap: 12,
  },
  gaInput: {
    flex: 1,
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
  resultMain: {
    alignItems: 'center',
    paddingVertical: 16,
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  trimesterBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 12,
  },
  trimesterBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  resultLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  resultValue: {
    fontSize: 32,
    fontWeight: '700',
    color: '#0066CC',
  },
  monthsLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  confidenceRange: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 4,
  },
  confidenceText: {
    fontSize: 12,
    color: '#6B7280',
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
  milestoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  milestoneInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  milestoneTextContainer: {
    flex: 1,
  },
  milestoneName: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
  },
  milestoneWeeks: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  milestonePassed: {
    color: '#9CA3AF',
    textDecorationLine: 'line-through',
  },
  milestoneCurrent: {
    color: '#0066CC',
    fontWeight: '600',
  },
  milestoneDaysUntil: {
    fontSize: 12,
    color: '#6B7280',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  currentBadge: {
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  currentBadgeText: {
    fontSize: 11,
    color: '#0066CC',
    fontWeight: '600',
  },
  savedAlert: {
    marginTop: 16,
  },
});
