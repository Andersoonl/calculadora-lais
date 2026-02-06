"""Classification engine for fetal condition staging."""

import json
from pathlib import Path
from typing import Optional

from app.schemas.classification import (
    BarcelonaStage,
    ClassificationInput,
    ClassificationOutput,
    ClassificationSystem,
)
from app.schemas.doppler import DopplerFlags


# Barcelona classification criteria and recommendations
BARCELONA_CLASSIFICATION = {
    "name": "Barcelona/Gratacós",
    "version": "1.0.0",
    "stages": {
        BarcelonaStage.STAGE_IV: {
            "severity": "crítico",
            "description": "CTG anormal - situação de emergência",
            "criteria": ["ctg_abnormal"],
            "recommendations": [
                "Avaliação imediata",
                "Considerar parto de emergência",
                "Corticoterapia se <34 semanas (se tempo)",
            ],
        },
        BarcelonaStage.STAGE_III: {
            "severity": "grave",
            "description": "Diástole reversa na AU ou onda-A ausente/reversa no DV",
            "criteria": ["ua_edv_reversed", "dv_a_wave_abnormal"],
            "recommendations": [
                "Internação hospitalar",
                "Monitorização intensiva",
                "Corticoterapia se <34 semanas",
                "Considerar parto se ≥32-34 semanas",
            ],
        },
        BarcelonaStage.STAGE_II: {
            "severity": "moderado",
            "description": "IP AU elevado com diástole zero ou IP DV elevado",
            "criteria": ["ua_pi_elevated AND (ua_edv_absent OR dv_pi_elevated)"],
            "recommendations": [
                "Monitorização frequente (2-3x/semana)",
                "Corticoterapia se <34 semanas",
                "Reavaliação em 3-4 dias",
            ],
        },
        BarcelonaStage.STAGE_I: {
            "severity": "leve",
            "description": "IP da AU elevado isolado",
            "criteria": ["ua_pi_elevated"],
            "recommendations": [
                "Monitorização semanal",
                "Reavaliação do crescimento em 2 semanas",
            ],
        },
        BarcelonaStage.NORMAL: {
            "severity": "normal",
            "description": "Sem critérios de alteração",
            "criteria": [],
            "recommendations": [
                "Acompanhamento conforme rotina pré-natal",
            ],
        },
    },
}


def classify_barcelona(
    doppler_flags: Optional[DopplerFlags],
    ctg_abnormal: bool = False,
    growth_percentile: Optional[float] = None,
) -> ClassificationOutput:
    """
    Classify fetal condition using Barcelona/Gratacós staging.

    Stages (simplified):
    - Stage I: UA PI > p95 (isolated)
    - Stage II: UA PI > p95 + (EDV absent OR DV PI > p95)
    - Stage III: UA EDV reversed OR DV a-wave absent/reversed
    - Stage IV: CTG abnormal

    Args:
        doppler_flags: Doppler abnormality flags
        ctg_abnormal: Whether CTG is abnormal
        growth_percentile: Growth percentile (for context)

    Returns:
        Classification result
    """
    criteria_met = []

    # Check Stage IV first (most severe)
    if ctg_abnormal:
        criteria_met.append("CTG anormal")
        stage_info = BARCELONA_CLASSIFICATION["stages"][BarcelonaStage.STAGE_IV]
        return ClassificationOutput(
            system=ClassificationSystem.BARCELONA,
            stage=BarcelonaStage.STAGE_IV.value,
            criteria_met=criteria_met,
            recommendations=stage_info["recommendations"],
            severity=stage_info["severity"],
            description=stage_info["description"],
        )

    if doppler_flags is None:
        # No Doppler data, assume normal
        stage_info = BARCELONA_CLASSIFICATION["stages"][BarcelonaStage.NORMAL]
        return ClassificationOutput(
            system=ClassificationSystem.BARCELONA,
            stage=BarcelonaStage.NORMAL.value,
            criteria_met=[],
            recommendations=stage_info["recommendations"],
            severity=stage_info["severity"],
            description=stage_info["description"],
        )

    # Check Stage III
    if doppler_flags.ua_edv_reversed:
        criteria_met.append("Diástole reversa na AU")
    if doppler_flags.dv_a_wave_abnormal:
        criteria_met.append("Onda-A do DV anormal")

    if doppler_flags.ua_edv_reversed or doppler_flags.dv_a_wave_abnormal:
        stage_info = BARCELONA_CLASSIFICATION["stages"][BarcelonaStage.STAGE_III]
        return ClassificationOutput(
            system=ClassificationSystem.BARCELONA,
            stage=BarcelonaStage.STAGE_III.value,
            criteria_met=criteria_met,
            recommendations=stage_info["recommendations"],
            severity=stage_info["severity"],
            description=stage_info["description"],
        )

    # Check Stage II
    criteria_met = []  # Reset for lower stages
    if doppler_flags.ua_pi_elevated:
        criteria_met.append("IP da AU elevado")

        if doppler_flags.ua_edv_absent:
            criteria_met.append("Diástole zero na AU")
        if doppler_flags.dv_pi_elevated:
            criteria_met.append("IP do DV elevado")

        if doppler_flags.ua_edv_absent or doppler_flags.dv_pi_elevated:
            stage_info = BARCELONA_CLASSIFICATION["stages"][BarcelonaStage.STAGE_II]
            return ClassificationOutput(
                system=ClassificationSystem.BARCELONA,
                stage=BarcelonaStage.STAGE_II.value,
                criteria_met=criteria_met,
                recommendations=stage_info["recommendations"],
                severity=stage_info["severity"],
                description=stage_info["description"],
            )

        # Stage I - UA PI elevated alone
        stage_info = BARCELONA_CLASSIFICATION["stages"][BarcelonaStage.STAGE_I]
        return ClassificationOutput(
            system=ClassificationSystem.BARCELONA,
            stage=BarcelonaStage.STAGE_I.value,
            criteria_met=criteria_met,
            recommendations=stage_info["recommendations"],
            severity=stage_info["severity"],
            description=stage_info["description"],
        )

    # Normal
    stage_info = BARCELONA_CLASSIFICATION["stages"][BarcelonaStage.NORMAL]
    return ClassificationOutput(
        system=ClassificationSystem.BARCELONA,
        stage=BarcelonaStage.NORMAL.value,
        criteria_met=[],
        recommendations=stage_info["recommendations"],
        severity=stage_info["severity"],
        description=stage_info["description"],
    )


def classify_neutral(
    doppler_flags: Optional[DopplerFlags],
    growth_percentile: Optional[float] = None,
) -> ClassificationOutput:
    """
    Neutral classification without staging system.

    Simply reports findings without categorization.
    """
    findings = []

    if growth_percentile is not None:
        if growth_percentile < 3:
            findings.append("PIG severo (<p3)")
        elif growth_percentile < 10:
            findings.append("PIG (p3-p10)")

    if doppler_flags is not None:
        if doppler_flags.ua_pi_elevated:
            findings.append("IP da AU elevado")
        if doppler_flags.ua_edv_absent:
            findings.append("Diástole zero na AU")
        if doppler_flags.ua_edv_reversed:
            findings.append("Diástole reversa na AU")
        if doppler_flags.mca_pi_low:
            findings.append("Redistribuição cerebral")
        if doppler_flags.cpr_abnormal:
            findings.append("CPR anormal")
        if doppler_flags.dv_pi_elevated:
            findings.append("IP do DV elevado")
        if doppler_flags.dv_a_wave_abnormal:
            findings.append("Onda-A do DV anormal")

    if not findings:
        return ClassificationOutput(
            system=ClassificationSystem.NEUTRAL,
            stage="Sem alterações",
            criteria_met=[],
            recommendations=["Acompanhamento conforme rotina"],
            severity="normal",
            description="Nenhuma alteração identificada",
        )

    severity = "leve"
    if doppler_flags and (doppler_flags.ua_edv_reversed or doppler_flags.dv_a_wave_abnormal):
        severity = "grave"
    elif doppler_flags and (doppler_flags.ua_edv_absent or doppler_flags.dv_pi_elevated):
        severity = "moderado"

    return ClassificationOutput(
        system=ClassificationSystem.NEUTRAL,
        stage="Alterações identificadas",
        criteria_met=findings,
        recommendations=["Avaliação individualizada recomendada"],
        severity=severity,
        description="; ".join(findings),
    )


def classify(input_data: ClassificationInput) -> ClassificationOutput:
    """
    Classify fetal condition using specified system.

    Args:
        input_data: Classification input

    Returns:
        Classification result
    """
    if input_data.system == ClassificationSystem.BARCELONA:
        return classify_barcelona(
            doppler_flags=input_data.doppler_flags,
            ctg_abnormal=input_data.ctg_abnormal,
            growth_percentile=input_data.growth_percentile,
        )
    else:
        return classify_neutral(
            doppler_flags=input_data.doppler_flags,
            growth_percentile=input_data.growth_percentile,
        )
