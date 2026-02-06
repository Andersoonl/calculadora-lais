/**
 * Doppler analysis engine.
 *
 * Converted from Python backend/app/core/doppler_engine.py
 */

import {
  GestationalAge,
  DopplerIndices,
  DopplerInput,
  DopplerOutput,
  DopplerFlags,
  DopplerIndexResult,
  McaPsvResult,
  createDefaultDopplerFlags,
} from '../../lib/types';

// Default thresholds (can be customized)
export const DEFAULT_THRESHOLDS = {
  ua_pi: { p95: 1.2 },
  mca_pi: { p5: 1.1 },
  cpr: { p5: 1.08 },
  dv_pi: { p95: 0.95 },
};

/**
 * Umbilical Artery PI reference values by GA (Acharya et al., UOG 2005)
 * Format: {GA_weeks: [p5, p50, p95]}
 */
const UA_PI_TABLE: Record<number, [number, number, number]> = {
  20: [0.79, 1.03, 1.36], 21: [0.76, 1.00, 1.31], 22: [0.74, 0.97, 1.27],
  23: [0.71, 0.94, 1.23], 24: [0.69, 0.91, 1.20], 25: [0.67, 0.88, 1.16],
  26: [0.65, 0.86, 1.13], 27: [0.63, 0.84, 1.10], 28: [0.62, 0.82, 1.08],
  29: [0.60, 0.80, 1.05], 30: [0.59, 0.78, 1.03], 31: [0.57, 0.77, 1.01],
  32: [0.56, 0.75, 0.99], 33: [0.55, 0.74, 0.97], 34: [0.54, 0.73, 0.96],
  35: [0.53, 0.72, 0.94], 36: [0.52, 0.71, 0.93], 37: [0.51, 0.70, 0.92],
  38: [0.51, 0.69, 0.91], 39: [0.50, 0.69, 0.90], 40: [0.50, 0.68, 0.90],
};

/**
 * Middle Cerebral Artery PI reference values by GA (Ebbing et al., UOG 2007)
 * Format: {GA_weeks: [p5, p50, p95]}
 */
const MCA_PI_TABLE: Record<number, [number, number, number]> = {
  20: [1.36, 1.83, 2.31], 21: [1.40, 1.87, 2.34], 22: [1.44, 1.91, 2.38],
  23: [1.47, 1.94, 2.41], 24: [1.49, 1.96, 2.44], 25: [1.51, 1.98, 2.45],
  26: [1.52, 1.99, 2.46], 27: [1.53, 1.99, 2.46], 28: [1.52, 1.99, 2.45],
  29: [1.51, 1.97, 2.43], 30: [1.49, 1.95, 2.41], 31: [1.46, 1.92, 2.37],
  32: [1.43, 1.87, 2.32], 33: [1.38, 1.82, 2.26], 34: [1.33, 1.76, 2.19],
  35: [1.27, 1.69, 2.11], 36: [1.21, 1.62, 2.02], 37: [1.14, 1.53, 1.93],
  38: [1.06, 1.45, 1.83], 39: [0.98, 1.35, 1.72], 40: [0.90, 1.25, 1.61],
};

/**
 * MCA PSV reference values by GA (Mari et al., NEJM 2000)
 * Format: {GA_weeks: median} in cm/s
 * Used for fetal anemia detection
 */
const MCA_PSV_MEDIAN: Record<number, number> = {
  18: 23.2, 19: 25.0, 20: 26.9, 21: 28.9, 22: 31.1, 23: 33.4,
  24: 35.9, 25: 38.6, 26: 41.5, 27: 44.6, 28: 47.9, 29: 51.5,
  30: 55.4, 31: 59.5, 32: 64.0, 33: 68.7, 34: 73.9, 35: 79.4,
  36: 85.3, 37: 91.7, 38: 98.6, 39: 106.0, 40: 113.9,
};

/**
 * Ductus Venosus PI reference values by GA (Kessler et al., UOG 2006)
 * Format: {GA_weeks: [p5, p50, p95]}
 */
const DV_PI_TABLE: Record<number, [number, number, number]> = {
  20: [0.35, 0.52, 0.76], 21: [0.34, 0.51, 0.74], 22: [0.33, 0.50, 0.73],
  23: [0.32, 0.49, 0.71], 24: [0.31, 0.48, 0.70], 25: [0.30, 0.47, 0.68],
  26: [0.29, 0.46, 0.67], 27: [0.28, 0.45, 0.65], 28: [0.27, 0.44, 0.64],
  29: [0.27, 0.43, 0.63], 30: [0.26, 0.42, 0.62], 31: [0.25, 0.41, 0.61],
  32: [0.25, 0.41, 0.60], 33: [0.24, 0.40, 0.59], 34: [0.24, 0.40, 0.58],
  35: [0.23, 0.39, 0.58], 36: [0.23, 0.39, 0.57], 37: [0.23, 0.38, 0.57],
  38: [0.22, 0.38, 0.56], 39: [0.22, 0.38, 0.56], 40: [0.22, 0.37, 0.56],
};

// Uterine artery PI reference values by gestational age (Gomez et al., UOG 2008)
// Format: {GA_weeks: [p5, p50, p95]}
export const UTERINE_ARTERY_PI_TABLE: Record<number, [number, number, number]> = {
  11: [0.98, 1.79, 2.60],
  12: [0.95, 1.68, 2.41],
  13: [0.92, 1.58, 2.24],
  14: [0.89, 1.49, 2.09],
  15: [0.86, 1.41, 1.96],
  16: [0.84, 1.34, 1.84],
  17: [0.81, 1.28, 1.74],
  18: [0.79, 1.22, 1.65],
  19: [0.77, 1.17, 1.57],
  20: [0.75, 1.13, 1.50],
  21: [0.73, 1.09, 1.44],
  22: [0.72, 1.05, 1.38],
  23: [0.70, 1.02, 1.34],
  24: [0.69, 0.99, 1.30],
  25: [0.67, 0.97, 1.26],
  26: [0.66, 0.94, 1.23],
  27: [0.65, 0.92, 1.20],
  28: [0.64, 0.90, 1.17],
  29: [0.63, 0.89, 1.14],
  30: [0.62, 0.87, 1.12],
  31: [0.61, 0.86, 1.10],
  32: [0.60, 0.84, 1.08],
  33: [0.59, 0.83, 1.06],
  34: [0.58, 0.82, 1.05],
  35: [0.58, 0.81, 1.04],
  36: [0.57, 0.80, 1.02],
  37: [0.56, 0.79, 1.01],
  38: [0.56, 0.78, 1.00],
  39: [0.55, 0.77, 0.99],
  40: [0.55, 0.77, 0.98],
  41: [0.54, 0.76, 0.98],
};

/**
 * Approximate normal CDF using Abramowitz and Stegun formula.
 */
function normalCdf(z: number): number {
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const p = 0.3275911;

  const sign = z >= 0 ? 1 : -1;
  const absZ = Math.abs(z);

  const t = 1.0 / (1.0 + p * absZ);
  const y =
    1.0 -
    (((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t * Math.exp((-absZ * absZ) / 2));

  return 0.5 * (1.0 + sign * y);
}

/**
 * Calculate percentile and z-score for a Doppler index.
 */
function calculateDopplerPercentile(
  value: number,
  gaWeeks: number,
  reference: Record<number, [number, number, number]>,
  isLowAbnormal: boolean = false
): DopplerIndexResult {
  const weeks = Math.max(20, Math.min(40, gaWeeks));
  const [p5, p50, p95] = reference[weeks] || reference[40];

  // Estimate SD from p5 and p95
  const sd = (p95 - p5) / (2 * 1.645);
  const z = sd > 0 ? (value - p50) / sd : 0;
  const percentile = normalCdf(z) * 100;

  let status: DopplerIndexResult['status'];
  if (isLowAbnormal) {
    // For MCA PI, low values are abnormal
    if (percentile < 5) status = 'abnormal';
    else if (percentile < 10) status = 'borderline';
    else status = 'normal';
  } else {
    // For UA PI, DV PI, high values are abnormal
    if (percentile > 95) status = 'abnormal';
    else if (percentile > 90) status = 'borderline';
    else status = 'normal';
  }

  return {
    value,
    percentile: Math.round(Math.max(0.1, Math.min(99.9, percentile)) * 10) / 10,
    z_score: Math.round(z * 100) / 100,
    reference_p50: p50,
    reference_p95: p95,
    status,
  };
}

/**
 * Calculate MCA PSV MoM for fetal anemia screening.
 * Based on Mari et al., NEJM 2000
 */
function calculateMcaPsvMom(psvValue: number, gaWeeks: number): McaPsvResult {
  const weeks = Math.max(18, Math.min(40, gaWeeks));
  const median = MCA_PSV_MEDIAN[weeks] || MCA_PSV_MEDIAN[40];
  const mom = psvValue / median;

  let anemiaRisk: McaPsvResult['anemia_risk'];
  let interpretation: string;

  if (mom < 1.29) {
    anemiaRisk = 'none';
    interpretation = 'MoM normal - baixo risco de anemia fetal';
  } else if (mom < 1.50) {
    anemiaRisk = 'mild';
    interpretation = 'MoM levemente elevado - considerar monitoramento';
  } else if (mom < 1.55) {
    anemiaRisk = 'moderate';
    interpretation = 'MoM elevado - risco de anemia moderada';
  } else {
    anemiaRisk = 'severe';
    interpretation = 'MoM muito elevado - alto risco de anemia grave';
  }

  return {
    value: psvValue,
    mom: Math.round(mom * 100) / 100,
    median,
    anemia_risk: anemiaRisk,
    interpretation,
  };
}

/**
 * Calculate severity score based on Doppler findings.
 */
function calculateSeverityScore(flags: DopplerFlags): { score: number; label: string } {
  let score = 0;

  // Uterine arteries (screening level)
  if (flags.ut_pi_mean_elevated || flags.ut_notch_right || flags.ut_notch_left) score += 0.5;

  // Umbilical artery
  if (flags.ua_pi_elevated) score += 1;
  if (flags.ua_edv_absent) score += 2;
  if (flags.ua_edv_reversed) score += 3;

  // MCA redistribution
  if (flags.mca_pi_low || flags.cpr_abnormal) score += 1;

  // Ductus venosus
  if (flags.dv_pi_elevated) score += 1;
  if (flags.dv_a_wave_abnormal) score += 2;

  // Cap at 4
  score = Math.min(4, score);

  let label: string;
  if (score === 0) label = 'Normal';
  else if (score <= 1) label = 'Alteração leve';
  else if (score <= 2) label = 'Alteração moderada';
  else if (score <= 3) label = 'Alteração grave';
  else label = 'Alteração crítica';

  return { score, label };
}

/**
 * Calculate percentile for uterine artery PI and check if elevated.
 *
 * Based on Gomez O, et al. Reference ranges for uterine artery mean pulsatility
 * index at 11-41 weeks of gestation. Ultrasound Obstet Gynecol. 2008;32:128-132.
 */
export function getUterineArteryPercentile(
  gaWeeks: number,
  gaDays: number,
  utPi: number
): { percentile: number; isElevated: boolean } {
  // Clamp to valid range
  let weeks = gaWeeks;
  if (weeks < 11) weeks = 11;
  if (weeks > 41) weeks = 41;

  let [p5, p50, p95] = UTERINE_ARTERY_PI_TABLE[weeks];

  // Interpolate with next week if days > 0
  if (gaDays > 0 && weeks < 41) {
    const nextWeek = weeks + 1;
    const [p5Next, p50Next, p95Next] = UTERINE_ARTERY_PI_TABLE[nextWeek];
    const factor = gaDays / 7.0;
    p5 = p5 + factor * (p5Next - p5);
    p50 = p50 + factor * (p50Next - p50);
    p95 = p95 + factor * (p95Next - p95);
  }

  // Calculate percentile using log-normal approximation
  const logPi = Math.log(utPi);
  const logP5 = Math.log(p5);
  const logP50 = Math.log(p50);
  const logP95 = Math.log(p95);

  // Estimate SD from p5 and p95 (z = -1.645 for p5, z = 1.645 for p95)
  const sd = (logP95 - logP5) / (2 * 1.645);

  // Calculate z-score
  const z = sd > 0 ? (logPi - logP50) / sd : 0;

  // Convert z-score to percentile
  let percentile = normalCdf(z) * 100;
  percentile = Math.max(0.1, Math.min(99.9, percentile));

  // Check if elevated (> p95)
  const isElevated = utPi > p95;

  return {
    percentile: Math.round(percentile * 10) / 10,
    isElevated,
  };
}

/**
 * Calculate Cerebroplacental Ratio (CPR).
 *
 * CPR = MCA PI / UA PI
 */
export function calculateCpr(mcaPi: number, uaPi: number): number {
  if (uaPi <= 0) {
    throw new Error('IP da AU deve ser maior que zero');
  }

  return Math.round((mcaPi / uaPi) * 100) / 100;
}

/**
 * Analyze Doppler indices and identify abnormalities.
 */
export function analyzeDoppler(
  input: DopplerInput,
  thresholds = DEFAULT_THRESHOLDS
): DopplerOutput {
  const { indices, gestational_age: ga } = input;

  // Initialize flags
  const flags: DopplerFlags = createDefaultDopplerFlags();

  // Calculate UA PI percentile
  let uaPiResult: DopplerIndexResult | undefined;
  if (indices.ua_pi != null) {
    uaPiResult = calculateDopplerPercentile(indices.ua_pi, ga.weeks, UA_PI_TABLE, false);
    if (uaPiResult.status !== 'normal') {
      flags.ua_pi_elevated = true;
    }
  }

  // Calculate MCA PI percentile
  let mcaPiResult: DopplerIndexResult | undefined;
  if (indices.mca_pi != null) {
    mcaPiResult = calculateDopplerPercentile(indices.mca_pi, ga.weeks, MCA_PI_TABLE, true);
    if (mcaPiResult.status !== 'normal') {
      flags.mca_pi_low = true;
    }
  }

  // Calculate MCA PSV MoM for anemia screening
  let mcaPsvResult: McaPsvResult | undefined;
  if (indices.mca_psv != null) {
    mcaPsvResult = calculateMcaPsvMom(indices.mca_psv, ga.weeks);
  }

  // Calculate DV PI percentile
  let dvPiResult: DopplerIndexResult | undefined;
  if (indices.dv_pi != null) {
    dvPiResult = calculateDopplerPercentile(indices.dv_pi, ga.weeks, DV_PI_TABLE, false);
    if (dvPiResult.status !== 'normal') {
      flags.dv_pi_elevated = true;
    }
  }

  // Calculate CPR if both indices available
  let cpr: number | undefined;
  let cprPercentile: number | undefined;
  let cprStatus: 'normal' | 'borderline' | 'abnormal' | undefined;

  if (indices.mca_pi != null && indices.ua_pi != null) {
    cpr = calculateCpr(indices.mca_pi, indices.ua_pi);

    // Check CPR threshold
    const cprThreshold = thresholds.cpr?.p5 ?? 1.08;
    if (cpr < cprThreshold) {
      flags.cpr_abnormal = true;
      cprStatus = 'abnormal';
    } else if (cpr < 1.2) {
      cprStatus = 'borderline';
    } else {
      cprStatus = 'normal';
    }
  }

  // Check UA EDV
  if (indices.ua_edv_absent) {
    flags.ua_edv_absent = true;
  }
  if (indices.ua_edv_reversed) {
    flags.ua_edv_reversed = true;
  }

  if (indices.dv_a_wave_absent || indices.dv_a_wave_reversed) {
    flags.dv_a_wave_abnormal = true;
  }

  // Check uterine arteries - right
  let utPiRight: number | undefined;
  let utPiRightPercentile: number | undefined;

  if (indices.ut_pi_right != null) {
    utPiRight = indices.ut_pi_right;
    const result = getUterineArteryPercentile(ga.weeks, ga.days, indices.ut_pi_right);
    utPiRightPercentile = result.percentile;
    if (result.isElevated) {
      flags.ut_pi_right_elevated = true;
    }
  }

  if (indices.ut_notch_right) {
    flags.ut_notch_right = true;
  }

  // Check uterine arteries - left
  let utPiLeft: number | undefined;
  let utPiLeftPercentile: number | undefined;

  if (indices.ut_pi_left != null) {
    utPiLeft = indices.ut_pi_left;
    const result = getUterineArteryPercentile(ga.weeks, ga.days, indices.ut_pi_left);
    utPiLeftPercentile = result.percentile;
    if (result.isElevated) {
      flags.ut_pi_left_elevated = true;
    }
  }

  if (indices.ut_notch_left) {
    flags.ut_notch_left = true;
  }

  // Calculate mean if both arteries are provided
  let utPiMean: number | undefined;
  let utPiMeanPercentile: number | undefined;

  if (utPiRight != null && utPiLeft != null) {
    utPiMean = Math.round(((utPiRight + utPiLeft) / 2) * 100) / 100;
    const result = getUterineArteryPercentile(ga.weeks, ga.days, utPiMean);
    utPiMeanPercentile = result.percentile;
    if (result.isElevated) {
      flags.ut_pi_mean_elevated = true;
    }
  }

  // Calculate severity score
  const { score: severityScore, label: severityLabel } = calculateSeverityScore(flags);

  // Generate summary
  const summary = generateSummary(
    flags,
    cpr,
    utPiRight,
    utPiRightPercentile,
    utPiLeft,
    utPiLeftPercentile,
    utPiMean,
    utPiMeanPercentile
  );

  return {
    cpr,
    cpr_percentile: cprPercentile,
    cpr_status: cprStatus,
    ua_pi_result: uaPiResult,
    mca_pi_result: mcaPiResult,
    mca_psv_result: mcaPsvResult,
    dv_pi_result: dvPiResult,
    ut_pi_right: utPiRight,
    ut_pi_right_percentile: utPiRightPercentile,
    ut_pi_left: utPiLeft,
    ut_pi_left_percentile: utPiLeftPercentile,
    ut_pi_mean: utPiMean,
    ut_pi_mean_percentile: utPiMeanPercentile,
    flags,
    gestational_age: ga,
    summary,
    severity_score: severityScore,
    severity_label: severityLabel,
  };
}

/**
 * Generate human-readable summary of Doppler findings.
 */
function generateSummary(
  flags: DopplerFlags,
  cpr?: number,
  utPiRight?: number,
  utPiRightPercentile?: number,
  utPiLeft?: number,
  utPiLeftPercentile?: number,
  utPiMean?: number,
  utPiMeanPercentile?: number
): string {
  const findings: string[] = [];

  // Uterine arteries first (screening/pre-eclampsia)
  if (flags.ut_pi_right_elevated) {
    const percentileStr = utPiRightPercentile ? ` (p${Math.round(utPiRightPercentile)})` : '';
    findings.push(`IP da artéria uterina D elevado${percentileStr}`);
  }
  if (flags.ut_pi_left_elevated) {
    const percentileStr = utPiLeftPercentile ? ` (p${Math.round(utPiLeftPercentile)})` : '';
    findings.push(`IP da artéria uterina E elevado${percentileStr}`);
  }
  if (flags.ut_pi_mean_elevated) {
    const percentileStr = utPiMeanPercentile ? ` (p${Math.round(utPiMeanPercentile)})` : '';
    findings.push(`IP médio das artérias uterinas elevado${percentileStr}`);
  }
  if (flags.ut_notch_right) {
    findings.push('Incisura na artéria uterina D');
  }
  if (flags.ut_notch_left) {
    findings.push('Incisura na artéria uterina E');
  }

  // Umbilical artery
  if (flags.ua_edv_reversed) {
    findings.push('Diástole reversa na AU');
  } else if (flags.ua_edv_absent) {
    findings.push('Diástole zero na AU');
  } else if (flags.ua_pi_elevated) {
    findings.push('IP da AU elevado');
  }

  if (flags.mca_pi_low) {
    findings.push('Redistribuição cerebral (IP ACM baixo)');
  }

  if (flags.cpr_abnormal && cpr != null) {
    findings.push(`CPR anormal (${cpr.toFixed(2)})`);
  }

  if (flags.dv_a_wave_abnormal) {
    findings.push('Onda-A do DV anormal');
  } else if (flags.dv_pi_elevated) {
    findings.push('IP do DV elevado');
  }

  if (findings.length === 0) {
    return 'Doppler sem alterações significativas';
  }

  return 'Alterações: ' + findings.join('; ');
}

/**
 * Check if any critical Doppler abnormality is present.
 */
export function hasCriticalDopplerAbnormality(flags: DopplerFlags): boolean {
  return flags.ua_edv_reversed || flags.dv_a_wave_abnormal;
}

/**
 * Check if any moderate Doppler abnormality is present.
 */
export function hasModerateDopplerAbnormality(flags: DopplerFlags): boolean {
  return flags.ua_edv_absent || flags.dv_pi_elevated;
}
