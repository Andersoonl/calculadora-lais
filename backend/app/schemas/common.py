"""Common shared schemas."""

from datetime import date
from enum import Enum
from typing import Optional

from pydantic import BaseModel, Field, field_validator


class MeasurementUnit(str, Enum):
    """Measurement units."""

    MM = "mm"
    CM = "cm"


class Measurement(BaseModel):
    """A measurement with value and unit."""

    value: float = Field(..., gt=0, description="Valor da medida")
    unit: MeasurementUnit = Field(default=MeasurementUnit.MM, description="Unidade")

    def to_cm(self) -> float:
        """Convert measurement to centimeters."""
        if self.unit == MeasurementUnit.CM:
            return self.value
        return self.value / 10.0

    def to_mm(self) -> float:
        """Convert measurement to millimeters."""
        if self.unit == MeasurementUnit.MM:
            return self.value
        return self.value * 10.0


class GestationalAge(BaseModel):
    """Gestational age representation."""

    weeks: int = Field(..., ge=0, le=45, description="Semanas de gestação")
    days: int = Field(..., ge=0, le=6, description="Dias adicionais")

    @property
    def total_days(self) -> int:
        """Get total days of gestation."""
        return self.weeks * 7 + self.days

    @classmethod
    def from_days(cls, total_days: int) -> "GestationalAge":
        """Create from total days."""
        weeks = total_days // 7
        days = total_days % 7
        return cls(weeks=weeks, days=days)

    def __str__(self) -> str:
        """Format as 'XXs XXd'."""
        return f"{self.weeks}s {self.days}d"


class BiometryMeasurements(BaseModel):
    """Fetal biometry measurements."""

    bpd: Optional[Measurement] = Field(None, description="Diâmetro biparietal")
    hc: Optional[Measurement] = Field(None, description="Circunferência cefálica")
    ac: Optional[Measurement] = Field(None, description="Circunferência abdominal")
    fl: Optional[Measurement] = Field(None, description="Comprimento do fêmur")

    @field_validator("bpd")
    @classmethod
    def validate_bpd(cls, v: Optional[Measurement]) -> Optional[Measurement]:
        """Validate BPD range (20-120mm)."""
        if v is not None:
            mm_value = v.to_mm()
            if not 20 <= mm_value <= 120:
                raise ValueError("BPD deve estar entre 20 e 120 mm")
        return v

    @field_validator("hc")
    @classmethod
    def validate_hc(cls, v: Optional[Measurement]) -> Optional[Measurement]:
        """Validate HC range (80-400mm)."""
        if v is not None:
            mm_value = v.to_mm()
            if not 80 <= mm_value <= 400:
                raise ValueError("HC deve estar entre 80 e 400 mm")
        return v

    @field_validator("ac")
    @classmethod
    def validate_ac(cls, v: Optional[Measurement]) -> Optional[Measurement]:
        """Validate AC range (50-450mm)."""
        if v is not None:
            mm_value = v.to_mm()
            if not 50 <= mm_value <= 450:
                raise ValueError("AC deve estar entre 50 e 450 mm")
        return v

    @field_validator("fl")
    @classmethod
    def validate_fl(cls, v: Optional[Measurement]) -> Optional[Measurement]:
        """Validate FL range (10-90mm)."""
        if v is not None:
            mm_value = v.to_mm()
            if not 10 <= mm_value <= 90:
                raise ValueError("FL deve estar entre 10 e 90 mm")
        return v


class CaseInfo(BaseModel):
    """Basic case information."""

    case_id: str = Field(..., description="ID do caso")
    patient_initials: Optional[str] = Field(None, max_length=5, description="Iniciais do paciente")
    exam_date: date = Field(..., description="Data do exame")
    examiner: Optional[str] = Field(None, description="Nome do examinador")
