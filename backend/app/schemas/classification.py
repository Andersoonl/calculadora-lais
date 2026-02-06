"""Classification schemas."""

from enum import Enum
from typing import Optional

from pydantic import BaseModel, Field

from app.schemas.doppler import DopplerFlags
from app.schemas.growth import GrowthOutput


class ClassificationSystem(str, Enum):
    """Available classification systems."""

    BARCELONA = "barcelona"
    NEUTRAL = "neutral"


class BarcelonaStage(str, Enum):
    """Barcelona classification stages."""

    NORMAL = "Normal"
    STAGE_I = "Estágio I"
    STAGE_II = "Estágio II"
    STAGE_III = "Estágio III"
    STAGE_IV = "Estágio IV"


class ClassificationInput(BaseModel):
    """Input for classification."""

    system: ClassificationSystem = Field(
        default=ClassificationSystem.BARCELONA,
        description="Sistema de classificação"
    )
    growth_percentile: Optional[float] = Field(None, ge=0, le=100, description="Percentil de crescimento")
    doppler_flags: Optional[DopplerFlags] = Field(None, description="Flags do Doppler")
    ctg_abnormal: bool = Field(default=False, description="CTG anormal")


class ClassificationOutput(BaseModel):
    """Output of classification."""

    system: ClassificationSystem = Field(..., description="Sistema utilizado")
    stage: str = Field(..., description="Estágio ou classificação")
    criteria_met: list[str] = Field(default_factory=list, description="Critérios atendidos")
    recommendations: list[str] = Field(default_factory=list, description="Recomendações")
    severity: str = Field(..., description="Gravidade (normal, leve, moderado, grave)")
    description: str = Field(..., description="Descrição do estágio")
