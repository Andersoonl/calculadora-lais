/**
 * Custom hooks for storage operations.
 */

import { useState, useCallback, useEffect } from 'react';
import {
  getSettings,
  saveSettings,
  AppSettings,
  isFirstLaunch,
  acceptDisclaimer,
  exportAllData,
  importData,
} from '../lib/storage';

/**
 * Hook for managing app settings.
 */
export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(getSettings);

  const updateSettings = useCallback((updates: Partial<AppSettings>) => {
    saveSettings(updates);
    setSettings((prev) => ({ ...prev, ...updates }));
  }, []);

  return {
    settings,
    updateSettings,
  };
}

/**
 * Hook for managing first launch / disclaimer.
 */
export function useFirstLaunch() {
  const [isFirst, setIsFirst] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setIsFirst(isFirstLaunch());
    setLoading(false);
  }, []);

  const accept = useCallback(() => {
    acceptDisclaimer();
    setIsFirst(false);
  }, []);

  return {
    isFirstLaunch: isFirst,
    loading,
    acceptDisclaimer: accept,
  };
}

/**
 * Hook for data import/export.
 */
export function useDataExport() {
  const [exporting, setExporting] = useState(false);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const exportData = useCallback(async (): Promise<string> => {
    setExporting(true);
    setError(null);
    try {
      const data = exportAllData();
      return data;
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Erro ao exportar dados';
      setError(message);
      throw e;
    } finally {
      setExporting(false);
    }
  }, []);

  const importDataFromJson = useCallback(
    async (jsonString: string): Promise<number> => {
      setImporting(true);
      setError(null);
      try {
        const result = importData(jsonString);
        return result.casesImported;
      } catch (e) {
        const message = e instanceof Error ? e.message : 'Erro ao importar dados';
        setError(message);
        throw e;
      } finally {
        setImporting(false);
      }
    },
    []
  );

  return {
    exportData,
    importData: importDataFromJson,
    exporting,
    importing,
    error,
  };
}
