/**
 * Custom hook for case management.
 */

import { useState, useCallback, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { format } from 'date-fns';
import {
  CaseState,
  CaseInfo,
  DatingOutput,
  GrowthOutput,
  DopplerOutput,
  ClassificationOutput,
} from '../lib/types';
import {
  getAllCases,
  getCase as getStoredCase,
  saveCase as storeSaveCase,
  deleteCase as storeDeleteCase,
} from '../lib/storage';

/**
 * Hook for managing a single case.
 */
export function useCase(caseId?: string) {
  const [caseData, setCaseData] = useState<CaseState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load case on mount or when caseId changes
  useEffect(() => {
    if (caseId) {
      setLoading(true);
      const stored = getStoredCase(caseId);
      if (stored) {
        setCaseData(stored);
      } else {
        setError('Caso não encontrado');
      }
      setLoading(false);
    } else {
      setCaseData(null);
      setLoading(false);
    }
  }, [caseId]);

  // Create new case
  const createCase = useCallback((caseInfo: Partial<CaseInfo>): CaseState => {
    const now = new Date().toISOString();
    const newCase: CaseState = {
      id: uuidv4(),
      caseInfo: {
        case_id: uuidv4().slice(0, 8).toUpperCase(),
        exam_date: format(new Date(), 'yyyy-MM-dd'),
        ...caseInfo,
      },
      createdAt: now,
      updatedAt: now,
    };
    storeSaveCase(newCase);
    setCaseData(newCase);
    return newCase;
  }, []);

  // Update case info
  const updateCaseInfo = useCallback(
    (updates: Partial<CaseInfo>) => {
      if (!caseData) return;
      const updatedCase: CaseState = {
        ...caseData,
        caseInfo: { ...caseData.caseInfo, ...updates },
        updatedAt: new Date().toISOString(),
      };
      storeSaveCase(updatedCase);
      setCaseData(updatedCase);
    },
    [caseData]
  );

  // Update dating
  const updateDating = useCallback(
    (dating: DatingOutput) => {
      if (!caseData) return;
      const updatedCase: CaseState = {
        ...caseData,
        dating,
        updatedAt: new Date().toISOString(),
      };
      storeSaveCase(updatedCase);
      setCaseData(updatedCase);
    },
    [caseData]
  );

  // Update growth
  const updateGrowth = useCallback(
    (growth: GrowthOutput) => {
      if (!caseData) return;
      const updatedCase: CaseState = {
        ...caseData,
        growth,
        updatedAt: new Date().toISOString(),
      };
      storeSaveCase(updatedCase);
      setCaseData(updatedCase);
    },
    [caseData]
  );

  // Update doppler
  const updateDoppler = useCallback(
    (doppler: DopplerOutput) => {
      if (!caseData) return;
      const updatedCase: CaseState = {
        ...caseData,
        doppler,
        updatedAt: new Date().toISOString(),
      };
      storeSaveCase(updatedCase);
      setCaseData(updatedCase);
    },
    [caseData]
  );

  // Update classification
  const updateClassification = useCallback(
    (classification: ClassificationOutput) => {
      if (!caseData) return;
      const updatedCase: CaseState = {
        ...caseData,
        classification,
        updatedAt: new Date().toISOString(),
      };
      storeSaveCase(updatedCase);
      setCaseData(updatedCase);
    },
    [caseData]
  );

  // Update observations
  const updateObservations = useCallback(
    (observations: string) => {
      if (!caseData) return;
      const updatedCase: CaseState = {
        ...caseData,
        observations,
        updatedAt: new Date().toISOString(),
      };
      storeSaveCase(updatedCase);
      setCaseData(updatedCase);
    },
    [caseData]
  );

  // Delete case
  const deleteCase = useCallback(() => {
    if (caseData) {
      storeDeleteCase(caseData.id);
      setCaseData(null);
    }
  }, [caseData]);

  // Save entire case
  const saveCase = useCallback((data: CaseState) => {
    storeSaveCase(data);
    setCaseData(data);
  }, []);

  return {
    caseData,
    loading,
    error,
    createCase,
    updateCaseInfo,
    updateDating,
    updateGrowth,
    updateDoppler,
    updateClassification,
    updateObservations,
    deleteCase,
    saveCase,
  };
}

/**
 * Hook for managing list of cases.
 */
export function useCases() {
  const [cases, setCases] = useState<CaseState[]>([]);
  const [loading, setLoading] = useState(true);

  // Load all cases
  const loadCases = useCallback(() => {
    setLoading(true);
    const allCases = getAllCases();
    // Sort by updatedAt descending
    allCases.sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
    setCases(allCases);
    setLoading(false);
  }, []);

  // Load on mount
  useEffect(() => {
    loadCases();
  }, [loadCases]);

  // Delete a case
  const deleteCase = useCallback(
    (id: string) => {
      storeDeleteCase(id);
      loadCases();
    },
    [loadCases]
  );

  return {
    cases,
    loading,
    refresh: loadCases,
    deleteCase,
  };
}
