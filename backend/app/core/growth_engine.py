"""Fetal growth calculation engine."""

from typing import Optional

from app.core.formulas.hadlock import calculate_efw_hadlock_iv
from app.core.standards.base import GrowthStandard
from app.core.standards.barcelona_standard import BarcelonaStandard
from app.core.standards.hadlock_standard import HadlockStandard
from app.schemas.common import BiometryMeasurements, GestationalAge
from app.schemas.growth import (
    FetalSex,
    GrowthInput,
    GrowthMultiOutput,
    GrowthOutput,
    GrowthStandardType,
    PercentileResult,
)


def get_fetal_sex_display(sex: FetalSex) -> str:
    """Get display name for fetal sex."""
    if sex == FetalSex.MALE:
        return "Masculino"
    elif sex == FetalSex.FEMALE:
        return "Feminino"
    return "Indeterminado"


def get_fetal_sex_for_standard(sex: FetalSex) -> str | None:
    """Convert FetalSex enum to standard parameter."""
    if sex == FetalSex.MALE:
        return "male"
    elif sex == FetalSex.FEMALE:
        return "female"
    return None


def calculate_growth_multi(input_data: GrowthInput) -> GrowthMultiOutput:
    """
    Calculate estimated fetal weight and percentiles for ALL standards.

    Uses Hadlock IV formula for EFW calculation.

    Args:
        input_data: Growth calculation input with biometry measurements

    Returns:
        Growth calculation result with EFW and percentiles for all standards
    """
    # Extract measurements in cm
    biometry = input_data.biometry
    bpd_cm = biometry.bpd.to_cm()
    hc_cm = biometry.hc.to_cm()
    ac_cm = biometry.ac.to_cm()
    fl_cm = biometry.fl.to_cm()

    # Calculate EFW using Hadlock IV
    efw_grams = calculate_efw_hadlock_iv(
        bpd_cm=bpd_cm,
        hc_cm=hc_cm,
        ac_cm=ac_cm,
        fl_cm=fl_cm,
    )

    ga = input_data.gestational_age
    fetal_sex = input_data.fetal_sex
    sex_for_standard = get_fetal_sex_for_standard(fetal_sex)

    # Create standards with sex parameter
    standards: list[GrowthStandard] = [
        HadlockStandard(),  # Hadlock doesn't have sex-specific data
        BarcelonaStandard(sex=sex_for_standard),
    ]

    # Calculate percentiles for all standards
    percentiles = []
    for standard in standards:
        percentile = standard.get_percentile(ga.weeks, ga.days, efw_grams)
        z_score = standard.get_z_score(ga.weeks, ga.days, efw_grams)
        classification = standard.classify_growth(percentile)

        percentiles.append(
            PercentileResult(
                standard=standard.name,
                percentile=percentile,
                z_score=z_score,
                classification=classification,
            )
        )

    return GrowthMultiOutput(
        efw_grams=efw_grams,
        efw_kg=round(efw_grams / 1000, 3),
        gestational_age=ga,
        formula="Hadlock IV",
        fetal_sex=get_fetal_sex_display(fetal_sex),
        percentiles=percentiles,
    )


def calculate_efw(biometry: BiometryMeasurements) -> float:
    """
    Calculate EFW from biometry measurements.

    Args:
        biometry: Biometry measurements

    Returns:
        EFW in grams

    Raises:
        ValueError: If required measurements are missing
    """
    if any(m is None for m in [biometry.bpd, biometry.hc, biometry.ac, biometry.fl]):
        raise ValueError("Todas as medidas (BPD, HC, AC, FL) são obrigatórias para Hadlock IV")

    return calculate_efw_hadlock_iv(
        bpd_cm=biometry.bpd.to_cm(),
        hc_cm=biometry.hc.to_cm(),
        ac_cm=biometry.ac.to_cm(),
        fl_cm=biometry.fl.to_cm(),
    )


def get_percentile(
    ga: GestationalAge,
    efw_grams: float,
    standard: Optional[GrowthStandard] = None,
) -> float:
    """
    Get growth percentile for given GA and EFW.

    Args:
        ga: Gestational age
        efw_grams: Estimated fetal weight in grams
        standard: Growth standard (default: Hadlock)

    Returns:
        Percentile (0-100)
    """
    if standard is None:
        standard = HadlockStandard()

    return standard.get_percentile(ga.weeks, ga.days, efw_grams)
