/**
 * Classification form component.
 */

'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Card } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import type { ClassificationInput, DopplerFlags } from '@/lib/types';

interface ClassificationFormProps {
  dopplerFlags?: DopplerFlags;
  growthPercentile?: number;
  onSubmit: (data: ClassificationInput) => Promise<void>;
  loading?: boolean;
  error?: string | null;
}

export function ClassificationForm({
  dopplerFlags,
  growthPercentile,
  onSubmit,
  loading = false,
  error,
}: ClassificationFormProps) {
  const [system, setSystem] = useState<'barcelona' | 'neutral'>('barcelona');
  const [ctgAbnormal, setCtgAbnormal] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const data: ClassificationInput = {
      system,
      doppler_flags: dopplerFlags,
      growth_percentile: growthPercentile,
      ctg_abnormal: ctgAbnormal,
    };

    await onSubmit(data);
  };

  return (
    <Card title="Classificação" subtitle="Classifique o estágio fetal">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Select
          label="Sistema de Classificação"
          value={system}
          onChange={(value) => setSystem(value as 'barcelona' | 'neutral')}
          options={[
            { value: 'barcelona', label: 'Barcelona/Gratacós' },
            { value: 'neutral', label: 'Neutra (sem estadiamento)' },
          ]}
        />

        {dopplerFlags && (
          <div className="p-3 bg-gray-50 rounded-lg">
            <h4 className="text-sm font-medium text-gray-700 mb-2">Dados do Doppler</h4>
            <ul className="text-sm text-gray-600 space-y-1">
              {dopplerFlags.ua_pi_elevated && <li>• IP da AU elevado</li>}
              {dopplerFlags.ua_edv_absent && <li>• Diástole zero na AU</li>}
              {dopplerFlags.ua_edv_reversed && <li>• Diástole reversa na AU</li>}
              {dopplerFlags.mca_pi_low && <li>• IP da ACM baixo</li>}
              {dopplerFlags.cpr_abnormal && <li>• CPR anormal</li>}
              {dopplerFlags.dv_pi_elevated && <li>• IP do DV elevado</li>}
              {dopplerFlags.dv_a_wave_abnormal && <li>• Onda-A do DV anormal</li>}
              {!dopplerFlags.ua_pi_elevated &&
                !dopplerFlags.ua_edv_absent &&
                !dopplerFlags.ua_edv_reversed &&
                !dopplerFlags.mca_pi_low &&
                !dopplerFlags.cpr_abnormal &&
                !dopplerFlags.dv_pi_elevated &&
                !dopplerFlags.dv_a_wave_abnormal && <li>Sem alterações</li>}
            </ul>
          </div>
        )}

        {growthPercentile !== undefined && (
          <div className="p-3 bg-gray-50 rounded-lg">
            <h4 className="text-sm font-medium text-gray-700 mb-1">Percentil de Crescimento</h4>
            <p className="text-sm text-gray-600">p{growthPercentile.toFixed(1)}</p>
          </div>
        )}

        <div className="pt-2">
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={ctgAbnormal}
              onChange={(e) => setCtgAbnormal(e.target.checked)}
              className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
            />
            <span className="text-sm text-gray-700">CTG anormal</span>
          </label>
          <p className="text-xs text-gray-500 mt-1 ml-6">
            Marque se houver alterações significativas na cardiotocografia
          </p>
        </div>

        {error && (
          <Alert variant="error" title="Erro">
            {error}
          </Alert>
        )}

        <div className="pt-4">
          <Button type="submit" loading={loading} className="w-full">
            Classificar
          </Button>
        </div>
      </form>
    </Card>
  );
}
