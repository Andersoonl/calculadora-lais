import { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, Text, StyleSheet, Modal, ScrollView } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import { useFirstLaunch } from '../src/hooks/useStorage';
import { Button } from '../src/components/ui';

// Keep the splash screen visible while we fetch resources
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { isFirstLaunch, loading, acceptDisclaimer } = useFirstLaunch();
  const [showDisclaimer, setShowDisclaimer] = useState(false);

  useEffect(() => {
    if (!loading) {
      SplashScreen.hideAsync();
      if (isFirstLaunch) {
        setShowDisclaimer(true);
      }
    }
  }, [loading, isFirstLaunch]);

  const handleAcceptDisclaimer = () => {
    acceptDisclaimer();
    setShowDisclaimer(false);
  };

  if (loading) {
    return null;
  }

  return (
    <>
      <StatusBar style="auto" />
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: '#0066CC',
          },
          headerTintColor: '#FFFFFF',
          headerTitleStyle: {
            fontWeight: '600',
          },
        }}
      >
        <Stack.Screen
          name="index"
          options={{
            title: 'Calculadora LAIS',
          }}
        />
        <Stack.Screen
          name="new-case"
          options={{
            title: 'Novo Caso',
            presentation: 'modal',
          }}
        />
        <Stack.Screen
          name="case/[id]"
          options={{
            headerShown: false,
          }}
        />
      </Stack>

      {/* Disclaimer Modal */}
      <Modal
        visible={showDisclaimer}
        animationType="fade"
        transparent
        onRequestClose={() => {}}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Aviso Importante</Text>
            </View>
            <ScrollView style={styles.modalBody}>
              <Text style={styles.disclaimerText}>
                Este aplicativo é uma ferramenta de <Text style={styles.bold}>apoio educacional</Text> desenvolvida pelo LAIS/UFRN.
              </Text>
              <Text style={styles.disclaimerText}>
                <Text style={styles.bold}>NÃO substitui</Text> a avaliação médica profissional. Os resultados apresentados devem ser sempre validados por um profissional de saúde qualificado.
              </Text>
              <Text style={styles.disclaimerText}>
                Os dados inseridos ficam armazenados <Text style={styles.bold}>apenas no seu dispositivo</Text>. Não há envio de informações para servidores externos.
              </Text>
              <Text style={styles.disclaimerText}>
                Ao continuar, você declara que compreende as limitações desta ferramenta e concorda em utilizá-la de forma responsável.
              </Text>
            </ScrollView>
            <View style={styles.modalFooter}>
              <Button
                title="Li e Concordo"
                onPress={handleAcceptDisclaimer}
                fullWidth
              />
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    maxWidth: 400,
    width: '100%',
    maxHeight: '80%',
  },
  modalHeader: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  modalBody: {
    padding: 20,
  },
  disclaimerText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#374151',
    marginBottom: 16,
  },
  bold: {
    fontWeight: '600',
  },
  modalFooter: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
});
