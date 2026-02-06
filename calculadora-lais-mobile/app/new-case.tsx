import { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { format } from 'date-fns';
import { useCase } from '../src/hooks/useCase';
import { Button, Input, DatePicker, Card } from '../src/components/ui';

export default function NewCaseScreen() {
  const router = useRouter();
  const { createCase } = useCase();

  const [patientInitials, setPatientInitials] = useState('');
  const [examDate, setExamDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [examiner, setExaminer] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreate = () => {
    setLoading(true);
    try {
      const newCase = createCase({
        patient_initials: patientInitials || undefined,
        exam_date: examDate,
        examiner: examiner || undefined,
      });
      router.replace(`/case/${newCase.id}`);
    } catch (error) {
      console.error('Error creating case:', error);
    } finally {
      setLoading(false);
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
        <Card title="Informações do Caso" variant="elevated">
          <Input
            label="Iniciais do Paciente"
            placeholder="Ex: ABC"
            value={patientInitials}
            onChangeText={setPatientInitials}
            autoCapitalize="characters"
            maxLength={5}
            hint="Opcional - para identificação"
          />

          <DatePicker
            label="Data do Exame"
            value={examDate}
            onChange={setExamDate}
            maximumDate={new Date()}
            required
          />

          <Input
            label="Examinador"
            placeholder="Nome do profissional"
            value={examiner}
            onChangeText={setExaminer}
            hint="Opcional"
          />
        </Card>

        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>O que acontece a seguir?</Text>
          <Text style={styles.infoText}>
            Após criar o caso, você poderá preencher os módulos:
          </Text>
          <View style={styles.modulesList}>
            <Text style={styles.moduleItem}>• Datação (idade gestacional)</Text>
            <Text style={styles.moduleItem}>
              • Crescimento (biometria e peso estimado)
            </Text>
            <Text style={styles.moduleItem}>• Doppler (análise vascular)</Text>
            <Text style={styles.moduleItem}>
              • Classificação (estadiamento Barcelona)
            </Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button
          title="Cancelar"
          variant="ghost"
          onPress={() => router.back()}
          style={styles.cancelButton}
        />
        <Button
          title="Criar Caso"
          onPress={handleCreate}
          loading={loading}
          style={styles.createButton}
        />
      </View>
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
  },
  infoBox: {
    backgroundColor: '#EFF6FF',
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E40AF',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#1E40AF',
    marginBottom: 8,
  },
  modulesList: {
    marginTop: 4,
  },
  moduleItem: {
    fontSize: 14,
    color: '#3B82F6',
    marginBottom: 4,
  },
  footer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  cancelButton: {
    flex: 1,
    marginRight: 8,
  },
  createButton: {
    flex: 2,
  },
});
