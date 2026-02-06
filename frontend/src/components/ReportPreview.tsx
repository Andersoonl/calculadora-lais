/**
 * Report preview component.
 */

'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { api } from '@/lib/api';
import type { CaseState, ReportInput } from '@/lib/types';

interface ReportPreviewProps {
  caseData: CaseState;
}

export function ReportPreview({ caseData }: ReportPreviewProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [observations, setObservations] = useState(caseData.observations || '');

  const handleGeneratePdf = async () => {
    if (!caseData.dating) {
      setError('Dados de datação não encontrados');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const reportInput: ReportInput = {
        case_info: {
          case_id: caseData.id,
          patient_initials: caseData.caseInfo.patient_initials,
          exam_date: caseData.caseInfo.exam_date,
          examiner: caseData.caseInfo.examiner,
        },
        gestational_age: caseData.dating.gestational_age,
        edd: caseData.dating.edd,
        growth: caseData.growth,
        doppler: caseData.doppler,
        classification: caseData.classification,
        observations: observations || undefined,
      };

      const blob = await api.generateReport(reportInput);

      // Download the PDF
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `relatorio_${caseData.id}_${caseData.caseInfo.exam_date}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao gerar relatório');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('pt-BR');
  };

  return (
    <div className="space-y-6">
      <Card title="Resumo do Caso">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-500">ID do Caso</p>
              <p className="font-medium">{caseData.id.slice(0, 8)}...</p>
            </div>
            <div>
              <p className="text-gray-500">Data do Exame</p>
              <p className="font-medium">{formatDate(caseData.caseInfo.exam_date)}</p>
            </div>
            {caseData.dating && (
              <>
                <div>
                  <p className="text-gray-500">Idade Gestacional</p>
                  <p className="font-medium">
                    {caseData.dating.gestational_age.weeks}s{' '}
                    {caseData.dating.gestational_age.days}d
                  </p>
                </div>
                <div>
                  <p className="text-gray-500">DPP</p>
                  <p className="font-medium">{formatDate(caseData.dating.edd)}</p>
                </div>
              </>
            )}
          </div>

          {caseData.growth && (
            <div className="p-3 bg-blue-50 rounded-lg">
              <p className="text-sm font-medium text-blue-800">Crescimento</p>
              <p className="text-sm text-blue-700">
                EFW: {Math.round(caseData.growth.efw_grams)}g
                {caseData.growth.fetal_sex && ` | ${caseData.growth.fetal_sex}`}
              </p>
              {caseData.growth.percentiles && caseData.growth.percentiles.length > 0 && (
                <div className="mt-1 text-sm text-blue-600">
                  {caseData.growth.percentiles.map((p, i) => (
                    <span key={p.standard}>
                      {i > 0 && ' | '}
                      {p.standard}: p{p.percentile.toFixed(1)}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {caseData.doppler && (
            <div className="p-3 bg-purple-50 rounded-lg">
              <p className="text-sm font-medium text-purple-800">Doppler</p>
              <p className="text-sm text-purple-700">{caseData.doppler.summary}</p>
            </div>
          )}

          {caseData.classification && (
            <div
              className={`p-3 rounded-lg ${
                caseData.classification.severity === 'normal'
                  ? 'bg-green-50'
                  : caseData.classification.severity === 'grave' ||
                    caseData.classification.severity === 'crítico'
                  ? 'bg-red-50'
                  : 'bg-yellow-50'
              }`}
            >
              <p
                className={`text-sm font-medium ${
                  caseData.classification.severity === 'normal'
                    ? 'text-green-800'
                    : caseData.classification.severity === 'grave' ||
                      caseData.classification.severity === 'crítico'
                    ? 'text-red-800'
                    : 'text-yellow-800'
                }`}
              >
                Classificação: {caseData.classification.stage}
              </p>
            </div>
          )}
        </div>
      </Card>

      <Card title="Observações">
        <textarea
          className="w-full h-32 p-3 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary-500"
          placeholder="Adicione observações ao relatório..."
          value={observations}
          onChange={(e) => setObservations(e.target.value)}
        />
      </Card>

      {error && (
        <Alert variant="error" title="Erro">
          {error}
        </Alert>
      )}

      <Button onClick={handleGeneratePdf} loading={loading} className="w-full" size="lg">
        Gerar Relatório PDF
      </Button>
    </div>
  );
}
