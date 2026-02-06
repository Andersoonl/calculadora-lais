"""Pytest configuration and fixtures."""

import pytest
from fastapi.testclient import TestClient

from app.main import app


@pytest.fixture
def client():
    """Create test client."""
    return TestClient(app)


@pytest.fixture
def sample_biometry():
    """Sample biometry measurements at ~32 weeks."""
    return {
        "bpd": {"value": 82, "unit": "mm"},
        "hc": {"value": 295, "unit": "mm"},
        "ac": {"value": 280, "unit": "mm"},
        "fl": {"value": 62, "unit": "mm"},
    }


@pytest.fixture
def sample_ga_32w():
    """Sample gestational age at 32 weeks."""
    return {"weeks": 32, "days": 0}


@pytest.fixture
def sample_doppler_normal():
    """Sample normal Doppler indices."""
    return {
        "ua_pi": 0.9,
        "mca_pi": 1.5,
        "ua_edv_absent": False,
        "ua_edv_reversed": False,
        "dv_pi": 0.6,
        "dv_a_wave_absent": False,
        "dv_a_wave_reversed": False,
    }


@pytest.fixture
def sample_doppler_abnormal():
    """Sample abnormal Doppler indices (Stage I)."""
    return {
        "ua_pi": 1.4,
        "mca_pi": 1.5,
        "ua_edv_absent": False,
        "ua_edv_reversed": False,
    }
