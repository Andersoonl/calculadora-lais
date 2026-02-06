"""Tests for classification engine."""

import pytest

from app.core.classification_engine import classify, classify_barcelona
from app.schemas.classification import (
    BarcelonaStage,
    ClassificationInput,
    ClassificationSystem,
)
from app.schemas.doppler import DopplerFlags


class TestBarcelonaClassification:
    """Tests for Barcelona staging system."""

    def test_stage_normal(self):
        """Test normal classification (no abnormalities)."""
        flags = DopplerFlags()

        result = classify_barcelona(flags)

        assert result.stage == BarcelonaStage.NORMAL.value
        assert result.severity == "normal"

    def test_stage_i_elevated_ua_pi(self):
        """Test Stage I with isolated elevated UA PI."""
        flags = DopplerFlags(ua_pi_elevated=True)

        result = classify_barcelona(flags)

        assert result.stage == BarcelonaStage.STAGE_I.value
        assert result.severity == "leve"
        assert "IP da AU elevado" in result.criteria_met

    def test_stage_ii_absent_edv(self):
        """Test Stage II with UA PI elevated + absent EDV."""
        flags = DopplerFlags(ua_pi_elevated=True, ua_edv_absent=True)

        result = classify_barcelona(flags)

        assert result.stage == BarcelonaStage.STAGE_II.value
        assert result.severity == "moderado"

    def test_stage_ii_elevated_dv_pi(self):
        """Test Stage II with UA PI elevated + elevated DV PI."""
        flags = DopplerFlags(ua_pi_elevated=True, dv_pi_elevated=True)

        result = classify_barcelona(flags)

        assert result.stage == BarcelonaStage.STAGE_II.value
        assert result.severity == "moderado"

    def test_stage_iii_reversed_edv(self):
        """Test Stage III with reversed EDV."""
        flags = DopplerFlags(ua_edv_reversed=True)

        result = classify_barcelona(flags)

        assert result.stage == BarcelonaStage.STAGE_III.value
        assert result.severity == "grave"

    def test_stage_iii_dv_a_wave(self):
        """Test Stage III with abnormal DV a-wave."""
        flags = DopplerFlags(dv_a_wave_abnormal=True)

        result = classify_barcelona(flags)

        assert result.stage == BarcelonaStage.STAGE_III.value
        assert result.severity == "grave"

    def test_stage_iv_ctg_abnormal(self):
        """Test Stage IV with abnormal CTG."""
        flags = DopplerFlags()

        result = classify_barcelona(flags, ctg_abnormal=True)

        assert result.stage == BarcelonaStage.STAGE_IV.value
        assert result.severity == "crítico"
        assert "CTG" in result.criteria_met[0]

    def test_stage_iv_priority(self):
        """Test Stage IV takes priority over other stages."""
        flags = DopplerFlags(
            ua_pi_elevated=True,
            ua_edv_reversed=True,
        )

        result = classify_barcelona(flags, ctg_abnormal=True)

        assert result.stage == BarcelonaStage.STAGE_IV.value

    def test_recommendations_present(self):
        """Test that recommendations are always provided."""
        flags = DopplerFlags(ua_pi_elevated=True)

        result = classify_barcelona(flags)

        assert len(result.recommendations) > 0

    def test_no_doppler_flags(self):
        """Test classification with no Doppler data."""
        result = classify_barcelona(None)

        assert result.stage == BarcelonaStage.NORMAL.value


class TestClassificationAPI:
    """Tests for classification API."""

    def test_classify_barcelona(self):
        """Test classify function with Barcelona system."""
        input_data = ClassificationInput(
            system=ClassificationSystem.BARCELONA,
            doppler_flags=DopplerFlags(ua_pi_elevated=True),
        )

        result = classify(input_data)

        assert result.system == ClassificationSystem.BARCELONA

    def test_classify_neutral(self):
        """Test classify function with neutral system."""
        input_data = ClassificationInput(
            system=ClassificationSystem.NEUTRAL,
            doppler_flags=DopplerFlags(ua_pi_elevated=True),
        )

        result = classify(input_data)

        assert result.system == ClassificationSystem.NEUTRAL

    def test_classify_with_growth_percentile(self):
        """Test classify with growth percentile context."""
        input_data = ClassificationInput(
            system=ClassificationSystem.NEUTRAL,
            growth_percentile=5.0,
        )

        result = classify(input_data)

        assert "PIG" in result.criteria_met[0]
