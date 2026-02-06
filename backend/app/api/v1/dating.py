"""Dating API endpoint."""

from fastapi import APIRouter, HTTPException

from app.core.dating_engine import calculate_dating
from app.schemas.dating import DatingInput, DatingOutput

router = APIRouter()


@router.post("/calc", response_model=DatingOutput)
async def calculate_gestational_age(input_data: DatingInput) -> DatingOutput:
    """
    Calculate gestational age from LMP or CRL.

    - **exam_date**: Date of the examination
    - **lmp**: Last menstrual period date (optional)
    - **crl**: Crown-rump length measurement (optional)

    At least one of lmp or crl must be provided.

    Returns gestational age, expected delivery date, and method used.
    """
    try:
        result = calculate_dating(input_data)
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro interno: {str(e)}")
