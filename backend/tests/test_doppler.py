"""Tests for Doppler engine."""

import pytest

from app.core.doppler_engine import analyze_doppler, calculate_cpr
from app.schemas.common import GestationalAge
from app.schemas.doppler import DopplerIndices, DopplerInput


class TestCPRCalculation:
    """Tests for CPR calculation."""

    def test_cpr_normal(self):
        """Test normal CPR calculation."""
        cpr = calculate_cpr(mca_pi=1.5, ua_pi=1.0)

        assert cpr == 1.5

    def test_cpr_abnormal(self):
        """Test abnormal CPR calculation."""
        cpr = calculate_cpr(mca_pi=0.9, ua_pi=1.2)

        assert cpr == 0.75
        assert cpr < 1.08  # Below threshold

    def test_cpr_zero_ua_pi(self):
        """Test error when UA PI is zero."""
        with pytest.raises(ValueError, match="maior que zero"):
            calculate_cpr(mca_pi=1.5, ua_pi=0)


class TestDopplerAnalysis:
    """Tests for Doppler analysis."""

    def test_doppler_normal(self):
        """Test analysis with normal Doppler."""
        input_data = DopplerInput(
            gestational_age=GestationalAge(weeks=32, days=0),
            indices=DopplerIndices(
                ua_pi=0.9,
                mca_pi=1.5,
            ),
        )

        result = analyze_doppler(input_data)

        assert result.cpr == 1.67
        assert not result.flags.ua_pi_elevated
        assert not result.flags.cpr_abnormal
        assert "sem alterações" in result.summary.lower()

    def test_doppler_elevated_ua_pi(self):
        """Test analysis with elevated UA PI."""
        input_data = DopplerInput(
            gestational_age=GestationalAge(weeks=32, days=0),
            indices=DopplerIndices(
                ua_pi=1.4,
                mca_pi=1.5,
            ),
        )

        result = analyze_doppler(input_data)

        assert result.flags.ua_pi_elevated
        assert "AU elevado" in result.summary

    def test_doppler_abnormal_cpr(self):
        """Test analysis with abnormal CPR."""
        input_data = DopplerInput(
            gestational_age=GestationalAge(weeks=32, days=0),
            indices=DopplerIndices(
                ua_pi=1.1,
                mca_pi=1.0,  # Low MCA PI
            ),
        )

        result = analyze_doppler(input_data)

        assert result.cpr < 1.08
        assert result.flags.cpr_abnormal

    def test_doppler_absent_edv(self):
        """Test analysis with absent end-diastolic velocity."""
        input_data = DopplerInput(
            gestational_age=GestationalAge(weeks=32, days=0),
            indices=DopplerIndices(
                ua_pi=1.4,
                ua_edv_absent=True,
            ),
        )

        result = analyze_doppler(input_data)

        assert result.flags.ua_edv_absent
        assert "Diástole zero" in result.summary

    def test_doppler_reversed_edv(self):
        """Test analysis with reversed end-diastolic velocity."""
        input_data = DopplerInput(
            gestational_age=GestationalAge(weeks=32, days=0),
            indices=DopplerIndices(
                ua_pi=1.5,
                ua_edv_reversed=True,
            ),
        )

        result = analyze_doppler(input_data)

        assert result.flags.ua_edv_reversed
        assert "reversa" in result.summary.lower()

    def test_doppler_cerebral_redistribution(self):
        """Test analysis with cerebral redistribution."""
        input_data = DopplerInput(
            gestational_age=GestationalAge(weeks=32, days=0),
            indices=DopplerIndices(
                ua_pi=0.9,
                mca_pi=0.9,  # Low MCA PI
            ),
        )

        result = analyze_doppler(input_data)

        assert result.flags.mca_pi_low
        assert "Redistribuição" in result.summary

    def test_doppler_dv_abnormal(self):
        """Test analysis with abnormal ductus venosus."""
        input_data = DopplerInput(
            gestational_age=GestationalAge(weeks=32, days=0),
            indices=DopplerIndices(
                ua_pi=1.0,
                dv_pi=1.2,  # Elevated
                dv_a_wave_absent=True,
            ),
        )

        result = analyze_doppler(input_data)

        assert result.flags.dv_pi_elevated
        assert result.flags.dv_a_wave_abnormal

    def test_doppler_has_abnormalities(self):
        """Test has_abnormalities property."""
        input_normal = DopplerInput(
            gestational_age=GestationalAge(weeks=32, days=0),
            indices=DopplerIndices(ua_pi=0.8, mca_pi=1.5),
        )

        input_abnormal = DopplerInput(
            gestational_age=GestationalAge(weeks=32, days=0),
            indices=DopplerIndices(ua_pi=1.5),
        )

        result_normal = analyze_doppler(input_normal)
        result_abnormal = analyze_doppler(input_abnormal)

        assert not result_normal.has_abnormalities
        assert result_abnormal.has_abnormalities

    def test_doppler_uterine_arteries_separate(self):
        """Test analysis with separate uterine arteries."""
        input_data = DopplerInput(
            gestational_age=GestationalAge(weeks=24, days=0),
            indices=DopplerIndices(
                ut_pi_right=0.85,
                ut_pi_left=0.95,
            ),
        )

        result = analyze_doppler(input_data)

        assert result.ut_pi_right == 0.85
        assert result.ut_pi_left == 0.95
        assert result.ut_pi_mean == 0.90
        assert result.ut_pi_right_percentile is not None
        assert result.ut_pi_left_percentile is not None
        assert result.ut_pi_mean_percentile is not None
        assert not result.flags.ut_pi_right_elevated
        assert not result.flags.ut_pi_left_elevated
        assert not result.flags.ut_pi_mean_elevated

    def test_doppler_uterine_arteries_elevated(self):
        """Test analysis with elevated uterine arteries."""
        input_data = DopplerInput(
            gestational_age=GestationalAge(weeks=24, days=0),
            indices=DopplerIndices(
                ut_pi_right=1.5,  # Above p95 (1.30 at 24w)
                ut_pi_left=0.85,
            ),
        )

        result = analyze_doppler(input_data)

        assert result.flags.ut_pi_right_elevated
        assert not result.flags.ut_pi_left_elevated
        assert "artéria uterina D elevado" in result.summary

    def test_doppler_uterine_notch_separate(self):
        """Test analysis with separate uterine notches."""
        input_data = DopplerInput(
            gestational_age=GestationalAge(weeks=24, days=0),
            indices=DopplerIndices(
                ut_pi_right=0.85,
                ut_pi_left=0.90,
                ut_notch_right=True,
                ut_notch_left=False,
            ),
        )

        result = analyze_doppler(input_data)

        assert result.flags.ut_notch_right
        assert not result.flags.ut_notch_left
        assert "Incisura na artéria uterina D" in result.summary

    def test_doppler_uterine_mean_calculated(self):
        """Test that mean is calculated when both arteries provided."""
        input_data = DopplerInput(
            gestational_age=GestationalAge(weeks=28, days=0),
            indices=DopplerIndices(
                ut_pi_right=1.0,
                ut_pi_left=1.2,
            ),
        )

        result = analyze_doppler(input_data)

        assert result.ut_pi_mean == 1.1
        assert result.ut_pi_mean_percentile is not None
