/**
 * Hadlock formulas for estimated fetal weight.
 *
 * Converted from Python backend/app/core/formulas/hadlock.py
 */

/**
 * Calculate Estimated Fetal Weight using Hadlock IV formula.
 *
 * Hadlock FP, Harrist RB, Sharman RS, Deter RL, Park SK.
 * Estimation of fetal weight with the use of head, body, and femur
 * measurements—a prospective study.
 * Am J Obstet Gynecol. 1985;151(3):333-337.
 *
 * Formula:
 * log10(EFW) = 1.3596 + 0.0064(HC) + 0.0424(AC) + 0.174(FL)
 *              + 0.00061(BPD)(AC) - 0.00386(AC)(FL)
 *
 * @param bpdCm - Biparietal diameter in centimeters
 * @param hcCm - Head circumference in centimeters
 * @param acCm - Abdominal circumference in centimeters
 * @param flCm - Femur length in centimeters
 * @returns Estimated fetal weight in grams
 * @throws Error if any measurement is non-positive
 */
export function calculateEfwHadlockIV(
  bpdCm: number,
  hcCm: number,
  acCm: number,
  flCm: number
): number {
  // Validate inputs
  if ([bpdCm, hcCm, acCm, flCm].some(v => v <= 0)) {
    throw new Error('Todas as medidas devem ser positivas');
  }

  // Hadlock IV formula
  const log10Efw =
    1.3596 +
    0.0064 * hcCm +
    0.0424 * acCm +
    0.174 * flCm +
    0.00061 * bpdCm * acCm -
    0.00386 * acCm * flCm;

  const efwGrams = Math.pow(10, log10Efw);

  return Math.round(efwGrams * 10) / 10;
}

/**
 * Calculate EFW using Hadlock III formula (AC + FL only).
 *
 * Formula:
 * log10(EFW) = 1.304 + 0.05281(AC) + 0.1938(FL) - 0.004(AC)(FL)
 *
 * @param acCm - Abdominal circumference in centimeters
 * @param flCm - Femur length in centimeters
 * @returns Estimated fetal weight in grams
 * @throws Error if any measurement is non-positive
 */
export function calculateEfwHadlockIII(
  acCm: number,
  flCm: number
): number {
  if ([acCm, flCm].some(v => v <= 0)) {
    throw new Error('Todas as medidas devem ser positivas');
  }

  const log10Efw =
    1.304 +
    0.05281 * acCm +
    0.1938 * flCm -
    0.004 * acCm * flCm;

  return Math.round(Math.pow(10, log10Efw) * 10) / 10;
}
