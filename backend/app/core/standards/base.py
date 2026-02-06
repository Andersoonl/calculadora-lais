"""Base interface for growth standards."""

from abc import ABC, abstractmethod
from typing import Optional, Tuple


class GrowthStandard(ABC):
    """Abstract base class for fetal growth standards."""

    @property
    @abstractmethod
    def name(self) -> str:
        """Name of the growth standard."""
        pass

    @property
    @abstractmethod
    def reference(self) -> str:
        """Reference/citation for the standard."""
        pass

    @abstractmethod
    def get_percentile(self, ga_weeks: int, ga_days: int, efw_grams: float) -> float:
        """
        Calculate percentile for given GA and EFW.

        Args:
            ga_weeks: Gestational age in complete weeks
            ga_days: Additional days (0-6)
            efw_grams: Estimated fetal weight in grams

        Returns:
            Percentile (0-100)
        """
        pass

    @abstractmethod
    def get_z_score(self, ga_weeks: int, ga_days: int, efw_grams: float) -> float:
        """
        Calculate Z-score for given GA and EFW.

        Args:
            ga_weeks: Gestational age in complete weeks
            ga_days: Additional days (0-6)
            efw_grams: Estimated fetal weight in grams

        Returns:
            Z-score
        """
        pass

    @abstractmethod
    def get_expected_weight(self, ga_weeks: int, ga_days: int, percentile: float = 50) -> float:
        """
        Get expected weight for given GA and percentile.

        Args:
            ga_weeks: Gestational age in complete weeks
            ga_days: Additional days (0-6)
            percentile: Target percentile (default 50th)

        Returns:
            Expected weight in grams
        """
        pass

    def classify_growth(self, percentile: float) -> str:
        """
        Classify growth based on percentile.

        Args:
            percentile: Calculated percentile

        Returns:
            Classification string
        """
        if percentile < 3:
            return "PIG severo (<p3)"
        elif percentile < 10:
            return "PIG (p3-p10)"
        elif percentile <= 90:
            return "AIG (p10-p90)"
        elif percentile <= 97:
            return "GIG (p90-p97)"
        else:
            return "GIG severo (>p97)"
