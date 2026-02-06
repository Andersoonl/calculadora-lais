"""Dating calculation engine."""

from datetime import date, timedelta
from typing import Optional

from app.schemas.common import GestationalAge, Measurement
from app.schemas.dating import DatingInput, DatingOutput
from app.core.formulas.crl import estimate_ga_from_crl


def calculate_dating(input_data: DatingInput) -> DatingOutput:
    """
    Calculate gestational age and expected delivery date.

    Supports dating by:
    - LMP (Last Menstrual Period / DUM)
    - EDD (Expected Delivery Date / DPP)
    - Previous exam (data de exame anterior + IG)
    - CRL (Crown-Rump Length / CCN)
    - Manual GA input (IG informada diretamente)

    Args:
        input_data: Dating calculation input

    Returns:
        Dating calculation result
    """
    exam_date = input_data.exam_date
    method: str
    ga_days: int
    lmp_date: Optional[date] = None

    if input_data.lmp is not None:
        # Calculate by LMP
        lmp_date = input_data.lmp
        ga_days = (exam_date - lmp_date).days
        method = "DUM"

    elif input_data.edd is not None:
        # Calculate by EDD (back-calculate LMP)
        # EDD = LMP + 280 days, so LMP = EDD - 280 days
        lmp_date = input_data.edd - timedelta(days=280)
        ga_days = (exam_date - lmp_date).days
        method = "DPP"

    elif input_data.previous_exam is not None:
        # Calculate from previous exam
        prev = input_data.previous_exam
        prev_ga_days = prev.gestational_age.total_days
        days_elapsed = (exam_date - prev.exam_date).days
        ga_days = prev_ga_days + days_elapsed
        # Back-calculate LMP
        lmp_date = exam_date - timedelta(days=ga_days)
        method = "Exame anterior"

    elif input_data.gestational_age is not None:
        # Manual GA input
        ga_days = input_data.gestational_age.total_days
        # Back-calculate LMP
        lmp_date = exam_date - timedelta(days=ga_days)
        method = "IG informada"

    elif input_data.crl is not None:
        # Calculate by CRL
        crl_mm = input_data.crl.to_mm()
        ga_days = estimate_ga_from_crl(crl_mm)
        # Back-calculate LMP
        lmp_date = exam_date - timedelta(days=ga_days)
        method = "CCN"

    else:
        raise ValueError("Nenhum método de datação fornecido")

    # Validate gestational age range
    if ga_days < 0:
        raise ValueError("Idade gestacional não pode ser negativa")
    if ga_days > 44 * 7:  # ~44 weeks
        raise ValueError("Idade gestacional muito avançada (>44 semanas)")

    # Calculate EDD (Expected Delivery Date / DPP)
    # EDD = LMP + 280 days (Naegele's rule)
    if lmp_date is not None:
        edd = lmp_date + timedelta(days=280)
    else:
        # Fallback: 40 weeks - current GA
        remaining_days = 280 - ga_days
        edd = exam_date + timedelta(days=remaining_days)

    # Calculate conception date (approximately 14 days after LMP)
    conception_date: Optional[date] = None
    if lmp_date is not None:
        conception_date = lmp_date + timedelta(days=14)

    gestational_age = GestationalAge.from_days(ga_days)

    return DatingOutput(
        gestational_age=gestational_age,
        edd=edd,
        method=method,
        lmp_date=lmp_date,
        conception_date=conception_date,
        exam_date=exam_date,
    )


def calculate_ga_from_lmp(lmp: date, exam_date: date) -> GestationalAge:
    """
    Calculate gestational age from LMP.

    Args:
        lmp: Last menstrual period date
        exam_date: Date of examination

    Returns:
        Gestational age
    """
    if lmp >= exam_date:
        raise ValueError("DUM deve ser anterior à data do exame")

    days = (exam_date - lmp).days

    if days < 0:
        raise ValueError("Idade gestacional não pode ser negativa")

    return GestationalAge.from_days(days)


def calculate_edd_from_lmp(lmp: date) -> date:
    """
    Calculate expected delivery date from LMP using Naegele's rule.

    EDD = LMP + 280 days

    Args:
        lmp: Last menstrual period date

    Returns:
        Expected delivery date
    """
    return lmp + timedelta(days=280)


def calculate_lmp_from_edd(edd: date) -> date:
    """
    Back-calculate LMP from EDD.

    LMP = EDD - 280 days

    Args:
        edd: Expected delivery date

    Returns:
        Estimated LMP date
    """
    return edd - timedelta(days=280)
