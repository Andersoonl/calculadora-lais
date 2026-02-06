/**
 * Fetal growth calculation engine.
 *
 * Converted from Python backend/app/core/growth_engine.py
 */

import {
  GestationalAge,
  BiometryMeasurements,
  GrowthInput,
  GrowthOutput,
  PercentileResult,
  FetalSex,
  BiometryPercentile,
  measurementToCm,
  measurementToMm,
} from '../../lib/types';
import { calculateEfwHadlockIV } from '../formulas/hadlock';
import { HadlockStandard } from '../standards/hadlock-standard';

/**
 * Biometry reference tables (Hadlock) - {GA_weeks: [p5, p50, p95]} in mm
 * Source: Hadlock FP et al., Radiology 1982, 1984
 */
const BPD_REFERENCE: Record<number, [number, number, number]> = {
  14: [25, 28, 31], 15: [29, 32, 36], 16: [33, 37, 41], 17: [36, 41, 45],
  18: [40, 44, 49], 19: [43, 48, 53], 20: [46, 52, 57], 21: [50, 55, 61],
  22: [53, 59, 65], 23: [56, 62, 68], 24: [59, 65, 72], 25: [62, 69, 75],
  26: [65, 72, 79], 27: [68, 75, 82], 28: [70, 78, 85], 29: [73, 80, 88],
  30: [75, 83, 91], 31: [77, 86, 94], 32: [79, 88, 96], 33: [81, 90, 99],
  34: [83, 92, 101], 35: [85, 94, 103], 36: [86, 96, 105], 37: [88, 97, 107],
  38: [89, 99, 109], 39: [90, 100, 110], 40: [91, 101, 111],
};

const HC_REFERENCE: Record<number, [number, number, number]> = {
  14: [89, 101, 113], 15: [103, 115, 128], 16: [117, 130, 143], 17: [130, 144, 158],
  18: [144, 159, 174], 19: [157, 173, 189], 20: [170, 187, 204], 21: [183, 201, 219],
  22: [196, 215, 234], 23: [208, 228, 248], 24: [220, 241, 262], 25: [232, 254, 276],
  26: [243, 266, 289], 27: [254, 278, 302], 28: [265, 290, 315], 29: [275, 301, 327],
  30: [285, 312, 339], 31: [295, 322, 350], 32: [304, 333, 361], 33: [313, 342, 371],
  34: [321, 351, 381], 35: [329, 360, 390], 36: [336, 368, 399], 37: [343, 375, 407],
  38: [349, 382, 414], 39: [355, 388, 421], 40: [360, 394, 427],
};

const AC_REFERENCE: Record<number, [number, number, number]> = {
  14: [73, 84, 95], 15: [85, 97, 109], 16: [97, 110, 124], 17: [109, 124, 139],
  18: [121, 137, 154], 19: [133, 151, 169], 20: [145, 165, 184], 21: [157, 178, 199],
  22: [169, 192, 214], 23: [181, 205, 229], 24: [193, 218, 244], 25: [205, 232, 258],
  26: [217, 245, 273], 27: [228, 258, 287], 28: [240, 271, 301], 29: [251, 283, 315],
  30: [262, 295, 329], 31: [273, 308, 342], 32: [283, 319, 355], 33: [293, 331, 368],
  34: [303, 342, 380], 35: [312, 352, 392], 36: [321, 362, 403], 37: [329, 371, 413],
  38: [337, 380, 423], 39: [344, 388, 432], 40: [350, 395, 440],
};

const FL_REFERENCE: Record<number, [number, number, number]> = {
  14: [12, 15, 17], 15: [15, 18, 21], 16: [18, 21, 25], 17: [21, 25, 28],
  18: [24, 28, 32], 19: [27, 31, 35], 20: [30, 34, 39], 21: [33, 38, 42],
  22: [36, 41, 46], 23: [39, 44, 49], 24: [42, 47, 52], 25: [44, 50, 56],
  26: [47, 53, 59], 27: [50, 56, 62], 28: [52, 59, 65], 29: [55, 61, 68],
  30: [57, 64, 70], 31: [59, 66, 73], 32: [61, 68, 75], 33: [63, 70, 77],
  34: [65, 72, 80], 35: [67, 74, 82], 36: [68, 76, 84], 37: [70, 78, 86],
  38: [71, 79, 87], 39: [72, 80, 89], 40: [73, 81, 90],
};

/**
 * Get display name for fetal sex.
 */
export function getFetalSexDisplay(sex: FetalSex | undefined): string {
  if (sex === 'male') return 'Masculino';
  if (sex === 'female') return 'Feminino';
  return 'Indeterminado';
}

/**
 * Approximate normal CDF.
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
  const y = 1.0 - (((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t * Math.exp((-absZ * absZ) / 2));
  return 0.5 * (1.0 + sign * y);
}

/**
 * Calculate percentile for a biometric measurement.
 */
function calculateBiometryPercentile(
  value: number,
  gaWeeks: number,
  reference: Record<number, [number, number, number]>
): { percentile: number; z_score: number; p50: number } {
  const weeks = Math.max(14, Math.min(40, gaWeeks));
  const [p5, p50, p95] = reference[weeks] || reference[40];

  // Estimate SD from p5 and p95 (z = -1.645 for p5, z = 1.645 for p95)
  const sd = (p95 - p5) / (2 * 1.645);
  const z = sd > 0 ? (value - p50) / sd : 0;
  const percentile = normalCdf(z) * 100;

  return {
    percentile: Math.round(Math.max(0.1, Math.min(99.9, percentile)) * 10) / 10,
    z_score: Math.round(z * 100) / 100,
    p50,
  };
}

/**
 * Calculate HC/AC ratio and interpret it.
 */
function calculateHcAcRatio(hcMm: number, acMm: number, gaWeeks: number): GrowthOutput['hc_ac_ratio'] {
  const ratio = Math.round((hcMm / acMm) * 100) / 100;

  // Normal HC/AC ratio decreases with GA
  // At 20 weeks ~1.2, at 36 weeks ~1.0
  // Reference: Campbell & Thoms, BJOG 1977
  let normalRatio: number;
  if (gaWeeks < 20) {
    normalRatio = 1.20;
  } else if (gaWeeks < 32) {
    normalRatio = 1.20 - (gaWeeks - 20) * 0.015;
  } else {
    normalRatio = 1.02;
  }

  const deviation = ratio - normalRatio;

  let status: 'symmetric' | 'asymmetric_head_sparing' | 'asymmetric_ac_sparing';
  let interpretation: string;

  if (Math.abs(deviation) <= 0.1) {
    status = 'symmetric';
    interpretation = 'Proporção simétrica (normal)';
  } else if (deviation > 0.1) {
    status = 'asymmetric_head_sparing';
    interpretation = 'Assimétrico - predomínio cefálico (sugere restrição tardia)';
  } else {
    status = 'asymmetric_ac_sparing';
    interpretation = 'Assimétrico - predomínio abdominal';
  }

  return { value: ratio, interpretation, status };
}

/**
 * Calculate estimated fetal weight and percentiles.
 *
 * Uses Hadlock IV formula for EFW calculation.
 */
export function calculateGrowth(input: GrowthInput): GrowthOutput {
  const { biometry, gestational_age, fetal_sex } = input;

  // Validate required measurements
  if (!biometry.bpd || !biometry.hc || !biometry.ac || !biometry.fl) {
    throw new Error('Todas as medidas (BPD, HC, AC, FL) são obrigatórias para Hadlock IV');
  }

  // Extract measurements in mm and cm
  const bpdMm = measurementToMm(biometry.bpd);
  const hcMm = measurementToMm(biometry.hc);
  const acMm = measurementToMm(biometry.ac);
  const flMm = measurementToMm(biometry.fl);

  const bpdCm = measurementToCm(biometry.bpd);
  const hcCm = measurementToCm(biometry.hc);
  const acCm = measurementToCm(biometry.ac);
  const flCm = measurementToCm(biometry.fl);

  // Calculate EFW using Hadlock IV
  const efwGrams = calculateEfwHadlockIV(bpdCm, hcCm, acCm, flCm);

  const ga = gestational_age;

  // Calculate percentiles using Hadlock standard
  const percentile = HadlockStandard.getPercentile(ga.weeks, ga.days, efwGrams);
  const zScore = HadlockStandard.getZScore(ga.weeks, ga.days, efwGrams);
  const classification = HadlockStandard.classifyGrowth(percentile);

  const percentiles: PercentileResult[] = [
    {
      standard: HadlockStandard.name,
      percentile,
      z_score: zScore,
      classification,
    },
  ];

  // Calculate individual biometry percentiles
  const bpdPerc = calculateBiometryPercentile(bpdMm, ga.weeks, BPD_REFERENCE);
  const hcPerc = calculateBiometryPercentile(hcMm, ga.weeks, HC_REFERENCE);
  const acPerc = calculateBiometryPercentile(acMm, ga.weeks, AC_REFERENCE);
  const flPerc = calculateBiometryPercentile(flMm, ga.weeks, FL_REFERENCE);

  const biometryPercentiles: BiometryPercentile[] = [
    {
      measurement: 'BPD',
      value: bpdMm,
      unit: 'mm',
      percentile: bpdPerc.percentile,
      z_score: bpdPerc.z_score,
      status: bpdPerc.percentile < 10 ? 'low' : bpdPerc.percentile > 90 ? 'high' : 'normal',
      reference_p50: bpdPerc.p50,
    },
    {
      measurement: 'HC',
      value: hcMm,
      unit: 'mm',
      percentile: hcPerc.percentile,
      z_score: hcPerc.z_score,
      status: hcPerc.percentile < 10 ? 'low' : hcPerc.percentile > 90 ? 'high' : 'normal',
      reference_p50: hcPerc.p50,
    },
    {
      measurement: 'AC',
      value: acMm,
      unit: 'mm',
      percentile: acPerc.percentile,
      z_score: acPerc.z_score,
      status: acPerc.percentile < 10 ? 'low' : acPerc.percentile > 90 ? 'high' : 'normal',
      reference_p50: acPerc.p50,
    },
    {
      measurement: 'FL',
      value: flMm,
      unit: 'mm',
      percentile: flPerc.percentile,
      z_score: flPerc.z_score,
      status: flPerc.percentile < 10 ? 'low' : flPerc.percentile > 90 ? 'high' : 'normal',
      reference_p50: flPerc.p50,
    },
  ];

  // Calculate HC/AC ratio
  const hcAcRatio = calculateHcAcRatio(hcMm, acMm, ga.weeks);

  // Calculate EFW margin (±15% is typical for ultrasound EFW)
  const marginPercent = 15;
  const efwRange = {
    min: Math.round(efwGrams * (1 - marginPercent / 100)),
    max: Math.round(efwGrams * (1 + marginPercent / 100)),
    margin_percent: marginPercent,
  };

  // Get reference weight at p50
  const referenceWeightP50 = HadlockStandard.getExpectedWeight(ga.weeks, ga.days, 50);

  return {
    efw_grams: efwGrams,
    efw_kg: Math.round((efwGrams / 1000) * 1000) / 1000,
    efw_range: efwRange,
    gestational_age: ga,
    formula: 'Hadlock IV',
    fetal_sex: getFetalSexDisplay(fetal_sex),
    percentiles,
    biometry_percentiles: biometryPercentiles,
    hc_ac_ratio: hcAcRatio,
    reference_weight_p50: referenceWeightP50,
  };
}

/**
 * Calculate EFW from biometry measurements.
 */
export function calculateEfw(biometry: BiometryMeasurements): number {
  if (!biometry.bpd || !biometry.hc || !biometry.ac || !biometry.fl) {
    throw new Error('Todas as medidas (BPD, HC, AC, FL) são obrigatórias para Hadlock IV');
  }

  return calculateEfwHadlockIV(
    measurementToCm(biometry.bpd),
    measurementToCm(biometry.hc),
    measurementToCm(biometry.ac),
    measurementToCm(biometry.fl)
  );
}

/**
 * Get growth percentile for given GA and EFW.
 */
export function getPercentile(ga: GestationalAge, efwGrams: number): number {
  return HadlockStandard.getPercentile(ga.weeks, ga.days, efwGrams);
}

/**
 * Get Z-score for given GA and EFW.
 */
export function getZScore(ga: GestationalAge, efwGrams: number): number {
  return HadlockStandard.getZScore(ga.weeks, ga.days, efwGrams);
}

/**
 * Classify growth based on percentile.
 */
export function classifyGrowth(percentile: number): string {
  return HadlockStandard.classifyGrowth(percentile);
}

/**
 * Get expected weight for given GA and percentile.
 */
export function getExpectedWeight(ga: GestationalAge, percentile: number = 50): number {
  return HadlockStandard.getExpectedWeight(ga.weeks, ga.days, percentile);
}

/**
 * Check if growth is concerning (PIG).
 */
export function isGrowthConcerning(percentile: number): boolean {
  return percentile < 10;
}

/**
 * Check if growth is severely restricted.
 */
export function isGrowthSeverelyRestricted(percentile: number): boolean {
  return percentile < 3;
}
