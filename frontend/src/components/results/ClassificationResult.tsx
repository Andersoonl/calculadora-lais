/**
 * Classification result component.
 */

import { Card } from '@/components/ui/Card';
import type { ClassificationOutput } from '@/lib/types';

interface ClassificationResultProps {
  data: ClassificationOutput;
}

export function ClassificationResult({ data }: ClassificationResultProps) {
  const getSeverityStyles = (severity: string) => {
    switch (severity) {
      case 'crítico':
        return {
          bg: 'bg-red-100',
          border: 'border-red-500',
          text: 'text-red-800',
          badge: 'bg-red-500',
        };
      case 'grave':
        return {
          bg: 'bg-orange-100',
          border: 'border-orange-500',
          text: 'text-orange-800',
          badge: 'bg-orange-500',
        };
      case 'moderado':
        return {
          bg: 'bg-yellow-100',
          border: 'border-yellow-500',
          text: 'text-yellow-800',
          badge: 'bg-yellow-500',
        };
      case 'leve':
        return {
          bg: 'bg-blue-100',
          border: 'border-blue-500',
          text: 'text-blue-800',
          badge: 'bg-blue-500',
        };
      default:
        return {
          bg: 'bg-green-100',
          border: 'border-green-500',
          text: 'text-green-800',
          badge: 'bg-green-500',
        };
    }
  };

  const styles = getSeverityStyles(data.severity);

  return (
    <Card title="Resultado da Classificação">
      <div className="space-y-4">
        <div className={`p-4 rounded-lg border-l-4 ${styles.bg} ${styles.border}`}>
          <div className="flex items-center justify-between mb-2">
            <h3 className={`text-lg font-bold ${styles.text}`}>{data.stage}</h3>
            <span className={`px-2 py-1 text-xs font-medium text-white rounded ${styles.badge}`}>
              {data.severity.toUpperCase()}
            </span>
          </div>
          <p className={`text-sm ${styles.text}`}>{data.description}</p>
        </div>

        {data.criteria_met.length > 0 && (
          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">Critérios Atendidos</p>
            <ul className="space-y-1">
              {data.criteria_met.map((criterion, index) => (
                <li key={index} className="flex items-center text-sm text-gray-600">
                  <svg
                    className="w-4 h-4 text-primary-500 mr-2"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                  {criterion}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div>
          <p className="text-sm font-medium text-gray-700 mb-2">Recomendações</p>
          <ul className="space-y-2">
            {data.recommendations.map((rec, index) => (
              <li key={index} className="flex items-start text-sm text-gray-600">
                <svg
                  className="w-4 h-4 text-gray-400 mr-2 mt-0.5 flex-shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
                {rec}
              </li>
            ))}
          </ul>
        </div>

        <div className="pt-2 border-t border-gray-200">
          <p className="text-xs text-gray-500">
            Sistema: {data.system === 'barcelona' ? 'Barcelona/Gratacós' : 'Neutro'}
          </p>
        </div>
      </div>
    </Card>
  );
}
