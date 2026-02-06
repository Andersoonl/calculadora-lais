/**
 * Growth form component.
 */

'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { Select } from '@/components/ui/Select';
import type { GrowthInput, GestationalAge, FetalSex } from '@/lib/types';

interface GrowthFormProps {
  gestationalAge: GestationalAge;
  onSubmit: (data: GrowthInput) => Promise<void>;
  loading?: boolean;
  error?: string | null;
}

const SEX_OPTIONS = [
  { value: 'unknown', label: 'Indeterminado' },
  { value: 'male', label: 'Masculino' },
  { value: 'female', label: 'Feminino' },
];

export function GrowthForm({ gestationalAge, onSubmit, loading = false, error }: GrowthFormProps) {
  const [bpd, setBpd] = useState('');
  const [hc, setHc] = useState('');
  const [ac, setAc] = useState('');
  const [fl, setFl] = useState('');
  const [fetalSex, setFetalSex] = useState<FetalSex>('unknown');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const data: GrowthInput = {
      gestational_age: gestationalAge,
      biometry: {
        bpd: { value: parseFloat(bpd), unit: 'mm' },
        hc: { value: parseFloat(hc), unit: 'mm' },
        ac: { value: parseFloat(ac), unit: 'mm' },
        fl: { value: parseFloat(fl), unit: 'mm' },
      },
      fetal_sex: fetalSex,
    };

    await onSubmit(data);
  };

  return (
    <Card
      title="Biometria Fetal"
      subtitle={`IG: ${gestationalAge.weeks}s ${gestationalAge.days}d`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Select
            label="Sexo do Feto"
            options={SEX_OPTIONS}
            value={fetalSex}
            onChange={(value) => setFetalSex(value as FetalSex)}
          />
          <p className="mt-1 text-xs text-gray-500">
            O sexo influencia o percentil na curva de Barcelona
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="BPD"
            type="number"
            step="0.1"
            min="20"
            max="120"
            value={bpd}
            onChange={(e) => setBpd(e.target.value)}
            placeholder="Ex: 82"
            suffix="mm"
            hint="20-120mm"
            required
          />

          <Input
            label="HC"
            type="number"
            step="0.1"
            min="80"
            max="400"
            value={hc}
            onChange={(e) => setHc(e.target.value)}
            placeholder="Ex: 295"
            suffix="mm"
            hint="80-400mm"
            required
          />

          <Input
            label="AC"
            type="number"
            step="0.1"
            min="50"
            max="450"
            value={ac}
            onChange={(e) => setAc(e.target.value)}
            placeholder="Ex: 280"
            suffix="mm"
            hint="50-450mm"
            required
          />

          <Input
            label="FL"
            type="number"
            step="0.1"
            min="10"
            max="90"
            value={fl}
            onChange={(e) => setFl(e.target.value)}
            placeholder="Ex: 62"
            suffix="mm"
            hint="10-90mm"
            required
          />
        </div>

        {error && (
          <Alert variant="error" title="Erro">
            {error}
          </Alert>
        )}

        <div className="pt-4">
          <Button type="submit" loading={loading} className="w-full">
            Calcular Peso Fetal
          </Button>
        </div>
      </form>
    </Card>
  );
}
