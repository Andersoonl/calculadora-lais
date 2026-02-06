/**
 * Classification engine for fetal condition staging.
 *
 * Converted from Python backend/app/core/classification_engine.py
 */

import {
  ClassificationInput,
  ClassificationOutput,
  ClassificationSystem,
  DopplerFlags,
  GestationalAge,
  GaSpecificRecommendation,
} from '../../lib/types';

// Barcelona stages enum
export enum BarcelonaStage {
  NORMAL = 'normal',
  STAGE_I = 'stage_i',
  STAGE_II = 'stage_ii',
  STAGE_III = 'stage_iii',
  STAGE_IV = 'stage_iv',
}

// Barcelona classification criteria and recommendations
export const BARCELONA_CLASSIFICATION = {
  name: 'Barcelona/Gratacós',
  version: '1.0.0',
  stages: {
    [BarcelonaStage.STAGE_IV]: {
      severity: 'crítico',
      description: 'CTG anormal - situação de emergência',
      criteria: ['ctg_abnormal'],
      recommendations: [
        'Avaliação imediata',
        'Considerar parto de emergência',
        'Corticoterapia se <34 semanas (se tempo)',
      ],
    },
    [BarcelonaStage.STAGE_III]: {
      severity: 'grave',
      description: 'Diástole reversa na AU ou onda-A ausente/reversa no DV',
      criteria: ['ua_edv_reversed', 'dv_a_wave_abnormal'],
      recommendations: [
        'Internação hospitalar',
        'Monitorização intensiva',
        'Corticoterapia se <34 semanas',
        'Considerar parto se ≥32-34 semanas',
      ],
    },
    [BarcelonaStage.STAGE_II]: {
      severity: 'moderado',
      description: 'IP AU elevado com diástole zero ou IP DV elevado',
      criteria: ['ua_pi_elevated AND (ua_edv_absent OR dv_pi_elevated)'],
      recommendations: [
        'Monitorização frequente (2-3x/semana)',
        'Corticoterapia se <34 semanas',
        'Reavaliação em 3-4 dias',
      ],
    },
    [BarcelonaStage.STAGE_I]: {
      severity: 'leve',
      description: 'IP da AU elevado isolado',
      criteria: ['ua_pi_elevated'],
      recommendations: [
        'Monitorização semanal',
        'Reavaliação do crescimento em 2 semanas',
      ],
    },
    [BarcelonaStage.NORMAL]: {
      severity: 'normal',
      description: 'Sem critérios de alteração',
      criteria: [],
      recommendations: [
        'Acompanhamento conforme rotina pré-natal',
      ],
    },
  },
};

/**
 * Classify fetal condition using Barcelona/Gratacós staging.
 *
 * Stages (simplified):
 * - Stage I: UA PI > p95 (isolated)
 * - Stage II: UA PI > p95 + (EDV absent OR DV PI > p95)
 * - Stage III: UA EDV reversed OR DV a-wave absent/reversed
 * - Stage IV: CTG abnormal
 */
export function classifyBarcelona(
  dopplerFlags: DopplerFlags | undefined,
  ctgAbnormal: boolean = false,
  growthPercentile?: number,
  gestationalAge?: GestationalAge
): ClassificationOutput {
  const gaWeeks = gestationalAge?.weeks || 28; // Default if not provided
  const criteriaMet: string[] = [];

  // Check Stage IV first (most severe)
  if (ctgAbnormal) {
    criteriaMet.push('CTG anormal');
    const stageInfo = BARCELONA_CLASSIFICATION.stages[BarcelonaStage.STAGE_IV];
    return {
      system: 'barcelona',
      stage: BarcelonaStage.STAGE_IV,
      criteria_met: criteriaMet,
      recommendations: stageInfo.recommendations,
      severity: stageInfo.severity,
      description: stageInfo.description,
      ga_specific: getGaSpecificRecommendations(BarcelonaStage.STAGE_IV, gaWeeks),
      flow_summary: generateFlowSummary(dopplerFlags, ctgAbnormal, BarcelonaStage.STAGE_IV),
    };
  }

  if (!dopplerFlags) {
    // No Doppler data, assume normal
    const stageInfo = BARCELONA_CLASSIFICATION.stages[BarcelonaStage.NORMAL];
    return {
      system: 'barcelona',
      stage: BarcelonaStage.NORMAL,
      criteria_met: [],
      recommendations: stageInfo.recommendations,
      severity: stageInfo.severity,
      description: stageInfo.description,
      flow_summary: generateFlowSummary(undefined, false, BarcelonaStage.NORMAL),
    };
  }

  // Check Stage III
  if (dopplerFlags.ua_edv_reversed) {
    criteriaMet.push('Diástole reversa na AU');
  }
  if (dopplerFlags.dv_a_wave_abnormal) {
    criteriaMet.push('Onda-A do DV anormal');
  }

  if (dopplerFlags.ua_edv_reversed || dopplerFlags.dv_a_wave_abnormal) {
    const stageInfo = BARCELONA_CLASSIFICATION.stages[BarcelonaStage.STAGE_III];
    return {
      system: 'barcelona',
      stage: BarcelonaStage.STAGE_III,
      criteria_met: criteriaMet,
      recommendations: stageInfo.recommendations,
      severity: stageInfo.severity,
      description: stageInfo.description,
      ga_specific: getGaSpecificRecommendations(BarcelonaStage.STAGE_III, gaWeeks),
      flow_summary: generateFlowSummary(dopplerFlags, ctgAbnormal, BarcelonaStage.STAGE_III),
    };
  }

  // Check Stage II
  const criteriaMetStageII: string[] = [];
  if (dopplerFlags.ua_pi_elevated) {
    criteriaMetStageII.push('IP da AU elevado');

    if (dopplerFlags.ua_edv_absent) {
      criteriaMetStageII.push('Diástole zero na AU');
    }
    if (dopplerFlags.dv_pi_elevated) {
      criteriaMetStageII.push('IP do DV elevado');
    }

    if (dopplerFlags.ua_edv_absent || dopplerFlags.dv_pi_elevated) {
      const stageInfo = BARCELONA_CLASSIFICATION.stages[BarcelonaStage.STAGE_II];
      return {
        system: 'barcelona',
        stage: BarcelonaStage.STAGE_II,
        criteria_met: criteriaMetStageII,
        recommendations: stageInfo.recommendations,
        severity: stageInfo.severity,
        description: stageInfo.description,
        ga_specific: getGaSpecificRecommendations(BarcelonaStage.STAGE_II, gaWeeks),
        flow_summary: generateFlowSummary(dopplerFlags, ctgAbnormal, BarcelonaStage.STAGE_II),
      };
    }

    // Stage I - UA PI elevated alone
    const stageInfo = BARCELONA_CLASSIFICATION.stages[BarcelonaStage.STAGE_I];
    return {
      system: 'barcelona',
      stage: BarcelonaStage.STAGE_I,
      criteria_met: criteriaMetStageII,
      recommendations: stageInfo.recommendations,
      severity: stageInfo.severity,
      description: stageInfo.description,
      ga_specific: getGaSpecificRecommendations(BarcelonaStage.STAGE_I, gaWeeks),
      flow_summary: generateFlowSummary(dopplerFlags, ctgAbnormal, BarcelonaStage.STAGE_I),
    };
  }

  // Normal
  const stageInfo = BARCELONA_CLASSIFICATION.stages[BarcelonaStage.NORMAL];
  return {
    system: 'barcelona',
    stage: BarcelonaStage.NORMAL,
    criteria_met: [],
    recommendations: stageInfo.recommendations,
    severity: stageInfo.severity,
    description: stageInfo.description,
    flow_summary: generateFlowSummary(dopplerFlags, ctgAbnormal, BarcelonaStage.NORMAL),
  };
}

/**
 * Neutral classification without staging system.
 *
 * Simply reports findings without categorization.
 */
export function classifyNeutral(
  dopplerFlags: DopplerFlags | undefined,
  growthPercentile?: number
): ClassificationOutput {
  const findings: string[] = [];

  if (growthPercentile != null) {
    if (growthPercentile < 3) {
      findings.push('PIG severo (<p3)');
    } else if (growthPercentile < 10) {
      findings.push('PIG (p3-p10)');
    }
  }

  if (dopplerFlags) {
    if (dopplerFlags.ua_pi_elevated) {
      findings.push('IP da AU elevado');
    }
    if (dopplerFlags.ua_edv_absent) {
      findings.push('Diástole zero na AU');
    }
    if (dopplerFlags.ua_edv_reversed) {
      findings.push('Diástole reversa na AU');
    }
    if (dopplerFlags.mca_pi_low) {
      findings.push('Redistribuição cerebral');
    }
    if (dopplerFlags.cpr_abnormal) {
      findings.push('CPR anormal');
    }
    if (dopplerFlags.dv_pi_elevated) {
      findings.push('IP do DV elevado');
    }
    if (dopplerFlags.dv_a_wave_abnormal) {
      findings.push('Onda-A do DV anormal');
    }
  }

  if (findings.length === 0) {
    return {
      system: 'neutral',
      stage: 'Sem alterações',
      criteria_met: [],
      recommendations: ['Acompanhamento conforme rotina'],
      severity: 'normal',
      description: 'Nenhuma alteração identificada',
    };
  }

  let severity = 'leve';
  if (dopplerFlags && (dopplerFlags.ua_edv_reversed || dopplerFlags.dv_a_wave_abnormal)) {
    severity = 'grave';
  } else if (dopplerFlags && (dopplerFlags.ua_edv_absent || dopplerFlags.dv_pi_elevated)) {
    severity = 'moderado';
  }

  return {
    system: 'neutral',
    stage: 'Alterações identificadas',
    criteria_met: findings,
    recommendations: ['Avaliação individualizada recomendada'],
    severity,
    description: findings.join('; '),
  };
}

/**
 * Classify fetal condition using specified system.
 */
export function classify(input: ClassificationInput): ClassificationOutput {
  if (input.system === 'barcelona') {
    return classifyBarcelona(
      input.doppler_flags,
      input.ctg_abnormal,
      input.growth_percentile,
      input.gestational_age
    );
  } else {
    return classifyNeutral(input.doppler_flags, input.growth_percentile);
  }
}

/**
 * Get severity level as number (for comparisons).
 * 0 = normal, 1 = leve, 2 = moderado, 3 = grave, 4 = crítico
 */
export function getSeverityLevel(severity: string): number {
  switch (severity) {
    case 'normal':
      return 0;
    case 'leve':
      return 1;
    case 'moderado':
      return 2;
    case 'grave':
      return 3;
    case 'crítico':
      return 4;
    default:
      return 0;
  }
}

/**
 * Get severity color for UI.
 */
export function getSeverityColor(severity: string): string {
  switch (severity) {
    case 'normal':
      return '#22c55e'; // green
    case 'leve':
      return '#eab308'; // yellow
    case 'moderado':
      return '#f97316'; // orange
    case 'grave':
      return '#ef4444'; // red
    case 'crítico':
      return '#7f1d1d'; // dark red
    default:
      return '#6b7280'; // gray
  }
}

/**
 * Get GA-specific recommendations for Barcelona staging.
 * Based on ISUOG FGR guidelines 2020 and Barcelona protocol
 */
export function getGaSpecificRecommendations(
  stage: BarcelonaStage,
  gaWeeks: number
): GaSpecificRecommendation | undefined {
  if (stage === BarcelonaStage.NORMAL) return undefined;

  const isPreterm = gaWeeks < 34;
  const isEarlyPreterm = gaWeeks < 28;
  const isLateTerm = gaWeeks >= 37;

  switch (stage) {
    case BarcelonaStage.STAGE_I:
      return {
        ga_range: gaWeeks < 32 ? '<32 semanas' : gaWeeks < 37 ? '32-36 semanas' : '≥37 semanas',
        timing_of_delivery: gaWeeks < 37
          ? 'Parto não indicado apenas por estágio I'
          : 'Considerar parto às 37-38 semanas se PIG associado',
        monitoring_frequency: 'Doppler semanal',
        interventions: isPreterm
          ? ['Corticoide se <34 sem e piora esperada', 'Neuroprotecção (MgSO4) se <32 sem e parto iminente']
          : ['Monitorização do crescimento a cada 2 semanas'],
      };

    case BarcelonaStage.STAGE_II:
      return {
        ga_range: gaWeeks < 32 ? '<32 semanas' : gaWeeks < 34 ? '32-33 semanas' : '≥34 semanas',
        timing_of_delivery: gaWeeks < 32
          ? 'Individualizar - evitar parto se possível'
          : gaWeeks < 34
          ? 'Considerar parto às 34 semanas'
          : 'Parto indicado (≥34 semanas)',
        monitoring_frequency: 'Doppler 2-3x por semana',
        interventions: [
          'Corticoterapia (betametasona 12mg 2 doses)',
          isEarlyPreterm ? 'Neuroprotecção com MgSO4' : '',
          'Internação para monitorização',
        ].filter(Boolean),
      };

    case BarcelonaStage.STAGE_III:
      return {
        ga_range: gaWeeks < 30 ? '<30 semanas' : gaWeeks < 32 ? '30-31 semanas' : '≥32 semanas',
        timing_of_delivery: gaWeeks < 30
          ? 'Considerar parto às 30 semanas se estável'
          : gaWeeks < 32
          ? 'Parto às 30-32 semanas'
          : 'Parto indicado imediatamente',
        monitoring_frequency: 'Doppler diário + CTG contínuo',
        interventions: [
          'Corticoterapia urgente',
          'Neuroprotecção (MgSO4)',
          'Centro com UTI neonatal',
          'Discussão com equipe neonatal',
        ],
      };

    case BarcelonaStage.STAGE_IV:
      return {
        ga_range: 'Qualquer IG',
        timing_of_delivery: 'Parto de emergência',
        monitoring_frequency: 'CTG contínuo',
        interventions: [
          'Parto imediato independente da IG',
          'Via de parto: cesariana de emergência',
          'Comunicar equipe neonatal',
        ],
      };

    default:
      return undefined;
  }
}

/**
 * Generate flow summary for Barcelona classification.
 */
export function generateFlowSummary(
  dopplerFlags: DopplerFlags | undefined,
  ctgAbnormal: boolean,
  finalStage: BarcelonaStage
): ClassificationOutput['flow_summary'] {
  const steps = [
    {
      name: 'CTG',
      status: ctgAbnormal ? 'failed' : 'passed',
      detail: ctgAbnormal ? 'Anormal' : 'Normal',
    },
    {
      name: 'AU - Diástole',
      status: dopplerFlags?.ua_edv_reversed
        ? 'failed'
        : dopplerFlags?.ua_edv_absent
        ? 'failed'
        : 'passed',
      detail: dopplerFlags?.ua_edv_reversed
        ? 'Reversa'
        : dopplerFlags?.ua_edv_absent
        ? 'Zero'
        : 'Presente',
    },
    {
      name: 'DV - Onda A',
      status: dopplerFlags?.dv_a_wave_abnormal ? 'failed' : 'passed',
      detail: dopplerFlags?.dv_a_wave_abnormal ? 'Anormal' : 'Normal',
    },
    {
      name: 'DV - PI',
      status: dopplerFlags?.dv_pi_elevated ? 'failed' : 'passed',
      detail: dopplerFlags?.dv_pi_elevated ? '>p95' : 'Normal',
    },
    {
      name: 'AU - PI',
      status: dopplerFlags?.ua_pi_elevated ? 'failed' : 'passed',
      detail: dopplerFlags?.ua_pi_elevated ? '>p95' : 'Normal',
    },
  ] as Array<{ name: string; status: 'passed' | 'current' | 'failed' | 'pending'; detail?: string }>;

  // Mark current step based on stage
  let currentStep = 4; // Default to last step (normal)
  if (ctgAbnormal) currentStep = 0;
  else if (dopplerFlags?.ua_edv_reversed || dopplerFlags?.dv_a_wave_abnormal) currentStep = 1;
  else if (dopplerFlags?.ua_edv_absent || dopplerFlags?.dv_pi_elevated) currentStep = 3;
  else if (dopplerFlags?.ua_pi_elevated) currentStep = 4;

  steps[currentStep].status = 'current';

  return {
    current_step: currentStep,
    total_steps: steps.length,
    steps,
  };
}
