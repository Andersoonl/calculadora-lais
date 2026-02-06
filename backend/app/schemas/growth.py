"""Growth calculation schemas."""

from enum import Enum
from typing import Literal, Optional

from pydantic import BaseModel, Field, model_validator

from app.schemas.common import BiometryMeasurements, GestationalAge


class GrowthStandardType(str, Enum):
    """Available growth standards."""

    HADLOCK = "hadlock"
    BARCELONA = "barcelona"


class FetalSex(str, Enum):
    """Fetal sex for growth calculations."""

    MALE = "male"
    FEMALE = "female"
    UNKNOWN = "unknown"


class GrowthInput(BaseModel):
    """Input for fetal growth calculation."""

    gestational_age: GestationalAge = Field(..., description="Idade gestacional")
    biometry: BiometryMeasurements = Field(..., description="Medidas de biometria fetal")
    fetal_sex: FetalSex = Field(
        default=FetalSex.UNKNOWN,
        description="Sexo do feto (masculino, feminino ou indeterminado)",
    )

    @model_validator(mode="after")
    def validate_required_measurements(self) -> "GrowthInput":
        """Validate that all required measurements for Hadlock IV are present."""
        bio = self.biometry
        missing = []
        if bio.bpd is None:
            missing.append("BPD")
        if bio.hc is None:
            missing.append("HC")
        if bio.ac is None:
            missing.append("AC")
        if bio.fl is None:
            missing.append("FL")

        if missing:
            raise ValueError(f"Medidas obrigatórias ausentes: {', '.join(missing)}")
        return self

    @model_validator(mode="after")
    def validate_measurement_consistency(self) -> "GrowthInput":
        """Validate HC > BPD."""
        bio = self.biometry
        if bio.hc is not None and bio.bpd is not None:
            if bio.hc.to_mm() <= bio.bpd.to_mm():
                raise ValueError("HC deve ser maior que BPD")
        return self


class PercentileResult(BaseModel):
    """Percentile result for a specific standard."""

    standard: str = Field(..., description="Nome da curva de referência")
    percentile: float = Field(..., ge=0, le=100, description="Percentil do peso")
    z_score: Optional[float] = Field(None, description="Z-score")
    classification: str = Field(..., description="Classificação do crescimento")


class GrowthOutput(BaseModel):
    """Output of fetal growth calculation."""

    efw_grams: float = Field(..., description="Peso fetal estimado em gramas")
    efw_kg: float = Field(..., description="Peso fetal estimado em kg")
    percentile: float = Field(..., ge=0, le=100, description="Percentil do peso")
    z_score: Optional[float] = Field(None, description="Z-score")
    gestational_age: GestationalAge = Field(..., description="Idade gestacional utilizada")
    formula: str = Field(default="Hadlock IV", description="Fórmula utilizada")
    standard: str = Field(default="Hadlock", description="Curva de referência")
    classification: str = Field(..., description="Classificação do crescimento")

    @property
    def efw_display(self) -> str:
        """Formatted EFW display."""
        if self.efw_grams >= 1000:
            return f"{self.efw_kg:.2f} kg"
        return f"{self.efw_grams:.0f} g"

    @property
    def percentile_display(self) -> str:
        """Formatted percentile display."""
        return f"p{self.percentile:.1f}"


class GrowthMultiOutput(BaseModel):
    """Output of fetal growth calculation with multiple standards."""

    efw_grams: float = Field(..., description="Peso fetal estimado em gramas")
    efw_kg: float = Field(..., description="Peso fetal estimado em kg")
    gestational_age: GestationalAge = Field(..., description="Idade gestacional utilizada")
    formula: str = Field(default="Hadlock IV", description="Fórmula utilizada")
    fetal_sex: str = Field(default="Indeterminado", description="Sexo do feto")
    percentiles: list[PercentileResult] = Field(..., description="Percentis por curva de referência")
