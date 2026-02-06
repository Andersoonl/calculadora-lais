/**
 * Growth calculation page.
 */

'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { GrowthForm } from '@/components/forms/GrowthForm';
import { GrowthResult } from '@/components/results/GrowthResult';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { api } from '@/lib/api';
import { storage } from '@/lib/storage';
import type { GrowthInput, GrowthOutput, CaseState, GestationalAge } from '@/lib/types';

export default function GrowthPage() {
  const params = useParams();
  const router = useRouter();
  const caseId = params.id as string;

  const [caseData, setCaseData] = useState<CaseState | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<GrowthOutput | null>(null);

  useEffect(() => {
    if (caseId) {
      const data = storage.getCase(caseId);
      if (data) {
        setCaseData(data);
        if (data.growth) {
          setResult(data.growth);
        }
      }
    }
  }, [caseId]);

  const handleSubmit = async (data: GrowthInput) => {
    setLoading(true);
    setError(null);

    try {
      const growthResult = await api.calculateGrowth(data);
      setResult(growthResult);

      // Update case
      if (caseData) {
        const updatedCase: CaseState = {
          ...caseData,
          growth: growthResult,
          updatedAt: new Date().toISOString(),
        };
        storage.saveCase(updatedCase);
        setCaseData(updatedCase);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao calcular crescimento');
    } finally {
      setLoading(false);
    }
  };

  const handleContinue = () => {
    router.push(`/case/${caseId}/doppler`);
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
        Por favor, complete a datação antes de calcular o crescimento.
      </Alert>
    );
  }

  const gestationalAge: GestationalAge = caseData.dating.gestational_age;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Biometria e Crescimento</h1>

      <GrowthForm
        gestationalAge={gestationalAge}
        onSubmit={handleSubmit}
        loading={loading}
        error={error}
      />

      {result && (
        <>
          <GrowthResult data={result} />
          <Button onClick={handleContinue} className="w-full" size="lg">
            Continuar para Doppler
          </Button>
        </>
      )}
    </div>
  );
}
