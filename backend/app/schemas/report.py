"""Report generation schemas."""

from datetime import date, datetime
from typing import Optional

from pydantic import BaseModel, Field

from app.schemas.classification import ClassificationOutput
from app.schemas.common import CaseInfo, GestationalAge
from app.schemas.doppler import DopplerOutput
from app.schemas.growth import GrowthOutput


class ReportInput(BaseModel):
    """Input for report generation."""

    case_info: CaseInfo = Field(..., description="Informações do caso")
    gestational_age: GestationalAge = Field(..., description="Idade gestacional")
    edd: date = Field(..., description="Data provável do parto")
    growth: Optional[GrowthOutput] = Field(None, description="Resultados de crescimento")
    doppler: Optional[DopplerOutput] = Field(None, description="Resultados do Doppler")
    classification: Optional[ClassificationOutput] = Field(None, description="Classificação")
    observations: Optional[str] = Field(None, description="Observações adicionais")


class ReportOutput(BaseModel):
    """Output of report generation."""

    pdf_bytes: bytes = Field(..., description="Conteúdo do PDF em bytes")
    filename: str = Field(..., description="Nome do arquivo sugerido")
    generated_at: datetime = Field(default_factory=datetime.now, description="Data/hora de geração")

    class Config:
        arbitrary_types_allowed = True
