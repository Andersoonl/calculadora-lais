/**
 * Classification page.
 */

'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ClassificationForm } from '@/components/forms/ClassificationForm';
import { ClassificationResult } from '@/components/results/ClassificationResult';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { api } from '@/lib/api';
import { storage } from '@/lib/storage';
import type { ClassificationInput, ClassificationOutput, CaseState } from '@/lib/types';

export default function ClassificationPage() {
  const params = useParams();
  const router = useRouter();
  const caseId = params.id as string;

  const [caseData, setCaseData] = useState<CaseState | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ClassificationOutput | null>(null);

  useEffect(() => {
    if (caseId) {
      const data = storage.getCase(caseId);
      if (data) {
        setCaseData(data);
        if (data.classification) {
          setResult(data.classification);
        }
      }
    }
  }, [caseId]);

  const handleSubmit = async (data: ClassificationInput) => {
    setLoading(true);
    setError(null);

    try {
      const classificationResult = await api.classify(data);
      setResult(classificationResult);

      // Update case
      if (caseData) {
        const updatedCase: CaseState = {
          ...caseData,
          classification: classificationResult,
          updatedAt: new Date().toISOString(),
        };
        storage.saveCase(updatedCase);
        setCaseData(updatedCase);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao classificar');
    } finally {
      setLoading(false);
    }
  };

  const handleContinue = () => {
    router.push(`/case/${caseId}/report`);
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
        Por favor, complete a datação antes de classificar.
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Classificação</h1>

      <ClassificationForm
        dopplerFlags={caseData.doppler?.flags}
        growthPercentile={caseData.growth?.percentile}
        onSubmit={handleSubmit}
        loading={loading}
        error={error}
      />

      {result && (
        <>
          <ClassificationResult data={result} />
          <Button onClick={handleContinue} className="w-full" size="lg">
            Gerar Relatório
          </Button>
        </>
      )}
    </div>
  );
}
