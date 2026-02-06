/**
 * Growth result component.
 */

import { Card } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import type { GrowthOutput, PercentileResult } from '@/lib/types';

interface GrowthResultProps {
  data: GrowthOutput;
}

export function GrowthResult({ data }: GrowthResultProps) {
  const getPercentileColor = (percentile: number) => {
    if (percentile < 3) return 'text-red-600';
    if (percentile < 10) return 'text-yellow-600';
    if (percentile > 97) return 'text-red-600';
    if (percentile > 90) return 'text-yellow-600';
    return 'text-green-600';
  };

  const getPercentileBgColor = (percentile: number) => {
    if (percentile < 3) return 'bg-red-50 border-red-200';
    if (percentile < 10) return 'bg-yellow-50 border-yellow-200';
    if (percentile > 97) return 'bg-red-50 border-red-200';
    if (percentile > 90) return 'bg-yellow-50 border-yellow-200';
    return 'bg-green-50 border-green-200';
  };

  const formatWeight = (grams: number) => {
    if (grams >= 1000) {
      return `${(grams / 1000).toFixed(2)} kg`;
    }
    return `${Math.round(grams)} g`;
  };

  // Handle both old format (single percentile) and new format (percentiles array)
  const percentiles: PercentileResult[] = data.percentiles || [];
  const hasLowPercentile = percentiles.length > 0 && percentiles.some((p) => p.percentile < 10);

  // If no percentiles array, show message to recalculate
  if (percentiles.length === 0) {
    return (
      <Card title="Resultado do Crescimento">
        <div className="text-center py-4">
          <p className="text-gray-500">Dados em formato antigo. Por favor, calcule novamente.</p>
        </div>
      </Card>
    );
  }

  return (
    <Card title="Resultado do Crescimento">
      <div className="space-y-4">
        <div className="text-center p-4 bg-primary-50 rounded-lg">
          <p className="text-sm text-gray-500">Peso Fetal Estimado ({data.formula})</p>
          <p className="text-3xl font-bold text-primary-600">{formatWeight(data.efw_grams)}</p>
          {data.fetal_sex && (
            <p className="text-sm text-gray-500 mt-1">Sexo: {data.fetal_sex}</p>
          )}
        </div>

        <div>
          <p className="text-sm font-medium text-gray-700 mb-3">Percentis por Curva de Referência</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {data.percentiles.map((result: PercentileResult) => (
              <div
                key={result.standard}
                className={`p-4 rounded-lg border ${getPercentileBgColor(result.percentile)}`}
              >
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                  {result.standard}
                </p>
                <p className={`text-2xl font-bold ${getPercentileColor(result.percentile)}`}>
                  p{result.percentile.toFixed(1)}
                </p>
                <p className="text-sm text-gray-600 mt-1">{result.classification}</p>
                {result.z_score !== undefined && result.z_score !== null && (
                  <p className="text-xs text-gray-400 mt-1">Z-score: {result.z_score.toFixed(2)}</p>
                )}
              </div>
            ))}
          </div>
        </div>

        {hasLowPercentile && (
          <Alert variant="warning" title="Atenção">
            Peso fetal abaixo do percentil 10 em pelo menos uma curva de referência. Considere avaliação complementar.
          </Alert>
        )}
      </div>
    </Card>
  );
}
