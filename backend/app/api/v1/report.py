"""Report generation API endpoint."""

from fastapi import APIRouter, HTTPException
from fastapi.responses import Response

from app.core.report_generator import generate_pdf
from app.schemas.report import ReportInput

router = APIRouter()


@router.post("/pdf")
async def generate_report_pdf(input_data: ReportInput) -> Response:
    """
    Generate PDF report with all case data.

    - **case_info**: Case identification and metadata
    - **gestational_age**: Current gestational age
    - **edd**: Expected delivery date
    - **growth**: Growth calculation results (optional)
    - **doppler**: Doppler analysis results (optional)
    - **classification**: Classification results (optional)
    - **observations**: Additional observations (optional)

    Returns PDF file as binary response.
    """
    try:
        result = generate_pdf(input_data)
        return Response(
            content=result.pdf_bytes,
            media_type="application/pdf",
            headers={
                "Content-Disposition": f'attachment; filename="{result.filename}"'
            },
        )
    except RuntimeError as e:
        raise HTTPException(status_code=503, detail=str(e))
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro ao gerar PDF: {str(e)}")
