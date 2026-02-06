/**
 * Dating form component - Based on FetalMed calculator.
 */

'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import type { DatingInput } from '@/lib/types';

interface DatingFormProps {
  onSubmit: (data: DatingInput) => Promise<void>;
  loading?: boolean;
  error?: string | null;
}

type DatingMethod = 'lmp' | 'edd' | 'previous_exam';

export function DatingForm({ onSubmit, loading = false, error }: DatingFormProps) {
  const [examDate, setExamDate] = useState(new Date().toISOString().split('T')[0]);
  const [patientInitials, setPatientInitials] = useState('');
  const [method, setMethod] = useState<DatingMethod>('lmp');

  // LMP method
  const [lmp, setLmp] = useState('');

  // EDD method
  const [edd, setEdd] = useState('');

  // Previous exam method
  const [previousExamDate, setPreviousExamDate] = useState('');
  const [weeks, setWeeks] = useState('');
  const [days, setDays] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const data: DatingInput = {
      exam_date: examDate,
      patient_initials: patientInitials || undefined,
    };

    if (method === 'lmp') {
      data.lmp = lmp || undefined;
    } else if (method === 'edd') {
      data.edd = edd || undefined;
    } else if (method === 'previous_exam') {
      data.previous_exam = {
        date: previousExamDate,
        gestational_age: {
          weeks: parseInt(weeks) || 0,
          days: parseInt(days) || 0,
        },
      };
    }

    await onSubmit(data);
  };

  return (
    <Card title="Calculadora de Idade Gestacional" subtitle="Calcule a idade gestacional atual">
      <form onSubmit={handleSubmit} className="space-y-5">
        <Input
          label="Iniciais do Paciente"
          value={patientInitials}
          onChange={(e) => setPatientInitials(e.target.value)}
          placeholder="Ex: ABC"
          maxLength={5}
        />

        <Input
          label="Data do Cálculo"
          type="date"
          value={examDate}
          onChange={(e) => setExamDate(e.target.value)}
          hint="Data para a qual deseja calcular a IG (geralmente hoje)"
          required
        />

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Escolha o dado que você possui:
          </label>
          <div className="space-y-2">
            <label className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
              <input
                type="radio"
                name="method"
                value="lmp"
                checked={method === 'lmp'}
                onChange={() => setMethod('lmp')}
                className="mr-3 text-primary-600 focus:ring-primary-500"
              />
              <div>
                <span className="text-sm font-medium text-gray-900">Data da Última Menstruação (DUM)</span>
                <p className="text-xs text-gray-500">Primeiro dia da última menstruação</p>
              </div>
            </label>

            <label className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
              <input
                type="radio"
                name="method"
                value="edd"
                checked={method === 'edd'}
                onChange={() => setMethod('edd')}
                className="mr-3 text-primary-600 focus:ring-primary-500"
              />
              <div>
                <span className="text-sm font-medium text-gray-900">Data Provável do Parto (DPP)</span>
                <p className="text-xs text-gray-500">Se já possui a DPP calculada</p>
              </div>
            </label>

            <label className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
              <input
                type="radio"
                name="method"
                value="previous_exam"
                checked={method === 'previous_exam'}
                onChange={() => setMethod('previous_exam')}
                className="mr-3 text-primary-600 focus:ring-primary-500"
              />
              <div>
                <span className="text-sm font-medium text-gray-900">Data de Exame Anterior</span>
                <p className="text-xs text-gray-500">Data de uma USG anterior + IG naquela data</p>
              </div>
            </label>
          </div>
        </div>

        {method === 'lmp' && (
          <Input
            label="Data da Última Menstruação (DUM)"
            type="date"
            value={lmp}
            onChange={(e) => setLmp(e.target.value)}
            required
          />
        )}

        {method === 'edd' && (
          <Input
            label="Data Provável do Parto (DPP)"
            type="date"
            value={edd}
            onChange={(e) => setEdd(e.target.value)}
            required
          />
        )}

        {method === 'previous_exam' && (
          <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
            <Input
              label="Data do Exame Anterior"
              type="date"
              value={previousExamDate}
              onChange={(e) => setPreviousExamDate(e.target.value)}
              required
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Idade Gestacional no Exame Anterior
              </label>
              <div className="flex space-x-4">
                <div className="flex-1">
                  <Input
                    type="number"
                    min="0"
                    max="44"
                    value={weeks}
                    onChange={(e) => setWeeks(e.target.value)}
                    placeholder="Semanas"
                    suffix="sem"
                    required
                  />
                </div>
                <div className="flex-1">
                  <Input
                    type="number"
                    min="0"
                    max="6"
                    value={days}
                    onChange={(e) => setDays(e.target.value)}
                    placeholder="Dias"
                    suffix="dias"
                    required
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {error && (
          <Alert variant="error" title="Erro">
            {error}
          </Alert>
        )}

        <div className="pt-2">
          <Button type="submit" loading={loading} className="w-full">
            Calcular
          </Button>
        </div>
      </form>
    </Card>
  );
}
