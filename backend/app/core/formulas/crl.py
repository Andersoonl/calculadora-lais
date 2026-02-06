"""CRL (Crown-Rump Length) dating formulas."""


def estimate_ga_from_crl(crl_mm: float) -> int:
    """
    Estimate gestational age from Crown-Rump Length.

    This is a placeholder using a simplified formula based on Robinson & Fleming.
    For accurate implementation, use validated lookup tables.

    Robinson HP, Fleming JE. A critical evaluation of sonar crown-rump
    length measurements. Br J Obstet Gynaecol. 1975;82(9):702-710.

    Simplified formula: GA (days) = 42 + (CRL * 0.9)
    Valid range: CRL 10-84mm (approximately 6-14 weeks)

    Args:
        crl_mm: Crown-rump length in millimeters

    Returns:
        Gestational age in days

    Raises:
        ValueError: If CRL is outside valid range
    """
    if not 10 <= crl_mm <= 84:
        raise ValueError("CCN deve estar entre 10 e 84 mm para datação")

    # Simplified approximation
    # A more accurate implementation would use polynomial regression
    # or lookup tables from published standards
    ga_days = int(42 + (crl_mm * 0.9))

    return ga_days


def estimate_ga_from_crl_hadlock(crl_cm: float) -> float:
    """
    Estimate gestational age from CRL using Hadlock formula.

    Hadlock FP, Shah YP, Kanon DJ, Lindsey JV.
    Fetal crown-rump length: reevaluation of relation to menstrual age.
    Radiology. 1992;182(2):501-505.

    Formula: GA = 8.052 * sqrt(CRL) + 23.73

    Args:
        crl_cm: Crown-rump length in centimeters

    Returns:
        Gestational age in days
    """
    import math

    if crl_cm <= 0:
        raise ValueError("CCN deve ser positivo")

    ga_days = 8.052 * math.sqrt(crl_cm) + 23.73

    return ga_days
