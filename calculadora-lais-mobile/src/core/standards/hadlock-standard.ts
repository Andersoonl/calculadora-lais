/**
 * Hadlock growth standard implementation.
 *
 * Converted from Python backend/app/core/standards/hadlock_standard.py
 *
 * Based on:
 * Hadlock FP, Harrist RB, Martinez-Poyer J.
 * In utero analysis of fetal growth: a sonographic weight standard.
 * Radiology. 1991;181(1):129-133.
 */

// Hadlock 1991 reference table: {GA_weeks: [p10, p50, p90]} in grams
// Data from 10-42 weeks
export const HADLOCK_REFERENCE_TABLE: Record<number, [number, number, number]> = {
  10: [26, 35, 47],
  11: [34, 45, 60],
  12: [43, 58, 77],
  13: [55, 73, 97],
  14: [70, 93, 124],
  15: [88, 117, 156],
  16: [110, 146, 194],
  17: [136, 181, 241],
  18: [167, 223, 296],
  19: [205, 273, 362],
  20: [248, 331, 440],
  21: [299, 399, 530],
  22: [359, 478, 636],
  23: [426, 568, 756],
  24: [503, 670, 891],
  25: [589, 785, 1045],
  26: [685, 913, 1215],
  27: [791, 1055, 1403],
  28: [908, 1210, 1609],
  29: [1034, 1379, 1834],
  30: [1169, 1559, 2074],
  31: [1313, 1751, 2329],
  32: [1465, 1953, 2599],
  33: [1622, 2162, 2876],
  34: [1783, 2377, 3162],
  35: [1946, 2595, 3452],
  36: [2110, 2813, 3742],
  37: [2271, 3028, 4027],
  38: [2427, 3236, 4305],
  39: [2576, 3435, 4570],
  40: [2714, 3619, 4815],
  41: [2839, 3785, 5035],
  42: [2949, 3932, 5230],
};

/**
 * Interpolate percentiles for fractional GA.
 */
function interpolateGa(
  gaWeeks: number,
  gaDays: number
): [number, number, number] {
  // Clamp to valid range
  let weeks = gaWeeks;
  let days = gaDays;

  if (weeks < 10) {
    weeks = 10;
    days = 0;
  } else if (weeks > 42) {
    weeks = 42;
    days = 0;
  }

  // Get base values
  const [p10Base, p50Base, p90Base] = HADLOCK_REFERENCE_TABLE[weeks];

  // If no days or at end of range, return base values
  if (days === 0 || weeks >= 42) {
    return [p10Base, p50Base, p90Base];
  }

  // Interpolate with next week
  const nextWeek = Math.min(weeks + 1, 42);
  const [p10Next, p50Next, p90Next] = HADLOCK_REFERENCE_TABLE[nextWeek];

  // Linear interpolation factor
  const factor = days / 7.0;

  const p10 = p10Base + factor * (p10Next - p10Base);
  const p50 = p50Base + factor * (p50Next - p50Base);
  const p90 = p90Base + factor * (p90Next - p90Base);

  return [p10, p50, p90];
}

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
 * Approximate inverse normal CDF (probit function).
 * Rational approximation for 0 < p < 1.
 */
function inverseNormalCdf(p: number): number {
  if (p <= 0) return -4.0;
  if (p >= 1) return 4.0;

  const a = [
    -3.969683028665376e1,
    2.209460984245205e2,
    -2.759285104469687e2,
    1.383577518672690e2,
    -3.066479806614716e1,
    2.506628277459239e0,
  ];
  const b = [
    -5.447609879822406e1,
    1.615858368580409e2,
    -1.556989798598866e2,
    6.680131188771972e1,
    -1.328068155288572e1,
  ];
  const c = [
    -7.784894002430293e-3,
    -3.223964580411365e-1,
    -2.400758277161838e0,
    -2.549732539343734e0,
    4.374664141464968e0,
    2.938163982698783e0,
  ];
  const d = [
    7.784695709041462e-3,
    3.224671290700398e-1,
    2.445134137142996e0,
    3.754408661907416e0,
  ];

  const pLow = 0.02425;
  const pHigh = 1 - pLow;

  if (p < pLow) {
    const q = Math.sqrt(-2 * Math.log(p));
    return (
      ((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]
    ) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  } else if (p <= pHigh) {
    const q = p - 0.5;
    const r = q * q;
    return (
      ((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]
    ) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  } else {
    const q = Math.sqrt(-2 * Math.log(1 - p));
    return -(
      ((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]
    ) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
}

export const HadlockStandard = {
  name: 'Hadlock',
  reference: 'Hadlock et al., Radiology 1991;181:129-133',

  /**
   * Calculate percentile using log-normal distribution approximation.
   */
  getPercentile(gaWeeks: number, gaDays: number, efwGrams: number): number {
    const [p10, p50, p90] = interpolateGa(gaWeeks, gaDays);

    // Use log-normal distribution parameters
    const logEfw = Math.log(efwGrams);
    const logP10 = Math.log(p10);
    const logP50 = Math.log(p50);
    const logP90 = Math.log(p90);

    // Estimate SD from interquartile range
    // z-score for p10 is -1.282, for p90 is 1.282
    const sd = (logP90 - logP10) / (2 * 1.282);

    // Calculate z-score
    const z = sd > 0 ? (logEfw - logP50) / sd : 0;

    // Convert z-score to percentile using normal CDF approximation
    const percentile = normalCdf(z) * 100;

    return Math.round(Math.max(0.1, Math.min(99.9, percentile)) * 10) / 10;
  },

  /**
   * Calculate Z-score.
   */
  getZScore(gaWeeks: number, gaDays: number, efwGrams: number): number {
    const [p10, p50, p90] = interpolateGa(gaWeeks, gaDays);

    const logEfw = Math.log(efwGrams);
    const logP10 = Math.log(p10);
    const logP50 = Math.log(p50);
    const logP90 = Math.log(p90);

    const sd = (logP90 - logP10) / (2 * 1.282);

    const z = sd > 0 ? (logEfw - logP50) / sd : 0;

    return Math.round(z * 100) / 100;
  },

  /**
   * Get expected weight for given percentile.
   */
  getExpectedWeight(gaWeeks: number, gaDays: number, percentile: number = 50): number {
    const [p10, p50, p90] = interpolateGa(gaWeeks, gaDays);

    if (percentile === 50) {
      return Math.round(p50 * 10) / 10;
    }

    // Use log-normal distribution to find weight at given percentile
    const logP10 = Math.log(p10);
    const logP50 = Math.log(p50);
    const logP90 = Math.log(p90);

    const sd = (logP90 - logP10) / (2 * 1.282);

    // Convert percentile to z-score
    const z = inverseNormalCdf(percentile / 100);

    const logWeight = logP50 + z * sd;

    return Math.round(Math.exp(logWeight) * 10) / 10;
  },

  /**
   * Classify growth based on percentile.
   */
  classifyGrowth(percentile: number): string {
    if (percentile < 3) {
      return 'PIG severo (<p3)';
    } else if (percentile < 10) {
      return 'PIG (p3-p10)';
    } else if (percentile <= 90) {
      return 'AIG (p10-p90)';
    } else if (percentile <= 97) {
      return 'GIG (p90-p97)';
    } else {
      return 'GIG severo (>p97)';
    }
  },

  /**
   * Get reference values for a given GA.
   */
  getReferenceValues(gaWeeks: number, gaDays: number): { p10: number; p50: number; p90: number } {
    const [p10, p50, p90] = interpolateGa(gaWeeks, gaDays);
    return { p10, p50, p90 };
  },
};
