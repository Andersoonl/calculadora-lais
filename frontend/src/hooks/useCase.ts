/**
 * Hook for managing case state.
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { storage } from '@/lib/storage';
import type {
  CaseState,
  CaseInfo,
  DatingOutput,
  GrowthOutput,
  DopplerOutput,
  ClassificationOutput,
} from '@/lib/types';

export function useCase(caseId?: string) {
  const [caseData, setCaseData] = useState<CaseState | null>(null);
  const [loading, setLoading] = useState(true);

  // Load case on mount
  useEffect(() => {
    if (caseId) {
      const saved = storage.getCase(caseId);
      if (saved) {
        setCaseData(saved);
      }
    }
    setLoading(false);
  }, [caseId]);

  // Create new case
  const createCase = useCallback((caseInfo: CaseInfo): CaseState => {
    const newCase: CaseState = {
      id: uuidv4(),
      caseInfo,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    storage.saveCase(newCase);
    storage.setCurrentCaseId(newCase.id);
    setCaseData(newCase);
    return newCase;
  }, []);

  // Update dating
  const updateDating = useCallback((dating: DatingOutput) => {
    if (!caseData) return;
    const updated = { ...caseData, dating, updatedAt: new Date().toISOString() };
    storage.saveCase(updated);
    setCaseData(updated);
  }, [caseData]);

  // Update growth
  const updateGrowth = useCallback((growth: GrowthOutput) => {
    if (!caseData) return;
    const updated = { ...caseData, growth, updatedAt: new Date().toISOString() };
    storage.saveCase(updated);
    setCaseData(updated);
  }, [caseData]);

  // Update Doppler
  const updateDoppler = useCallback((doppler: DopplerOutput) => {
    if (!caseData) return;
    const updated = { ...caseData, doppler, updatedAt: new Date().toISOString() };
    storage.saveCase(updated);
    setCaseData(updated);
  }, [caseData]);

  // Update classification
  const updateClassification = useCallback((classification: ClassificationOutput) => {
    if (!caseData) return;
    const updated = { ...caseData, classification, updatedAt: new Date().toISOString() };
    storage.saveCase(updated);
    setCaseData(updated);
  }, [caseData]);

  // Update observations
  const updateObservations = useCallback((observations: string) => {
    if (!caseData) return;
    const updated = { ...caseData, observations, updatedAt: new Date().toISOString() };
    storage.saveCase(updated);
    setCaseData(updated);
  }, [caseData]);

  // Delete case
  const deleteCase = useCallback(() => {
    if (!caseData) return;
    storage.deleteCase(caseData.id);
    storage.clearCurrentCaseId();
    setCaseData(null);
  }, [caseData]);

  return {
    caseData,
    loading,
    createCase,
    updateDating,
    updateGrowth,
    updateDoppler,
    updateClassification,
    updateObservations,
    deleteCase,
  };
}
