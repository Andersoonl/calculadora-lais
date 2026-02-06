"""Barcelona (Figueras) fetal growth standard implementation with sex-specific curves."""

import math
from typing import Dict, Optional, Tuple

from app.core.standards.base import GrowthStandard


class BarcelonaStandard(GrowthStandard):
    """
    Barcelona fetal growth standard with sex-specific curves.

    Based on:
    Figueras F, Meler E, Iraola A, et al.
    Customized birthweight standards for a Spanish population.
    Eur J Obstet Gynecol Reprod Biol. 2008;136(1):20-24.

    And updated data from:
    Fetal Medicine Barcelona - Hospital Clinic.
    https://medicinafetalbarcelona.org/calc/

    The table provides 3rd, 10th, 50th, 90th, and 97th percentiles by GA and sex.
    Linear interpolation is used for intermediate values.
    """

    # Male reference table: {GA_weeks: (p3, p10, p50, p90, p97)} in grams
    REFERENCE_TABLE_MALE: Dict[int, Tuple[float, float, float, float, float]] = {
        20: (228, 258, 343, 456, 516),
        21: (282, 319, 424, 564, 638),
        22: (344, 389, 517, 688, 778),
        23: (415, 469, 624, 830, 939),
        24: (496, 561, 746, 992, 1122),
        25: (588, 665, 884, 1176, 1330),
        26: (691, 781, 1039, 1382, 1563),
        27: (806, 911, 1212, 1612, 1823),
        28: (932, 1054, 1401, 1864, 2109),
        29: (1069, 1208, 1607, 2138, 2418),
        30: (1216, 1374, 1828, 2432, 2751),
        31: (1371, 1550, 2062, 2743, 3103),
        32: (1534, 1734, 2307, 3069, 3472),
        33: (1701, 1923, 2559, 3404, 3851),
        34: (1869, 2113, 2811, 3740, 4231),
        35: (2035, 2301, 3061, 4072, 4607),
        36: (2197, 2483, 3303, 4394, 4971),
        37: (2350, 2656, 3534, 4701, 5318),
        38: (2490, 2815, 3745, 4982, 5636),
        39: (2614, 2955, 3931, 5229, 5916),
        40: (2718, 3073, 4088, 5439, 6153),
        41: (2800, 3165, 4210, 5602, 6337),
        42: (2857, 3229, 4296, 5715, 6465),
    }

    # Female reference table: {GA_weeks: (p3, p10, p50, p90, p97)} in grams
    REFERENCE_TABLE_FEMALE: Dict[int, Tuple[float, float, float, float, float]] = {
        20: (212, 240, 319, 424, 480),
        21: (262, 296, 394, 524, 593),
        22: (319, 360, 479, 637, 721),
        23: (384, 434, 577, 768, 869),
        24: (458, 518, 689, 916, 1037),
        25: (541, 612, 814, 1083, 1225),
        26: (635, 718, 955, 1270, 1437),
        27: (739, 835, 1111, 1478, 1672),
        28: (854, 965, 1284, 1708, 1932),
        29: (979, 1106, 1472, 1958, 2214),
        30: (1112, 1257, 1672, 2224, 2516),
        31: (1253, 1416, 1884, 2506, 2835),
        32: (1400, 1582, 2105, 2800, 3168),
        33: (1550, 1752, 2331, 3101, 3508),
        34: (1700, 1922, 2557, 3401, 3848),
        35: (1848, 2088, 2779, 3696, 4181),
        36: (1990, 2249, 2993, 3981, 4504),
        37: (2123, 2400, 3193, 4248, 4806),
        38: (2245, 2538, 3376, 4491, 5081),
        39: (2353, 2660, 3539, 4708, 5326),
        40: (2444, 2763, 3676, 4890, 5532),
        41: (2516, 2844, 3783, 5032, 5693),
        42: (2566, 2901, 3859, 5133, 5807),
    }

    # Combined (unknown sex) - average of male and female
    REFERENCE_TABLE: Dict[int, Tuple[float, float, float, float, float]] = {
        20: (220, 249, 331, 440, 498),
        21: (272, 307, 408, 543, 614),
        22: (331, 374, 498, 662, 749),
        23: (399, 451, 599, 798, 902),
        24: (476, 538, 716, 952, 1077),
        25: (563, 637, 847, 1127, 1275),
        26: (661, 747, 994, 1322, 1496),
        27: (770, 870, 1158, 1540, 1742),
        28: (890, 1006, 1338, 1780, 2014),
        29: (1020, 1153, 1534, 2041, 2308),
        30: (1159, 1310, 1743, 2319, 2623),
        31: (1307, 1477, 1965, 2614, 2957),
        32: (1461, 1651, 2197, 2922, 3306),
        33: (1619, 1830, 2435, 3240, 3666),
        34: (1778, 2010, 2674, 3558, 4025),
        35: (1936, 2188, 2911, 3873, 4381),
        36: (2089, 2361, 3142, 4180, 4728),
        37: (2233, 2524, 3358, 4468, 5054),
        38: (2365, 2673, 3556, 4731, 5352),
        39: (2481, 2804, 3731, 4964, 5616),
        40: (2578, 2914, 3878, 5159, 5836),
        41: (2654, 3000, 3992, 5311, 6008),
        42: (2706, 3059, 4070, 5414, 6125),
    }

    def __init__(self, sex: Optional[str] = None):
        """Initialize with optional sex parameter."""
        self._sex = sex

    @property
    def sex(self) -> Optional[str]:
        return self._sex

    @sex.setter
    def sex(self, value: Optional[str]):
        self._sex = value

    def _get_reference_table(self) -> Dict[int, Tuple[float, float, float, float, float]]:
        """Get the appropriate reference table based on sex."""
        if self._sex == "male":
            return self.REFERENCE_TABLE_MALE
        elif self._sex == "female":
            return self.REFERENCE_TABLE_FEMALE
        else:
            return self.REFERENCE_TABLE

    @property
    def name(self) -> str:
        if self._sex == "male":
            return "Barcelona (Masculino)"
        elif self._sex == "female":
            return "Barcelona (Feminino)"
        return "Barcelona (Figueras)"

    @property
    def reference(self) -> str:
        return "Figueras et al., Eur J Obstet Gynecol Reprod Biol 2008;136:20-24"

    def _interpolate_ga(
        self, ga_weeks: int, ga_days: int
    ) -> Tuple[float, float, float, float, float]:
        """Interpolate percentiles for fractional GA."""
        table = self._get_reference_table()

        # Clamp to valid range
        if ga_weeks < 20:
            ga_weeks = 20
            ga_days = 0
        elif ga_weeks > 42:
            ga_weeks = 42
            ga_days = 0

        # Get base values
        p3_base, p10_base, p50_base, p90_base, p97_base = table[ga_weeks]

        # If no days or at end of range, return base values
        if ga_days == 0 or ga_weeks >= 42:
            return (p3_base, p10_base, p50_base, p90_base, p97_base)

        # Interpolate with next week
        next_week = ga_weeks + 1
        if next_week > 42:
            next_week = 42
        p3_next, p10_next, p50_next, p90_next, p97_next = table[next_week]

        # Linear interpolation factor
        factor = ga_days / 7.0

        p3 = p3_base + factor * (p3_next - p3_base)
        p10 = p10_base + factor * (p10_next - p10_base)
        p50 = p50_base + factor * (p50_next - p50_base)
        p90 = p90_base + factor * (p90_next - p90_base)
        p97 = p97_base + factor * (p97_next - p97_base)

        return (p3, p10, p50, p90, p97)

    def get_percentile(self, ga_weeks: int, ga_days: int, efw_grams: float) -> float:
        """Calculate percentile using log-normal distribution approximation."""
        p3, p10, p50, p90, p97 = self._interpolate_ga(ga_weeks, ga_days)

        # Use log-normal distribution parameters
        log_efw = math.log(efw_grams)
        log_p3 = math.log(p3)
        log_p50 = math.log(p50)
        log_p97 = math.log(p97)

        # Estimate SD from p3 and p97 (z-scores: -1.88 and 1.88)
        sd = (log_p97 - log_p3) / (2 * 1.88)

        # Calculate z-score
        z = (log_efw - log_p50) / sd if sd > 0 else 0

        # Convert z-score to percentile using normal CDF approximation
        percentile = self._normal_cdf(z) * 100

        return round(max(0.1, min(99.9, percentile)), 1)

    def get_z_score(self, ga_weeks: int, ga_days: int, efw_grams: float) -> float:
        """Calculate Z-score."""
        p3, p10, p50, p90, p97 = self._interpolate_ga(ga_weeks, ga_days)

        log_efw = math.log(efw_grams)
        log_p3 = math.log(p3)
        log_p50 = math.log(p50)
        log_p97 = math.log(p97)

        sd = (log_p97 - log_p3) / (2 * 1.88)

        z = (log_efw - log_p50) / sd if sd > 0 else 0

        return round(z, 2)

    def get_expected_weight(
        self, ga_weeks: int, ga_days: int, percentile: float = 50
    ) -> float:
        """Get expected weight for given percentile."""
        p3, p10, p50, p90, p97 = self._interpolate_ga(ga_weeks, ga_days)

        if percentile == 50:
            return round(p50, 1)

        # Use log-normal distribution to find weight at given percentile
        log_p3 = math.log(p3)
        log_p50 = math.log(p50)
        log_p97 = math.log(p97)

        sd = (log_p97 - log_p3) / (2 * 1.88)

        # Convert percentile to z-score
        z = self._inverse_normal_cdf(percentile / 100)

        log_weight = log_p50 + z * sd

        return round(math.exp(log_weight), 1)

    @staticmethod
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

    @staticmethod
    def _inverse_normal_cdf(p: float) -> float:
        """Approximate inverse normal CDF (probit function)."""
        if p <= 0:
            return -4.0
        if p >= 1:
            return 4.0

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
