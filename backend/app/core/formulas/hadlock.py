"""Hadlock formulas for estimated fetal weight."""

import math


def calculate_efw_hadlock_iv(
    bpd_cm: float,
    hc_cm: float,
    ac_cm: float,
    fl_cm: float
) -> float:
    """
    Calculate Estimated Fetal Weight using Hadlock IV formula.

    Hadlock FP, Harrist RB, Sharman RS, Deter RL, Park SK.
    Estimation of fetal weight with the use of head, body, and femur
    measurements—a prospective study.
    Am J Obstet Gynecol. 1985;151(3):333-337.

    Formula:
    log10(EFW) = 1.3596 + 0.0064(HC) + 0.0424(AC) + 0.174(FL)
                 + 0.00061(BPD)(AC) - 0.00386(AC)(FL)

    Args:
        bpd_cm: Biparietal diameter in centimeters
        hc_cm: Head circumference in centimeters
        ac_cm: Abdominal circumference in centimeters
        fl_cm: Femur length in centimeters

    Returns:
        Estimated fetal weight in grams

    Raises:
        ValueError: If any measurement is non-positive
    """
    # Validate inputs
    if any(v <= 0 for v in [bpd_cm, hc_cm, ac_cm, fl_cm]):
        raise ValueError("Todas as medidas devem ser positivas")

    # Hadlock IV formula
    log10_efw = (
        1.3596
        + 0.0064 * hc_cm
        + 0.0424 * ac_cm
        + 0.174 * fl_cm
        + 0.00061 * bpd_cm * ac_cm
        - 0.00386 * ac_cm * fl_cm
    )

    efw_grams = math.pow(10, log10_efw)

    return round(efw_grams, 1)


def calculate_efw_hadlock_iii(
    ac_cm: float,
    fl_cm: float
) -> float:
    """
    Calculate EFW using Hadlock III formula (AC + FL only).

    Formula:
    log10(EFW) = 1.304 + 0.05281(AC) + 0.1938(FL) - 0.004(AC)(FL)

    Args:
        ac_cm: Abdominal circumference in centimeters
        fl_cm: Femur length in centimeters

    Returns:
        Estimated fetal weight in grams
    """
    if any(v <= 0 for v in [ac_cm, fl_cm]):
        raise ValueError("Todas as medidas devem ser positivas")

    log10_efw = (
        1.304
        + 0.05281 * ac_cm
        + 0.1938 * fl_cm
        - 0.004 * ac_cm * fl_cm
    )

    return round(math.pow(10, log10_efw), 1)
