import { useCallback, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Platform,
  Pressable,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withDelay,
} from 'react-native-reanimated';
import { useCases } from '../src/hooks/useCase';
import { Button, Card, Alert, AnimatedCard } from '../src/components/ui';
import { CaseState, formatGestationalAge } from '../src/lib/types';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function HomeScreen() {
  const router = useRouter();
  const { cases, loading, refresh, deleteCase } = useCases();

  // FAB animation
  const fabScale = useSharedValue(0);
  const fabRotate = useSharedValue(0);

  useEffect(() => {
    fabScale.value = withDelay(300, withSpring(1, { damping: 12, stiffness: 100 }));
  }, []);

  const fabAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: fabScale.value },
      { rotate: `${fabRotate.value}deg` },
    ],
  }));

  // Refresh when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const handleNewCase = () => {
    fabScale.value = withSequence(
      withSpring(0.9, { damping: 10 }),
      withSpring(1, { damping: 10 })
    );
    router.push('/new-case');
  };

  const handleOpenCase = (caseItem: CaseState) => {
    router.push(`/case/${caseItem.id}`);
  };

  const renderCaseItem = ({ item, index }: { item: CaseState; index: number }) => {
    const examDate = format(parseISO(item.caseInfo.exam_date), "dd/MM/yyyy", {
      locale: ptBR,
    });
    const hasGa = item.dating?.gestational_age;
    const hasGrowth = item.growth;
    const hasDoppler = item.doppler;
    const hasClassification = item.classification;

    return (
      <AnimatedCard index={index} animation="slideUp">
        <TouchableOpacity
          style={styles.caseCard}
          onPress={() => handleOpenCase(item)}
          activeOpacity={0.7}
        >
        <View style={styles.caseHeader}>
          <View style={styles.caseIdContainer}>
            <Text style={styles.caseId}>#{item.caseInfo.case_id}</Text>
            {item.caseInfo.patient_initials && (
              <Text style={styles.patientInitials}>
                {item.caseInfo.patient_initials}
              </Text>
            )}
          </View>
          <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
        </View>

        <View style={styles.caseInfo}>
          <View style={styles.infoRow}>
            <Ionicons name="calendar-outline" size={16} color="#6B7280" />
            <Text style={styles.infoText}>{examDate}</Text>
          </View>
          {hasGa && (
            <View style={styles.infoRow}>
              <Ionicons name="time-outline" size={16} color="#6B7280" />
              <Text style={styles.infoText}>
                IG: {formatGestationalAge(item.dating!.gestational_age)}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.moduleBadges}>
          <View
            style={[
              styles.badge,
              hasGa ? styles.badgeComplete : styles.badgeIncomplete,
            ]}
          >
            <Text
              style={[
                styles.badgeText,
                hasGa ? styles.badgeTextComplete : styles.badgeTextIncomplete,
              ]}
            >
              Datação
            </Text>
          </View>
          <View
            style={[
              styles.badge,
              hasGrowth ? styles.badgeComplete : styles.badgeIncomplete,
            ]}
          >
            <Text
              style={[
                styles.badgeText,
                hasGrowth ? styles.badgeTextComplete : styles.badgeTextIncomplete,
              ]}
            >
              Crescimento
            </Text>
          </View>
          <View
            style={[
              styles.badge,
              hasDoppler ? styles.badgeComplete : styles.badgeIncomplete,
            ]}
          >
            <Text
              style={[
                styles.badgeText,
                hasDoppler ? styles.badgeTextComplete : styles.badgeTextIncomplete,
              ]}
            >
              Doppler
            </Text>
          </View>
          {hasClassification && (
            <View
              style={[
                styles.badge,
                { backgroundColor: getSeverityBgColor(item.classification!.severity) },
              ]}
            >
              <Text
                style={[
                  styles.badgeText,
                  { color: getSeverityTextColor(item.classification!.severity) },
                ]}
              >
                {item.classification!.stage}
              </Text>
            </View>
          )}
        </View>
        </TouchableOpacity>
      </AnimatedCard>
    );
  };

  const EmptyList = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="folder-open-outline" size={64} color="#D1D5DB" />
      <Text style={styles.emptyTitle}>Nenhum caso cadastrado</Text>
      <Text style={styles.emptyText}>
        Toque no botão abaixo para criar seu primeiro caso
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Alert
        variant="info"
        message="Ferramenta de apoio educacional. Não substitui avaliação médica."
        style={styles.disclaimer}
      />

      <FlatList
        data={cases}
        keyExtractor={(item) => item.id}
        renderItem={renderCaseItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={EmptyList}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={refresh} />
        }
      />

      <View style={styles.fabContainer}>
        <AnimatedPressable
          style={[styles.fab, fabAnimatedStyle]}
          onPress={handleNewCase}
        >
          <Ionicons name="add" size={28} color="#FFFFFF" />
        </AnimatedPressable>
      </View>
    </View>
  );
}

function getSeverityBgColor(severity: string): string {
  switch (severity) {
    case 'normal':
      return '#DCFCE7';
    case 'leve':
      return '#FEF9C3';
    case 'moderado':
      return '#FFEDD5';
    case 'grave':
      return '#FEE2E2';
    case 'crítico':
      return '#FEE2E2';
    default:
      return '#F3F4F6';
  }
}

function getSeverityTextColor(severity: string): string {
  switch (severity) {
    case 'normal':
      return '#166534';
    case 'leve':
      return '#854D0E';
    case 'moderado':
      return '#9A3412';
    case 'grave':
      return '#991B1B';
    case 'crítico':
      return '#7F1D1D';
    default:
      return '#374151';
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  disclaimer: {
    margin: 16,
    marginBottom: 8,
  },
  listContent: {
    padding: 16,
    paddingBottom: 100,
    flexGrow: 1,
  },
  caseCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
      },
      android: {
        elevation: 2,
      },
      web: {
        boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
      },
    }),
  },
  caseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  caseIdContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  caseId: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0066CC',
  },
  patientInitials: {
    fontSize: 16,
    fontWeight: '500',
    color: '#374151',
    marginLeft: 8,
  },
  caseInfo: {
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  infoText: {
    fontSize: 14,
    color: '#6B7280',
    marginLeft: 6,
  },
  moduleBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeComplete: {
    backgroundColor: '#DBEAFE',
  },
  badgeIncomplete: {
    backgroundColor: '#F3F4F6',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '500',
  },
  badgeTextComplete: {
    color: '#1E40AF',
  },
  badgeTextIncomplete: {
    color: '#9CA3AF',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  fabContainer: {
    position: 'absolute',
    bottom: 24,
    right: 24,
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#0066CC',
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
      },
      android: {
        elevation: 8,
      },
      web: {
        boxShadow: '0 4px 8px rgba(0, 0, 0, 0.3)',
      },
    }),
  },
});
