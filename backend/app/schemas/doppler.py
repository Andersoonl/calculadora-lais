"""Doppler calculation schemas."""

from typing import Optional

from pydantic import BaseModel, Field

from app.schemas.common import GestationalAge


class DopplerIndices(BaseModel):
    """Doppler indices input."""

    ua_pi: Optional[float] = Field(None, ge=0, description="IP da artéria umbilical")
    ua_ri: Optional[float] = Field(None, ge=0, le=1, description="IR da artéria umbilical")
    ua_edv_absent: bool = Field(default=False, description="Diástole zero na AU")
    ua_edv_reversed: bool = Field(default=False, description="Diástole reversa na AU")

    mca_pi: Optional[float] = Field(None, ge=0, description="IP da artéria cerebral média")
    mca_ri: Optional[float] = Field(None, ge=0, le=1, description="IR da artéria cerebral média")

    dv_pi: Optional[float] = Field(None, ge=0, description="IP do ducto venoso")
    dv_a_wave_absent: bool = Field(default=False, description="Onda-A ausente no DV")
    dv_a_wave_reversed: bool = Field(default=False, description="Onda-A reversa no DV")

    # Uterine arteries - separate right and left
    ut_pi_right: Optional[float] = Field(None, ge=0, description="IP da artéria uterina direita")
    ut_pi_left: Optional[float] = Field(None, ge=0, description="IP da artéria uterina esquerda")
    ut_notch_right: bool = Field(default=False, description="Incisura na artéria uterina direita")
    ut_notch_left: bool = Field(default=False, description="Incisura na artéria uterina esquerda")


class DopplerInput(BaseModel):
    """Input for Doppler analysis."""

    gestational_age: GestationalAge = Field(..., description="Idade gestacional")
    indices: DopplerIndices = Field(..., description="Índices Doppler medidos")


class DopplerFlags(BaseModel):
    """Doppler abnormality flags."""

    ua_pi_elevated: bool = Field(default=False, description="IP da AU elevado")
    ua_edv_absent: bool = Field(default=False, description="Diástole zero na AU")
    ua_edv_reversed: bool = Field(default=False, description="Diástole reversa na AU")
    mca_pi_low: bool = Field(default=False, description="IP da ACM baixo")
    cpr_abnormal: bool = Field(default=False, description="CPR anormal")
    dv_pi_elevated: bool = Field(default=False, description="IP do DV elevado")
    dv_a_wave_abnormal: bool = Field(default=False, description="Onda-A do DV anormal")
    ut_pi_right_elevated: bool = Field(default=False, description="IP da artéria uterina direita elevado")
    ut_pi_left_elevated: bool = Field(default=False, description="IP da artéria uterina esquerda elevado")
    ut_pi_mean_elevated: bool = Field(default=False, description="IP médio das artérias uterinas elevado")
    ut_notch_right: bool = Field(default=False, description="Incisura na artéria uterina direita")
    ut_notch_left: bool = Field(default=False, description="Incisura na artéria uterina esquerda")


class DopplerOutput(BaseModel):
    """Output of Doppler analysis."""

    cpr: Optional[float] = Field(None, description="Índice cérebro-placentário")
    cpr_percentile: Optional[float] = Field(None, description="Percentil do CPR")
    # Uterine arteries - separate right and left
    ut_pi_right: Optional[float] = Field(None, description="IP da artéria uterina direita")
    ut_pi_right_percentile: Optional[float] = Field(None, description="Percentil do IP da artéria uterina direita")
    ut_pi_left: Optional[float] = Field(None, description="IP da artéria uterina esquerda")
    ut_pi_left_percentile: Optional[float] = Field(None, description="Percentil do IP da artéria uterina esquerda")
    ut_pi_mean: Optional[float] = Field(None, description="IP médio das artérias uterinas")
    ut_pi_mean_percentile: Optional[float] = Field(None, description="Percentil do IP médio das artérias uterinas")
    flags: DopplerFlags = Field(..., description="Flags de alterações")
    gestational_age: GestationalAge = Field(..., description="Idade gestacional utilizada")
    summary: str = Field(..., description="Resumo das alterações encontradas")

    @property
    def cpr_display(self) -> str:
        """Formatted CPR display."""
        if self.cpr is None:
            return "N/A"
        return f"{self.cpr:.2f}"

    @property
    def has_abnormalities(self) -> bool:
        """Check if any abnormality flag is set."""
        return any([
            self.flags.ua_pi_elevated,
            self.flags.ua_edv_absent,
            self.flags.ua_edv_reversed,
            self.flags.mca_pi_low,
            self.flags.cpr_abnormal,
            self.flags.dv_pi_elevated,
            self.flags.dv_a_wave_abnormal,
            self.flags.ut_pi_right_elevated,
            self.flags.ut_pi_left_elevated,
            self.flags.ut_pi_mean_elevated,
            self.flags.ut_notch_right,
            self.flags.ut_notch_left,
        ])
