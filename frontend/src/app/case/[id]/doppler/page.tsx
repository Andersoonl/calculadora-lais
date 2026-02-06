/**
 * Doppler analysis page.
 */

'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { DopplerForm } from '@/components/forms/DopplerForm';
import { DopplerResult } from '@/components/results/DopplerResult';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { api } from '@/lib/api';
import { storage } from '@/lib/storage';
import type { DopplerInput, DopplerOutput, CaseState, GestationalAge } from '@/lib/types';

export default function DopplerPage() {
  const params = useParams();
  const router = useRouter();
  const caseId = params.id as string;

  const [caseData, setCaseData] = useState<CaseState | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DopplerOutput | null>(null);

  useEffect(() => {
    if (caseId) {
      const data = storage.getCase(caseId);
      if (data) {
        setCaseData(data);
        if (data.doppler) {
          setResult(data.doppler);
        }
      }
    }
  }, [caseId]);

  const handleSubmit = async (data: DopplerInput) => {
    setLoading(true);
    setError(null);

    try {
      const dopplerResult = await api.calculateDoppler(data);
      setResult(dopplerResult);

      // Update case
      if (caseData) {
        const updatedCase: CaseState = {
          ...caseData,
          doppler: dopplerResult,
          updatedAt: new Date().toISOString(),
        };
        storage.saveCase(updatedCase);
        setCaseData(updatedCase);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao analisar Doppler');
    } finally {
      setLoading(false);
    }
  };

  const handleContinue = () => {
    router.push(`/case/${caseId}/classification`);
  };

  const handleSkip = () => {
    router.push(`/case/${caseId}/classification`);
  };

  if (!caseData) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Caso não encontrado</p>
      </div>
    );
  }

  if (!caseData.dating) {
    return (
      <Alert variant="warning" title="Datação necessária">
        Por favor, complete a datação antes de analisar o Doppler.
      </Alert>
    );
  }

  const gestationalAge: GestationalAge = caseData.dating.gestational_age;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Análise Doppler</h1>
        {!result && (
          <Button variant="ghost" onClick={handleSkip}>
            Pular
          </Button>
        )}
      </div>

      <DopplerForm
        gestationalAge={gestationalAge}
        onSubmit={handleSubmit}
        loading={loading}
        error={error}
      />

      {result && (
        <>
          <DopplerResult data={result} />
          <Button onClick={handleContinue} className="w-full" size="lg">
            Continuar para Classificação
          </Button>
        </>
      )}
    </div>
  );
}
