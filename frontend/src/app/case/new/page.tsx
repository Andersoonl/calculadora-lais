/**
 * New case / Dating page.
 */

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { v4 as uuidv4 } from 'uuid';
import { DatingForm } from '@/components/forms/DatingForm';
import { DatingResult } from '@/components/results/DatingResult';
import { Button } from '@/components/ui/Button';
import { api } from '@/lib/api';
import { storage } from '@/lib/storage';
import type { DatingInput, DatingOutput, CaseState } from '@/lib/types';

export default function NewCasePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DatingOutput | null>(null);
  const [caseId, setCaseId] = useState<string | null>(null);

  const handleSubmit = async (data: DatingInput) => {
    setLoading(true);
    setError(null);

    try {
      const datingResult = await api.calculateDating(data);
      setResult(datingResult);

      // Create new case
      const newCaseId = uuidv4();
      const newCase: CaseState = {
        id: newCaseId,
        caseInfo: {
          case_id: newCaseId,
          exam_date: data.exam_date,
          patient_initials: data.patient_initials,
        },
        dating: datingResult,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      storage.saveCase(newCase);
      storage.setCurrentCaseId(newCaseId);
      setCaseId(newCaseId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao calcular datação');
    } finally {
      setLoading(false);
    }
  };

  const handleContinue = () => {
    if (caseId) {
      router.push(`/case/${caseId}/growth`);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Novo Caso - Datação</h1>

      <div className="space-y-6">
        <DatingForm onSubmit={handleSubmit} loading={loading} error={error} />

        {result && (
          <>
            <DatingResult data={result} />
            <Button onClick={handleContinue} className="w-full" size="lg">
              Continuar para Biometria
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
