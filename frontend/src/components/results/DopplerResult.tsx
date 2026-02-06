/**
 * Doppler result component.
 */

import { Card } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import type { DopplerOutput } from '@/lib/types';

interface DopplerResultProps {
  data: DopplerOutput;
}

export function DopplerResult({ data }: DopplerResultProps) {
  const hasAbnormalities =
    data.flags.ua_pi_elevated ||
    data.flags.ua_edv_absent ||
    data.flags.ua_edv_reversed ||
    data.flags.mca_pi_low ||
    data.flags.cpr_abnormal ||
    data.flags.dv_pi_elevated ||
    data.flags.dv_a_wave_abnormal ||
    data.flags.ut_pi_right_elevated ||
    data.flags.ut_pi_left_elevated ||
    data.flags.ut_pi_mean_elevated ||
    data.flags.ut_notch_right ||
    data.flags.ut_notch_left;

  return (
    <Card title="Resultado do Doppler">
      <div className="space-y-4">
        {data.cpr !== undefined && data.cpr !== null && (
          <div>
            <p className="text-sm text-gray-500">Índice Cérebro-Placentário (CPR)</p>
            <p
              className={`text-2xl font-bold ${
                data.flags.cpr_abnormal ? 'text-red-600' : 'text-green-600'
              }`}
            >
              {data.cpr.toFixed(2)}
            </p>
            {data.cpr_percentile !== undefined && data.cpr_percentile !== null && (
              <p className="text-sm text-gray-500">p{data.cpr_percentile.toFixed(1)}</p>
            )}
          </div>
        )}

        {data.ut_pi_right !== undefined && data.ut_pi_right !== null && (
          <div>
            <p className="text-sm text-gray-500">IP da Artéria Uterina Direita</p>
            <p
              className={`text-2xl font-bold ${
                data.flags.ut_pi_right_elevated ? 'text-red-600' : 'text-green-600'
              }`}
            >
              {data.ut_pi_right.toFixed(2)}
            </p>
            {data.ut_pi_right_percentile !== undefined && data.ut_pi_right_percentile !== null && (
              <p className="text-sm text-gray-500">p{data.ut_pi_right_percentile.toFixed(1)}</p>
            )}
          </div>
        )}

        {data.ut_pi_left !== undefined && data.ut_pi_left !== null && (
          <div>
            <p className="text-sm text-gray-500">IP da Artéria Uterina Esquerda</p>
            <p
              className={`text-2xl font-bold ${
                data.flags.ut_pi_left_elevated ? 'text-red-600' : 'text-green-600'
              }`}
            >
              {data.ut_pi_left.toFixed(2)}
            </p>
            {data.ut_pi_left_percentile !== undefined && data.ut_pi_left_percentile !== null && (
              <p className="text-sm text-gray-500">p{data.ut_pi_left_percentile.toFixed(1)}</p>
            )}
          </div>
        )}

        {data.ut_pi_mean !== undefined && data.ut_pi_mean !== null && (
          <div>
            <p className="text-sm text-gray-500">IP Médio das Artérias Uterinas</p>
            <p
              className={`text-2xl font-bold ${
                data.flags.ut_pi_mean_elevated ? 'text-red-600' : 'text-green-600'
              }`}
            >
              {data.ut_pi_mean.toFixed(2)}
            </p>
            {data.ut_pi_mean_percentile !== undefined && data.ut_pi_mean_percentile !== null && (
              <p className="text-sm text-gray-500">p{data.ut_pi_mean_percentile.toFixed(1)}</p>
            )}
          </div>
        )}

        <div className="p-3 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-500 mb-2">Resumo</p>
          <p className="font-medium text-gray-900">{data.summary}</p>
        </div>

        {hasAbnormalities && (
          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">Alterações Identificadas</p>
            <ul className="space-y-1">
              {data.flags.ua_pi_elevated && (
                <li className="flex items-center text-sm text-yellow-700">
                  <span className="w-2 h-2 bg-yellow-500 rounded-full mr-2" />
                  IP da AU elevado
                </li>
              )}
              {data.flags.ua_edv_absent && (
                <li className="flex items-center text-sm text-orange-700">
                  <span className="w-2 h-2 bg-orange-500 rounded-full mr-2" />
                  Diástole zero na AU
                </li>
              )}
              {data.flags.ua_edv_reversed && (
                <li className="flex items-center text-sm text-red-700">
                  <span className="w-2 h-2 bg-red-500 rounded-full mr-2" />
                  Diástole reversa na AU
                </li>
              )}
              {data.flags.mca_pi_low && (
                <li className="flex items-center text-sm text-yellow-700">
                  <span className="w-2 h-2 bg-yellow-500 rounded-full mr-2" />
                  IP da ACM baixo (redistribuição cerebral)
                </li>
              )}
              {data.flags.cpr_abnormal && (
                <li className="flex items-center text-sm text-orange-700">
                  <span className="w-2 h-2 bg-orange-500 rounded-full mr-2" />
                  CPR anormal
                </li>
              )}
              {data.flags.dv_pi_elevated && (
                <li className="flex items-center text-sm text-orange-700">
                  <span className="w-2 h-2 bg-orange-500 rounded-full mr-2" />
                  IP do DV elevado
                </li>
              )}
              {data.flags.dv_a_wave_abnormal && (
                <li className="flex items-center text-sm text-red-700">
                  <span className="w-2 h-2 bg-red-500 rounded-full mr-2" />
                  Onda-A do DV anormal
                </li>
              )}
              {data.flags.ut_pi_right_elevated && (
                <li className="flex items-center text-sm text-yellow-700">
                  <span className="w-2 h-2 bg-yellow-500 rounded-full mr-2" />
                  IP da artéria uterina D elevado (&gt;p95)
                </li>
              )}
              {data.flags.ut_pi_left_elevated && (
                <li className="flex items-center text-sm text-yellow-700">
                  <span className="w-2 h-2 bg-yellow-500 rounded-full mr-2" />
                  IP da artéria uterina E elevado (&gt;p95)
                </li>
              )}
              {data.flags.ut_pi_mean_elevated && (
                <li className="flex items-center text-sm text-yellow-700">
                  <span className="w-2 h-2 bg-yellow-500 rounded-full mr-2" />
                  IP médio das artérias uterinas elevado (&gt;p95)
                </li>
              )}
              {data.flags.ut_notch_right && (
                <li className="flex items-center text-sm text-yellow-700">
                  <span className="w-2 h-2 bg-yellow-500 rounded-full mr-2" />
                  Incisura na artéria uterina D
                </li>
              )}
              {data.flags.ut_notch_left && (
                <li className="flex items-center text-sm text-yellow-700">
                  <span className="w-2 h-2 bg-yellow-500 rounded-full mr-2" />
                  Incisura na artéria uterina E
                </li>
              )}
            </ul>
          </div>
        )}

        {hasAbnormalities && (
          <Alert
            variant={
              data.flags.ua_edv_reversed || data.flags.dv_a_wave_abnormal ? 'error' : 'warning'
            }
            title="Atenção"
          >
            Alterações Doppler identificadas. Avalie a necessidade de classificação e
            acompanhamento mais frequente.
          </Alert>
        )}
      </div>
    </Card>
  );
}
