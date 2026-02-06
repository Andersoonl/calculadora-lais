"""Dating calculation schemas."""

from datetime import date
from typing import Optional

from pydantic import BaseModel, Field, model_validator

from app.schemas.common import GestationalAge, Measurement


class PreviousExam(BaseModel):
    """Previous exam data for dating calculation."""

    exam_date: date = Field(..., description="Data do exame anterior", alias="date")
    gestational_age: GestationalAge = Field(..., description="IG no exame anterior")

    class Config:
        populate_by_name = True


class DatingInput(BaseModel):
    """Input for gestational age dating calculation."""

    exam_date: date = Field(..., description="Data do cálculo (geralmente hoje)")
    lmp: Optional[date] = Field(None, description="Data da última menstruação (DUM)")
    edd: Optional[date] = Field(None, description="Data provável do parto (DPP)")
    crl: Optional[Measurement] = Field(None, description="Comprimento cabeça-nádega (CCN)")
    gestational_age: Optional[GestationalAge] = Field(
        None, description="Idade gestacional informada diretamente"
    )
    previous_exam: Optional[PreviousExam] = Field(
        None, description="Dados de exame anterior"
    )
    patient_initials: Optional[str] = Field(None, max_length=5, description="Iniciais do paciente")

    @model_validator(mode="after")
    def validate_dating_method(self) -> "DatingInput":
        """Ensure at least one dating method is provided."""
        has_method = (
            self.lmp is not None
            or self.edd is not None
            or self.crl is not None
            or self.gestational_age is not None
            or self.previous_exam is not None
        )
        if not has_method:
            raise ValueError("Forneça DUM, DPP, CCN, IG ou dados de exame anterior")
        return self

    @model_validator(mode="after")
    def validate_lmp_before_exam(self) -> "DatingInput":
        """Validate LMP is before exam date."""
        if self.lmp is not None and self.lmp >= self.exam_date:
            raise ValueError("A DUM deve ser anterior à data do cálculo")
        return self

    @model_validator(mode="after")
    def validate_previous_exam_before_current(self) -> "DatingInput":
        """Validate previous exam is before current exam date."""
        if self.previous_exam is not None:
            if self.previous_exam.exam_date > self.exam_date:
                raise ValueError("A data do exame anterior deve ser anterior ou igual à data do cálculo")
        return self


class DatingOutput(BaseModel):
    """Output of gestational age dating calculation."""

    gestational_age: GestationalAge = Field(..., description="Idade gestacional calculada")
    edd: date = Field(..., description="Data provável do parto (DPP)")
    method: str = Field(..., description="Método utilizado para datação")
    lmp_date: Optional[date] = Field(None, description="DUM calculada/informada")
    conception_date: Optional[date] = Field(None, description="Data provável da concepção")
    exam_date: date = Field(..., description="Data do cálculo")

    @property
    def ga_display(self) -> str:
        """Formatted gestational age display."""
        return str(self.gestational_age)
