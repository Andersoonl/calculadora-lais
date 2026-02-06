/**
 * Report generation page.
 */

'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { ReportPreview } from '@/components/ReportPreview';
import { Alert } from '@/components/ui/Alert';
import { storage } from '@/lib/storage';
import type { CaseState } from '@/lib/types';

export default function ReportPage() {
  const params = useParams();
  const caseId = params.id as string;

  const [caseData, setCaseData] = useState<CaseState | null>(null);

  useEffect(() => {
    if (caseId) {
      const data = storage.getCase(caseId);
      if (data) {
        setCaseData(data);
      }
    }
  }, [caseId]);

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
        Por favor, complete a datação antes de gerar o relatório.
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Relatório</h1>

      <ReportPreview caseData={caseData} />
    </div>
  );
}
