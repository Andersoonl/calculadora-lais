"""Tests for dating engine."""

from datetime import date

import pytest

from app.core.dating_engine import (
    calculate_dating,
    calculate_edd_from_lmp,
    calculate_ga_from_lmp,
)
from app.schemas.common import GestationalAge, Measurement, MeasurementUnit
from app.schemas.dating import DatingInput


class TestGestationalAgeCalculation:
    """Tests for gestational age calculation."""

    def test_ga_from_lmp_basic(self):
        """Test basic GA calculation from LMP."""
        lmp = date(2024, 1, 1)
        exam_date = date(2024, 4, 1)  # 91 days later

        ga = calculate_ga_from_lmp(lmp, exam_date)

        assert ga.weeks == 13
        assert ga.days == 0
        assert ga.total_days == 91

    def test_ga_from_lmp_with_days(self):
        """Test GA calculation with extra days."""
        lmp = date(2024, 1, 1)
        exam_date = date(2024, 4, 4)  # 94 days later

        ga = calculate_ga_from_lmp(lmp, exam_date)

        assert ga.weeks == 13
        assert ga.days == 3

    def test_ga_from_lmp_invalid_order(self):
        """Test error when LMP is after exam date."""
        lmp = date(2024, 4, 1)
        exam_date = date(2024, 1, 1)

        with pytest.raises(ValueError, match="anterior"):
            calculate_ga_from_lmp(lmp, exam_date)


class TestEDDCalculation:
    """Tests for EDD calculation."""

    def test_edd_from_lmp(self):
        """Test EDD calculation using Naegele's rule."""
        lmp = date(2024, 1, 1)

        edd = calculate_edd_from_lmp(lmp)

        # 280 days from Jan 1 = Oct 7
        assert edd == date(2024, 10, 7)


class TestDatingEngine:
    """Tests for dating engine."""

    def test_dating_by_lmp(self):
        """Test complete dating calculation by LMP."""
        input_data = DatingInput(
            exam_date=date(2024, 6, 1),
            lmp=date(2024, 1, 1),
        )

        result = calculate_dating(input_data)

        assert result.method == "DUM"
        assert result.gestational_age.weeks == 21
        assert result.gestational_age.days == 5
        assert result.edd == date(2024, 10, 7)

    def test_dating_by_crl(self):
        """Test dating calculation by CRL."""
        input_data = DatingInput(
            exam_date=date(2024, 6, 1),
            crl=Measurement(value=50, unit=MeasurementUnit.MM),
        )

        result = calculate_dating(input_data)

        assert result.method == "CCN"
        assert result.gestational_age.weeks > 0

    def test_dating_requires_method(self):
        """Test that at least one dating method is required."""
        with pytest.raises(ValueError, match="DUM ou CCN"):
            DatingInput(exam_date=date(2024, 6, 1))


class TestGestationalAgeModel:
    """Tests for GestationalAge model."""

    def test_from_days(self):
        """Test creating GA from total days."""
        ga = GestationalAge.from_days(200)

        assert ga.weeks == 28
        assert ga.days == 4

    def test_total_days(self):
        """Test total days calculation."""
        ga = GestationalAge(weeks=30, days=3)

        assert ga.total_days == 213

    def test_str_format(self):
        """Test string representation."""
        ga = GestationalAge(weeks=32, days=5)

        assert str(ga) == "32s 5d"
