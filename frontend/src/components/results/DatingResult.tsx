/**
 * Dating result component - Similar to FetalMed calculator.
 */

import { Card } from '@/components/ui/Card';
import type { DatingOutput } from '@/lib/types';

interface DatingResultProps {
  data: DatingOutput;
}

export function DatingResult({ data }: DatingResultProps) {
  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const formatDateLong = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  };

  // Calculate trimester
  const totalWeeks = data.gestational_age.weeks;
  let trimester = '1º Trimestre';
  if (totalWeeks >= 14 && totalWeeks < 28) {
    trimester = '2º Trimestre';
  } else if (totalWeeks >= 28) {
    trimester = '3º Trimestre';
  }

  // Calculate days remaining
  const totalDays = data.gestational_age.weeks * 7 + data.gestational_age.days;
  const daysRemaining = 280 - totalDays;
  const weeksRemaining = Math.floor(daysRemaining / 7);
  const daysRemainingExtra = daysRemaining % 7;

  return (
    <Card title="Resultado">
      <div className="space-y-6">
        {/* Main result - Gestational Age */}
        <div className="text-center p-6 bg-primary-50 rounded-xl">
          <p className="text-sm text-primary-600 font-medium mb-1">Idade Gestacional Atual</p>
          <p className="text-4xl font-bold text-primary-700">
            {data.gestational_age.weeks} semanas e {data.gestational_age.days} dias
          </p>
          <p className="text-sm text-primary-600 mt-2">{trimester}</p>
        </div>

        {/* Key dates */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
              Data Provável do Parto (DPP)
            </p>
            <p className="text-lg font-semibold text-gray-900">{formatDateLong(data.edd)}</p>
          </div>

          {data.lmp_date && (
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
                Data da Última Menstruação
              </p>
              <p className="text-lg font-semibold text-gray-900">{formatDate(data.lmp_date)}</p>
            </div>
          )}

          {data.conception_date && (
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
                Data Provável da Concepção
              </p>
              <p className="text-lg font-semibold text-gray-900">{formatDate(data.conception_date)}</p>
            </div>
          )}

          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Tempo Restante</p>
            <p className="text-lg font-semibold text-gray-900">
              {daysRemaining > 0
                ? `${weeksRemaining} semanas e ${daysRemainingExtra} dias`
                : 'Gestação a termo'}
            </p>
          </div>
        </div>

        {/* Additional info */}
        <div className="border-t border-gray-200 pt-4">
          <dl className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-gray-500">Método de cálculo</dt>
              <dd className="font-medium text-gray-900">{data.method}</dd>
            </div>
            <div>
              <dt className="text-gray-500">Data do cálculo</dt>
              <dd className="font-medium text-gray-900">{formatDate(data.exam_date)}</dd>
            </div>
          </dl>
        </div>

        {/* Gestational milestones hint */}
        {totalWeeks < 40 && (
          <div className="p-4 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>Próximos marcos:</strong>{' '}
              {totalWeeks < 12 && 'Translucência nucal (11-14 sem) • '}
              {totalWeeks < 20 && 'Morfológico (20-24 sem) • '}
              {totalWeeks < 28 && 'Ecocardiograma fetal (24-28 sem) • '}
              {totalWeeks < 37 && 'Termo (37 sem)'}
              {totalWeeks >= 37 && 'Gestação a termo - acompanhamento semanal'}
            </p>
          </div>
        )}
      </div>
    </Card>
  );
}
