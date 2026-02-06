"""Growth calculation API endpoint."""

from fastapi import APIRouter, HTTPException

from app.core.growth_engine import calculate_growth_multi
from app.schemas.growth import GrowthInput, GrowthMultiOutput, GrowthOutput

router = APIRouter()


@router.post("/calc", response_model=GrowthMultiOutput)
async def calculate_fetal_growth(input_data: GrowthInput) -> GrowthMultiOutput:
    """
    Calculate estimated fetal weight and growth percentiles for all standards.

    Uses Hadlock IV formula: BPD, HC, AC, FL required.

    - **gestational_age**: Current gestational age (weeks + days)
    - **biometry**: Fetal biometry measurements
        - **bpd**: Biparietal diameter (20-120mm)
        - **hc**: Head circumference (80-400mm)
        - **ac**: Abdominal circumference (50-450mm)
        - **fl**: Femur length (10-90mm)

    Returns EFW in grams/kg and percentiles for Hadlock and Barcelona standards.
    """
    try:
        result = calculate_growth_multi(input_data)
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro interno: {str(e)}")
