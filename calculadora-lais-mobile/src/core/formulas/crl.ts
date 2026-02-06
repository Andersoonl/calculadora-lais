/**
 * CRL (Crown-Rump Length) dating formulas.
 *
 * Converted from Python backend/app/core/formulas/crl.py
 */

/**
 * Estimate gestational age from Crown-Rump Length.
 *
 * This is a placeholder using a simplified formula based on Robinson & Fleming.
 * For accurate implementation, use validated lookup tables.
 *
 * Robinson HP, Fleming JE. A critical evaluation of sonar crown-rump
 * length measurements. Br J Obstet Gynaecol. 1975;82(9):702-710.
 *
 * Simplified formula: GA (days) = 42 + (CRL * 0.9)
 * Valid range: CRL 10-84mm (approximately 6-14 weeks)
 *
 * @param crlMm - Crown-rump length in millimeters
 * @returns Gestational age in days
 * @throws Error if CRL is outside valid range
 */
export function estimateGaFromCrl(crlMm: number): number {
  if (crlMm < 10 || crlMm > 84) {
    throw new Error('CCN deve estar entre 10 e 84 mm para datação');
  }

  // Simplified approximation
  // A more accurate implementation would use polynomial regression
  // or lookup tables from published standards
  const gaDays = Math.floor(42 + crlMm * 0.9);

  return gaDays;
}

/**
 * Estimate gestational age from CRL using Hadlock formula.
 *
 * Hadlock FP, Shah YP, Kanon DJ, Lindsey JV.
 * Fetal crown-rump length: reevaluation of relation to menstrual age.
 * Radiology. 1992;182(2):501-505.
 *
 * Formula: GA = 8.052 * sqrt(CRL) + 23.73
 *
 * @param crlCm - Crown-rump length in centimeters
 * @returns Gestational age in days
 * @throws Error if CRL is not positive
 */
export function estimateGaFromCrlHadlock(crlCm: number): number {
  if (crlCm <= 0) {
    throw new Error('CCN deve ser positivo');
  }

  const gaDays = 8.052 * Math.sqrt(crlCm) + 23.73;

  return gaDays;
}
