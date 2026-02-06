"""Doppler analysis API endpoint."""

from fastapi import APIRouter, HTTPException

from app.core.doppler_engine import analyze_doppler
from app.schemas.doppler import DopplerInput, DopplerOutput

router = APIRouter()


@router.post("/calc", response_model=DopplerOutput)
async def analyze_doppler_indices(input_data: DopplerInput) -> DopplerOutput:
    """
    Analyze Doppler indices and calculate CPR.

    - **gestational_age**: Current gestational age
    - **indices**: Doppler measurements
        - **ua_pi**: Umbilical artery PI
        - **ua_edv_absent**: Zero end-diastolic velocity in UA
        - **ua_edv_reversed**: Reversed end-diastolic velocity in UA
        - **mca_pi**: Middle cerebral artery PI
        - **dv_pi**: Ductus venosus PI
        - **dv_a_wave_absent**: Absent a-wave in DV

    Returns CPR, abnormality flags, and summary.
    """
    try:
        result = analyze_doppler(input_data)
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro interno: {str(e)}")
