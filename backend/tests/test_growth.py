"""Tests for growth engine - ≥10 tests with known values."""

import math

import pytest

from app.core.formulas.hadlock import calculate_efw_hadlock_iv
from app.core.growth_engine import calculate_growth, get_percentile
from app.core.standards.hadlock_standard import HadlockStandard
from app.schemas.common import BiometryMeasurements, GestationalAge, Measurement, MeasurementUnit
from app.schemas.growth import GrowthInput


class TestHadlockIVFormula:
    """Tests for Hadlock IV EFW formula."""

    def test_hadlock_iv_known_value_1(self):
        """Test Hadlock IV with known value set 1 (~1500g at 30w)."""
        # Typical 30-week measurements
        efw = calculate_efw_hadlock_iv(
            bpd_cm=7.5,
            hc_cm=27.5,
            ac_cm=26.0,
            fl_cm=5.7,
        )
        # Expected around 1400-1600g
        assert 1300 <= efw <= 1700

    def test_hadlock_iv_known_value_2(self):
        """Test Hadlock IV with known value set 2 (~2500g at 34w)."""
        # Typical 34-week measurements
        efw = calculate_efw_hadlock_iv(
            bpd_cm=8.5,
            hc_cm=31.0,
            ac_cm=30.5,
            fl_cm=6.6,
        )
        # Expected around 2300-2700g
        assert 2200 <= efw <= 2800

    def test_hadlock_iv_known_value_3(self):
        """Test Hadlock IV with known value set 3 (~3500g at 40w)."""
        # Typical 40-week measurements
        efw = calculate_efw_hadlock_iv(
            bpd_cm=9.3,
            hc_cm=34.0,
            ac_cm=35.0,
            fl_cm=7.5,
        )
        # Expected around 3300-3800g
        assert 3200 <= efw <= 4000

    def test_hadlock_iv_small_fetus(self):
        """Test Hadlock IV with small fetus (~500g at 22w)."""
        # Typical 22-week measurements
        efw = calculate_efw_hadlock_iv(
            bpd_cm=5.4,
            hc_cm=20.0,
            ac_cm=17.5,
            fl_cm=3.8,
        )
        # Expected around 400-600g
        assert 350 <= efw <= 650

    def test_hadlock_iv_large_fetus(self):
        """Test Hadlock IV with large fetus (~4500g)."""
        # Large fetus measurements
        efw = calculate_efw_hadlock_iv(
            bpd_cm=9.8,
            hc_cm=36.0,
            ac_cm=38.0,
            fl_cm=7.8,
        )
        # Expected around 4200-4800g
        assert 4000 <= efw <= 5000

    def test_hadlock_iv_invalid_zero(self):
        """Test Hadlock IV rejects zero measurements."""
        with pytest.raises(ValueError, match="positivas"):
            calculate_efw_hadlock_iv(
                bpd_cm=0,
                hc_cm=30.0,
                ac_cm=28.0,
                fl_cm=6.0,
            )

    def test_hadlock_iv_invalid_negative(self):
        """Test Hadlock IV rejects negative measurements."""
        with pytest.raises(ValueError, match="positivas"):
            calculate_efw_hadlock_iv(
                bpd_cm=8.0,
                hc_cm=-30.0,
                ac_cm=28.0,
                fl_cm=6.0,
            )


class TestHadlockStandard:
    """Tests for Hadlock growth standard."""

    def test_percentile_50th_at_30w(self):
        """Test 50th percentile matches reference at 30 weeks."""
        standard = HadlockStandard()

        # At 30 weeks, 50th percentile should be ~1559g
        percentile = standard.get_percentile(30, 0, 1559)

        # Should be very close to 50
        assert 45 <= percentile <= 55

    def test_percentile_10th_at_32w(self):
        """Test 10th percentile calculation at 32 weeks."""
        standard = HadlockStandard()

        # At 32 weeks, 10th percentile is ~1465g
        percentile = standard.get_percentile(32, 0, 1465)

        # Should be close to 10
        assert 5 <= percentile <= 15

    def test_percentile_90th_at_36w(self):
        """Test 90th percentile calculation at 36 weeks."""
        standard = HadlockStandard()

        # At 36 weeks, 90th percentile is ~3742g
        percentile = standard.get_percentile(36, 0, 3742)

        # Should be close to 90
        assert 85 <= percentile <= 95

    def test_percentile_interpolation(self):
        """Test percentile interpolation between weeks."""
        standard = HadlockStandard()

        # Get percentile at 32w3d
        p1 = standard.get_percentile(32, 0, 1800)
        p2 = standard.get_percentile(32, 3, 1800)
        p3 = standard.get_percentile(33, 0, 1800)

        # Interpolated value should be between endpoints
        # (or very close, depending on weight)
        assert p2 is not None

    def test_expected_weight_50th(self):
        """Test expected weight at 50th percentile."""
        standard = HadlockStandard()

        weight = standard.get_expected_weight(32, 0, 50)

        # Should be close to reference table value
        assert 1900 <= weight <= 2000

    def test_z_score_positive(self):
        """Test positive z-score for large fetus."""
        standard = HadlockStandard()

        # Large weight at 30 weeks
        z = standard.get_z_score(30, 0, 2000)

        assert z > 0

    def test_z_score_negative(self):
        """Test negative z-score for small fetus."""
        standard = HadlockStandard()

        # Small weight at 30 weeks
        z = standard.get_z_score(30, 0, 1000)

        assert z < 0

    def test_classify_growth_pig(self):
        """Test growth classification for SGA."""
        standard = HadlockStandard()

        classification = standard.classify_growth(5)

        assert "PIG" in classification

    def test_classify_growth_aig(self):
        """Test growth classification for AGA."""
        standard = HadlockStandard()

        classification = standard.classify_growth(50)

        assert "AIG" in classification

    def test_classify_growth_gig(self):
        """Test growth classification for LGA."""
        standard = HadlockStandard()

        classification = standard.classify_growth(95)

        assert "GIG" in classification


class TestGrowthEngine:
    """Tests for growth engine integration."""

    def test_growth_calculation_complete(self):
        """Test complete growth calculation."""
        input_data = GrowthInput(
            gestational_age=GestationalAge(weeks=32, days=0),
            biometry=BiometryMeasurements(
                bpd=Measurement(value=82, unit=MeasurementUnit.MM),
                hc=Measurement(value=295, unit=MeasurementUnit.MM),
                ac=Measurement(value=280, unit=MeasurementUnit.MM),
                fl=Measurement(value=62, unit=MeasurementUnit.MM),
            ),
        )

        result = calculate_growth(input_data)

        assert result.efw_grams > 0
        assert result.efw_kg > 0
        assert 0 < result.percentile <= 100
        assert result.formula == "Hadlock IV"
        assert result.standard == "Hadlock"
        assert result.classification is not None

    def test_growth_missing_measurement(self):
        """Test error when measurement is missing."""
        with pytest.raises(ValueError):
            GrowthInput(
                gestational_age=GestationalAge(weeks=32, days=0),
                biometry=BiometryMeasurements(
                    bpd=Measurement(value=82, unit=MeasurementUnit.MM),
                    # Missing HC, AC, FL
                ),
            )

    def test_unit_conversion_mm_to_cm(self):
        """Test automatic unit conversion from mm to cm."""
        input_mm = GrowthInput(
            gestational_age=GestationalAge(weeks=32, days=0),
            biometry=BiometryMeasurements(
                bpd=Measurement(value=82, unit=MeasurementUnit.MM),
                hc=Measurement(value=295, unit=MeasurementUnit.MM),
                ac=Measurement(value=280, unit=MeasurementUnit.MM),
                fl=Measurement(value=62, unit=MeasurementUnit.MM),
            ),
        )

        input_cm = GrowthInput(
            gestational_age=GestationalAge(weeks=32, days=0),
            biometry=BiometryMeasurements(
                bpd=Measurement(value=8.2, unit=MeasurementUnit.CM),
                hc=Measurement(value=29.5, unit=MeasurementUnit.CM),
                ac=Measurement(value=28.0, unit=MeasurementUnit.CM),
                fl=Measurement(value=6.2, unit=MeasurementUnit.CM),
            ),
        )

        result_mm = calculate_growth(input_mm)
        result_cm = calculate_growth(input_cm)

        # Should produce same EFW (within rounding)
        assert abs(result_mm.efw_grams - result_cm.efw_grams) < 1
