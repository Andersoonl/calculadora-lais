import { useEffect } from 'react';
import { Tabs, useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useCase } from '../../../src/hooks/useCase';

export default function CaseLayout() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { caseData, loading, error } = useCase(id);

  useEffect(() => {
    if (!loading && error) {
      router.back();
    }
  }, [loading, error, router]);

  if (loading || !caseData) {
    return null;
  }

  const caseTitle = caseData.caseInfo.patient_initials
    ? `#${caseData.caseInfo.case_id} - ${caseData.caseInfo.patient_initials}`
    : `#${caseData.caseInfo.case_id}`;

  return (
    <Tabs
      screenOptions={{
        headerStyle: {
          backgroundColor: '#0066CC',
        },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: {
          fontWeight: '600',
        },
        tabBarActiveTintColor: '#0066CC',
        tabBarInactiveTintColor: '#6B7280',
        tabBarStyle: {
          height: 60,
          paddingBottom: 8,
          paddingTop: 4,
        },
        tabBarLabelStyle: {
          fontSize: 10,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: caseTitle,
          tabBarLabel: 'Resumo',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="document-text-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="dating"
        options={{
          title: 'Datação',
          tabBarLabel: 'Datação',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="calendar-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="growth"
        options={{
          title: 'Crescimento',
          tabBarLabel: 'Cresc.',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="trending-up-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="doppler"
        options={{
          title: 'Doppler',
          tabBarLabel: 'Doppler',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="pulse-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="classification"
        options={{
          title: 'Classificação',
          tabBarLabel: 'Classif.',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="stats-chart-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="report"
        options={{
          title: 'Relatório',
          tabBarLabel: 'Relatório',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="print-outline" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
