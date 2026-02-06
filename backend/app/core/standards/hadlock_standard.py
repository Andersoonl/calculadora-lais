"""Hadlock growth standard implementation."""

import math
from typing import Dict, Tuple

from app.core.standards.base import GrowthStandard


class HadlockStandard(GrowthStandard):
    """
    Hadlock fetal growth standard.

    Based on:
    Hadlock FP, Harrist RB, Martinez-Poyer J.
    In utero analysis of fetal growth: a sonographic weight standard.
    Radiology. 1991;181(1):129-133.

    The table provides 10th, 50th, and 90th percentiles by gestational week.
    Linear interpolation is used for intermediate values.
    """

    # Hadlock 1991 reference table: {GA_weeks: (p10, p50, p90)} in grams
    # Data from 10-40 weeks
    REFERENCE_TABLE: Dict[int, Tuple[float, float, float]] = {
        10: (26, 35, 47),
        11: (34, 45, 60),
        12: (43, 58, 77),
        13: (55, 73, 97),
        14: (70, 93, 124),
        15: (88, 117, 156),
        16: (110, 146, 194),
        17: (136, 181, 241),
        18: (167, 223, 296),
        19: (205, 273, 362),
        20: (248, 331, 440),
        21: (299, 399, 530),
        22: (359, 478, 636),
        23: (426, 568, 756),
        24: (503, 670, 891),
        25: (589, 785, 1045),
        26: (685, 913, 1215),
        27: (791, 1055, 1403),
        28: (908, 1210, 1609),
        29: (1034, 1379, 1834),
        30: (1169, 1559, 2074),
        31: (1313, 1751, 2329),
        32: (1465, 1953, 2599),
        33: (1622, 2162, 2876),
        34: (1783, 2377, 3162),
        35: (1946, 2595, 3452),
        36: (2110, 2813, 3742),
        37: (2271, 3028, 4027),
        38: (2427, 3236, 4305),
        39: (2576, 3435, 4570),
        40: (2714, 3619, 4815),
        41: (2839, 3785, 5035),
        42: (2949, 3932, 5230),
    }

    @property
    def name(self) -> str:
        return "Hadlock"

    @property
    def reference(self) -> str:
        return "Hadlock et al., Radiology 1991;181:129-133"

    def _interpolate_ga(
        self, ga_weeks: int, ga_days: int
    ) -> Tuple[float, float, float]:
        """Interpolate percentiles for fractional GA."""
        # Clamp to valid range
        if ga_weeks < 10:
            ga_weeks = 10
            ga_days = 0
        elif ga_weeks > 42:
            ga_weeks = 42
            ga_days = 0

        # Get base values
        p10_base, p50_base, p90_base = self.REFERENCE_TABLE[ga_weeks]

        # If no days or at end of range, return base values
        if ga_days == 0 or ga_weeks >= 42:
            return (p10_base, p50_base, p90_base)

        # Interpolate with next week
        next_week = ga_weeks + 1
        if next_week > 42:
            next_week = 42
        p10_next, p50_next, p90_next = self.REFERENCE_TABLE[next_week]

        # Linear interpolation factor
        factor = ga_days / 7.0

        p10 = p10_base + factor * (p10_next - p10_base)
        p50 = p50_base + factor * (p50_next - p50_base)
        p90 = p90_base + factor * (p90_next - p90_base)

        return (p10, p50, p90)

    def get_percentile(self, ga_weeks: int, ga_days: int, efw_grams: float) -> float:
        """Calculate percentile using log-normal distribution approximation."""
        p10, p50, p90 = self._interpolate_ga(ga_weeks, ga_days)

        # Use log-normal distribution parameters
        # Mean is log(p50), SD derived from p10 and p90
        log_efw = math.log(efw_grams)
        log_p10 = math.log(p10)
        log_p50 = math.log(p50)
        log_p90 = math.log(p90)

        # Estimate SD from interquartile range
        # z-score for p10 is -1.282, for p90 is 1.282
        sd = (log_p90 - log_p10) / (2 * 1.282)

        # Calculate z-score
        z = (log_efw - log_p50) / sd if sd > 0 else 0

        # Convert z-score to percentile using normal CDF approximation
        percentile = self._normal_cdf(z) * 100

        return round(max(0.1, min(99.9, percentile)), 1)

    def get_z_score(self, ga_weeks: int, ga_days: int, efw_grams: float) -> float:
        """Calculate Z-score."""
        p10, p50, p90 = self._interpolate_ga(ga_weeks, ga_days)

        log_efw = math.log(efw_grams)
        log_p10 = math.log(p10)
        log_p50 = math.log(p50)
        log_p90 = math.log(p90)

        sd = (log_p90 - log_p10) / (2 * 1.282)

        z = (log_efw - log_p50) / sd if sd > 0 else 0

        return round(z, 2)

    def get_expected_weight(
        self, ga_weeks: int, ga_days: int, percentile: float = 50
    ) -> float:
        """Get expected weight for given percentile."""
        p10, p50, p90 = self._interpolate_ga(ga_weeks, ga_days)

        if percentile == 50:
            return round(p50, 1)

        # Use log-normal distribution to find weight at given percentile
        log_p10 = math.log(p10)
        log_p50 = math.log(p50)
        log_p90 = math.log(p90)

        sd = (log_p90 - log_p10) / (2 * 1.282)

        # Convert percentile to z-score
        z = self._inverse_normal_cdf(percentile / 100)

        log_weight = log_p50 + z * sd

        return round(math.exp(log_weight), 1)

    @staticmethod
    def _normal_cdf(z: float) -> float:
        """
        Approximate normal CDF using Abramowitz and Stegun formula.
        """
        # Constants for approximation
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

    @staticmethod
    def _inverse_normal_cdf(p: float) -> float:
        """
        Approximate inverse normal CDF (probit function).
        Rational approximation for 0 < p < 1.
        """
        if p <= 0:
            return -4.0
        if p >= 1:
            return 4.0

        # Coefficients
        a = [
            -3.969683028665376e1,
            2.209460984245205e2,
            -2.759285104469687e2,
            1.383577518672690e2,
            -3.066479806614716e1,
            2.506628277459239e0,
        ]
        b = [
            -5.447609879822406e1,
            1.615858368580409e2,
            -1.556989798598866e2,
            6.680131188771972e1,
            -1.328068155288572e1,
        ]
        c = [
            -7.784894002430293e-3,
            -3.223964580411365e-1,
            -2.400758277161838e0,
            -2.549732539343734e0,
            4.374664141464968e0,
            2.938163982698783e0,
        ]
        d = [
            7.784695709041462e-3,
            3.224671290700398e-1,
            2.445134137142996e0,
            3.754408661907416e0,
        ]

        p_low = 0.02425
        p_high = 1 - p_low

        if p < p_low:
            q = math.sqrt(-2 * math.log(p))
            return (
                ((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]
            ) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
        elif p <= p_high:
            q = p - 0.5
            r = q * q
            return (
                ((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]
            ) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1)
        else:
            q = math.sqrt(-2 * math.log(1 - p))
            return -(
                ((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]
            ) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
