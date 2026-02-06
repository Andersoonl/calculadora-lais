"""Classification API endpoint."""

from fastapi import APIRouter, HTTPException

from app.core.classification_engine import classify
from app.schemas.classification import ClassificationInput, ClassificationOutput

router = APIRouter()


@router.post("/calc", response_model=ClassificationOutput)
async def classify_fetal_condition(input_data: ClassificationInput) -> ClassificationOutput:
    """
    Classify fetal condition using specified staging system.

    - **system**: Classification system (barcelona or neutral)
    - **growth_percentile**: Growth percentile (optional)
    - **doppler_flags**: Doppler abnormality flags (optional)
    - **ctg_abnormal**: Whether CTG is abnormal

    Barcelona stages (simplified):
    - Stage I: UA PI > p95 (isolated)
    - Stage II: UA PI > p95 + (EDV absent OR DV PI > p95)
    - Stage III: UA EDV reversed OR DV a-wave abnormal
    - Stage IV: CTG abnormal

    Returns stage, criteria met, recommendations, and severity.
    """
    try:
        result = classify(input_data)
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro interno: {str(e)}")
