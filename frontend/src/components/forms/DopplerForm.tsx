/**
 * Doppler form component.
 */

'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import type { DopplerInput, GestationalAge } from '@/lib/types';

interface DopplerFormProps {
  gestationalAge: GestationalAge;
  onSubmit: (data: DopplerInput) => Promise<void>;
  loading?: boolean;
  error?: string | null;
}

export function DopplerForm({ gestationalAge, onSubmit, loading = false, error }: DopplerFormProps) {
  const [uaPi, setUaPi] = useState('');
  const [mcaPi, setMcaPi] = useState('');
  const [dvPi, setDvPi] = useState('');
  const [uaEdvAbsent, setUaEdvAbsent] = useState(false);
  const [uaEdvReversed, setUaEdvReversed] = useState(false);
  const [dvAWaveAbsent, setDvAWaveAbsent] = useState(false);
  const [utPiRight, setUtPiRight] = useState('');
  const [utPiLeft, setUtPiLeft] = useState('');
  const [utNotchRight, setUtNotchRight] = useState(false);
  const [utNotchLeft, setUtNotchLeft] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const data: DopplerInput = {
      gestational_age: gestationalAge,
      indices: {
        ua_pi: uaPi ? parseFloat(uaPi) : undefined,
        mca_pi: mcaPi ? parseFloat(mcaPi) : undefined,
        dv_pi: dvPi ? parseFloat(dvPi) : undefined,
        ua_edv_absent: uaEdvAbsent,
        ua_edv_reversed: uaEdvReversed,
        dv_a_wave_absent: dvAWaveAbsent,
        dv_a_wave_reversed: false,
        ut_pi_right: utPiRight ? parseFloat(utPiRight) : undefined,
        ut_pi_left: utPiLeft ? parseFloat(utPiLeft) : undefined,
        ut_notch_right: utNotchRight,
        ut_notch_left: utNotchLeft,
      },
    };

    await onSubmit(data);
  };

  return (
    <Card
      title="Doppler"
      subtitle={`IG: ${gestationalAge.weeks}s ${gestationalAge.days}d`}
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-3">Artéria Umbilical (AU)</h4>
          <div className="space-y-3">
            <Input
              label="IP da AU"
              type="number"
              step="0.01"
              min="0"
              value={uaPi}
              onChange={(e) => setUaPi(e.target.value)}
              placeholder="Ex: 1.0"
              hint="Índice de pulsatilidade"
            />

            <div className="flex items-center space-x-4">
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={uaEdvAbsent}
                  onChange={(e) => {
                    setUaEdvAbsent(e.target.checked);
                    if (e.target.checked) setUaEdvReversed(false);
                  }}
                  className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm text-gray-700">Diástole zero</span>
              </label>

              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={uaEdvReversed}
                  onChange={(e) => {
                    setUaEdvReversed(e.target.checked);
                    if (e.target.checked) setUaEdvAbsent(false);
                  }}
                  className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm text-gray-700">Diástole reversa</span>
              </label>
            </div>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-3">Artéria Cerebral Média (ACM)</h4>
          <Input
            label="IP da ACM"
            type="number"
            step="0.01"
            min="0"
            value={mcaPi}
            onChange={(e) => setMcaPi(e.target.value)}
            placeholder="Ex: 1.5"
            hint="Índice de pulsatilidade"
          />
        </div>

        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-3">Ducto Venoso (DV)</h4>
          <div className="space-y-3">
            <Input
              label="IP do DV"
              type="number"
              step="0.01"
              min="0"
              value={dvPi}
              onChange={(e) => setDvPi(e.target.value)}
              placeholder="Ex: 0.6"
              hint="Índice de pulsatilidade"
            />

            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={dvAWaveAbsent}
                onChange={(e) => setDvAWaveAbsent(e.target.checked)}
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <span className="text-sm text-gray-700">Onda-A ausente/reversa</span>
            </label>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-3">Artéria Uterina Direita</h4>
          <div className="space-y-3">
            <Input
              label="IP da Artéria Uterina D"
              type="number"
              step="0.01"
              min="0"
              value={utPiRight}
              onChange={(e) => setUtPiRight(e.target.value)}
              placeholder="Ex: 0.85"
              hint="Índice de pulsatilidade"
            />

            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={utNotchRight}
                onChange={(e) => setUtNotchRight(e.target.checked)}
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <span className="text-sm text-gray-700">Incisura protodiastólica presente</span>
            </label>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-3">Artéria Uterina Esquerda</h4>
          <div className="space-y-3">
            <Input
              label="IP da Artéria Uterina E"
              type="number"
              step="0.01"
              min="0"
              value={utPiLeft}
              onChange={(e) => setUtPiLeft(e.target.value)}
              placeholder="Ex: 0.85"
              hint="Índice de pulsatilidade"
            />

            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={utNotchLeft}
                onChange={(e) => setUtNotchLeft(e.target.checked)}
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <span className="text-sm text-gray-700">Incisura protodiastólica presente</span>
            </label>
          </div>
        </div>

        {error && (
          <Alert variant="error" title="Erro">
            {error}
          </Alert>
        )}

        <div className="pt-4">
          <Button type="submit" loading={loading} className="w-full">
            Analisar Doppler
          </Button>
        </div>
      </form>
    </Card>
  );
}
