"""Doppler analysis engine."""

import json
import math
from pathlib import Path
from typing import Optional, Tuple

from app.schemas.common import GestationalAge
from app.schemas.doppler import DopplerFlags, DopplerIndices, DopplerInput, DopplerOutput


# Default thresholds (can be loaded from config)
DEFAULT_THRESHOLDS = {
    "ua_pi": {"p95": 1.2},
    "mca_pi": {"p5": 1.1},
    "cpr": {"p5": 1.08},
    "dv_pi": {"p95": 0.95},
}

# Uterine artery PI reference values by gestational age (Gomez et al., UOG 2008)
# Format: {GA_weeks: (p5, p50, p95)}
UTERINE_ARTERY_PI_TABLE = {
    11: (0.98, 1.79, 2.60),
    12: (0.95, 1.68, 2.41),
    13: (0.92, 1.58, 2.24),
    14: (0.89, 1.49, 2.09),
    15: (0.86, 1.41, 1.96),
    16: (0.84, 1.34, 1.84),
    17: (0.81, 1.28, 1.74),
    18: (0.79, 1.22, 1.65),
    19: (0.77, 1.17, 1.57),
    20: (0.75, 1.13, 1.50),
    21: (0.73, 1.09, 1.44),
    22: (0.72, 1.05, 1.38),
    23: (0.70, 1.02, 1.34),
    24: (0.69, 0.99, 1.30),
    25: (0.67, 0.97, 1.26),
    26: (0.66, 0.94, 1.23),
    27: (0.65, 0.92, 1.20),
    28: (0.64, 0.90, 1.17),
    29: (0.63, 0.89, 1.14),
    30: (0.62, 0.87, 1.12),
    31: (0.61, 0.86, 1.10),
    32: (0.60, 0.84, 1.08),
    33: (0.59, 0.83, 1.06),
    34: (0.58, 0.82, 1.05),
    35: (0.58, 0.81, 1.04),
    36: (0.57, 0.80, 1.02),
    37: (0.56, 0.79, 1.01),
    38: (0.56, 0.78, 1.00),
    39: (0.55, 0.77, 0.99),
    40: (0.55, 0.77, 0.98),
    41: (0.54, 0.76, 0.98),
}


def load_thresholds(config_path: Optional[Path] = None) -> dict:
    """Load Doppler thresholds from config file."""
    if config_path is None:
        return DEFAULT_THRESHOLDS

    try:
        with open(config_path) as f:
            data = json.load(f)
            return data.get("thresholds", DEFAULT_THRESHOLDS)
    except (FileNotFoundError, json.JSONDecodeError):
        return DEFAULT_THRESHOLDS


def get_uterine_artery_percentile(ga_weeks: int, ga_days: int, ut_pi: float) -> Tuple[float, bool]:
    """
    Calculate percentile for uterine artery PI and check if elevated.

    Based on Gomez O, et al. Reference ranges for uterine artery mean pulsatility
    index at 11-41 weeks of gestation. Ultrasound Obstet Gynecol. 2008;32:128-132.

    Args:
        ga_weeks: Gestational age in complete weeks
        ga_days: Additional days (0-6)
        ut_pi: Mean uterine artery PI

    Returns:
        Tuple of (percentile, is_elevated_p95)
    """
    # Clamp to valid range
    if ga_weeks < 11:
        ga_weeks = 11
    elif ga_weeks > 41:
        ga_weeks = 41

    p5, p50, p95 = UTERINE_ARTERY_PI_TABLE[ga_weeks]

    # Interpolate with next week if days > 0
    if ga_days > 0 and ga_weeks < 41:
        next_week = ga_weeks + 1
        p5_next, p50_next, p95_next = UTERINE_ARTERY_PI_TABLE[next_week]
        factor = ga_days / 7.0
        p5 = p5 + factor * (p5_next - p5)
        p50 = p50 + factor * (p50_next - p50)
        p95 = p95 + factor * (p95_next - p95)

    # Calculate percentile using log-normal approximation
    log_pi = math.log(ut_pi)
    log_p5 = math.log(p5)
    log_p50 = math.log(p50)
    log_p95 = math.log(p95)

    # Estimate SD from p5 and p95 (z = -1.645 for p5, z = 1.645 for p95)
    sd = (log_p95 - log_p5) / (2 * 1.645)

    # Calculate z-score
    z = (log_pi - log_p50) / sd if sd > 0 else 0

    # Convert z-score to percentile
    percentile = _normal_cdf(z) * 100
    percentile = max(0.1, min(99.9, percentile))

    # Check if elevated (> p95)
    is_elevated = ut_pi > p95

    return round(percentile, 1), is_elevated


def _normal_cdf(z: float) -> float:
    """Approximate normal CDF using Abramowitz and Stegun formula."""
    a1 = 0.254829592
    a2 = -0.284496736
    a3 = 1.421413741
    a4 = -1.453152027
    a5 = 1.061405429
    p = 0.3275911

    sign = 1 if z >= 0 else -1
    z = abs(z)

    t = 1.0 / (1.0 + p * z)
    y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * math.exp(-z * z / 2)

    return 0.5 * (1.0 + sign * y)


def calculate_cpr(mca_pi: float, ua_pi: float) -> float:
    """
    Calculate Cerebroplacental Ratio (CPR).

    CPR = MCA PI / UA PI

    Args:
        mca_pi: Middle cerebral artery pulsatility index
        ua_pi: Umbilical artery pulsatility index

    Returns:
        CPR value

    Raises:
        ValueError: If UA PI is zero
    """
    if ua_pi <= 0:
        raise ValueError("IP da AU deve ser maior que zero")

    return round(mca_pi / ua_pi, 2)


def analyze_doppler(
    input_data: DopplerInput,
    thresholds: Optional[dict] = None,
) -> DopplerOutput:
    """
    Analyze Doppler indices and identify abnormalities.

    Args:
        input_data: Doppler input with indices
        thresholds: Custom thresholds (optional)

    Returns:
        Doppler analysis result
    """
    if thresholds is None:
        thresholds = DEFAULT_THRESHOLDS

    indices = input_data.indices
    ga = input_data.gestational_age

    # Initialize flags
    flags = DopplerFlags()

    # Calculate CPR if both indices available
    cpr: Optional[float] = None
    cpr_percentile: Optional[float] = None

    if indices.mca_pi is not None and indices.ua_pi is not None:
        cpr = calculate_cpr(indices.mca_pi, indices.ua_pi)

        # Check CPR threshold
        cpr_threshold = thresholds.get("cpr", {}).get("p5", 1.08)
        if cpr < cpr_threshold:
            flags.cpr_abnormal = True

    # Check UA PI
    if indices.ua_pi is not None:
        ua_threshold = thresholds.get("ua_pi", {}).get("p95", 1.2)
        if indices.ua_pi > ua_threshold:
            flags.ua_pi_elevated = True

    # Check UA EDV
    if indices.ua_edv_absent:
        flags.ua_edv_absent = True
    if indices.ua_edv_reversed:
        flags.ua_edv_reversed = True

    # Check MCA PI
    if indices.mca_pi is not None:
        mca_threshold = thresholds.get("mca_pi", {}).get("p5", 1.1)
        if indices.mca_pi < mca_threshold:
            flags.mca_pi_low = True

    # Check DV
    if indices.dv_pi is not None:
        dv_threshold = thresholds.get("dv_pi", {}).get("p95", 0.95)
        if indices.dv_pi > dv_threshold:
            flags.dv_pi_elevated = True

    if indices.dv_a_wave_absent or indices.dv_a_wave_reversed:
        flags.dv_a_wave_abnormal = True

    # Check uterine arteries - right
    ut_pi_right: Optional[float] = None
    ut_pi_right_percentile: Optional[float] = None

    if indices.ut_pi_right is not None:
        ut_pi_right = indices.ut_pi_right
        ut_pi_right_percentile, is_elevated = get_uterine_artery_percentile(
            ga.weeks, ga.days, indices.ut_pi_right
        )
        if is_elevated:
            flags.ut_pi_right_elevated = True

    if indices.ut_notch_right:
        flags.ut_notch_right = True

    # Check uterine arteries - left
    ut_pi_left: Optional[float] = None
    ut_pi_left_percentile: Optional[float] = None

    if indices.ut_pi_left is not None:
        ut_pi_left = indices.ut_pi_left
        ut_pi_left_percentile, is_elevated = get_uterine_artery_percentile(
            ga.weeks, ga.days, indices.ut_pi_left
        )
        if is_elevated:
            flags.ut_pi_left_elevated = True

    if indices.ut_notch_left:
        flags.ut_notch_left = True

    # Calculate mean if both arteries are provided
    ut_pi_mean: Optional[float] = None
    ut_pi_mean_percentile: Optional[float] = None

    if ut_pi_right is not None and ut_pi_left is not None:
        ut_pi_mean = round((ut_pi_right + ut_pi_left) / 2, 2)
        ut_pi_mean_percentile, is_elevated = get_uterine_artery_percentile(
            ga.weeks, ga.days, ut_pi_mean
        )
        if is_elevated:
            flags.ut_pi_mean_elevated = True

    # Generate summary
    summary = _generate_summary(
        flags, cpr,
        ut_pi_right, ut_pi_right_percentile,
        ut_pi_left, ut_pi_left_percentile,
        ut_pi_mean, ut_pi_mean_percentile
    )

    return DopplerOutput(
        cpr=cpr,
        cpr_percentile=cpr_percentile,
        ut_pi_right=ut_pi_right,
        ut_pi_right_percentile=ut_pi_right_percentile,
        ut_pi_left=ut_pi_left,
        ut_pi_left_percentile=ut_pi_left_percentile,
        ut_pi_mean=ut_pi_mean,
        ut_pi_mean_percentile=ut_pi_mean_percentile,
        flags=flags,
        gestational_age=ga,
        summary=summary,
    )


def _generate_summary(
    flags: DopplerFlags,
    cpr: Optional[float],
    ut_pi_right: Optional[float] = None,
    ut_pi_right_percentile: Optional[float] = None,
    ut_pi_left: Optional[float] = None,
    ut_pi_left_percentile: Optional[float] = None,
    ut_pi_mean: Optional[float] = None,
    ut_pi_mean_percentile: Optional[float] = None,
) -> str:
    """Generate human-readable summary of Doppler findings."""
    findings = []

    # Uterine arteries first (screening/pre-eclampsia)
    if flags.ut_pi_right_elevated:
        percentile_str = f" (p{ut_pi_right_percentile:.0f})" if ut_pi_right_percentile else ""
        findings.append(f"IP da artéria uterina D elevado{percentile_str}")
    if flags.ut_pi_left_elevated:
        percentile_str = f" (p{ut_pi_left_percentile:.0f})" if ut_pi_left_percentile else ""
        findings.append(f"IP da artéria uterina E elevado{percentile_str}")
    if flags.ut_pi_mean_elevated:
        percentile_str = f" (p{ut_pi_mean_percentile:.0f})" if ut_pi_mean_percentile else ""
        findings.append(f"IP médio das artérias uterinas elevado{percentile_str}")
    if flags.ut_notch_right:
        findings.append("Incisura na artéria uterina D")
    if flags.ut_notch_left:
        findings.append("Incisura na artéria uterina E")

    # Umbilical artery
    if flags.ua_edv_reversed:
        findings.append("Diástole reversa na AU")
    elif flags.ua_edv_absent:
        findings.append("Diástole zero na AU")
    elif flags.ua_pi_elevated:
        findings.append("IP da AU elevado")

    if flags.mca_pi_low:
        findings.append("Redistribuição cerebral (IP ACM baixo)")

    if flags.cpr_abnormal and cpr is not None:
        findings.append(f"CPR anormal ({cpr:.2f})")

    if flags.dv_a_wave_abnormal:
        findings.append("Onda-A do DV anormal")
    elif flags.dv_pi_elevated:
        findings.append("IP do DV elevado")

    if not findings:
        return "Doppler sem alterações significativas"

    return "Alterações: " + "; ".join(findings)
