"""PDF report generator using WeasyPrint."""

from datetime import datetime
from pathlib import Path
from typing import Optional

from jinja2 import Environment, FileSystemLoader

from app.config import get_settings
from app.schemas.report import ReportInput, ReportOutput

settings = get_settings()


def get_template_env() -> Environment:
    """Get Jinja2 template environment."""
    templates_path = settings.templates_dir
    return Environment(
        loader=FileSystemLoader(str(templates_path)),
        autoescape=True,
    )


def render_report_html(input_data: ReportInput) -> str:
    """
    Render report as HTML.

    Args:
        input_data: Report input data

    Returns:
        Rendered HTML string
    """
    env = get_template_env()
    template = env.get_template("report.html")

    context = {
        "case": input_data.case_info,
        "ga": input_data.gestational_age,
        "edd": input_data.edd,
        "growth": input_data.growth,
        "doppler": input_data.doppler,
        "classification": input_data.classification,
        "observations": input_data.observations,
        "generated_at": datetime.now(),
    }

    return template.render(**context)


def generate_pdf(input_data: ReportInput) -> ReportOutput:
    """
    Generate PDF report.

    Args:
        input_data: Report input data

    Returns:
        Report output with PDF bytes
    """
    # Import WeasyPrint here to avoid import issues if not installed
    try:
        from weasyprint import HTML
    except ImportError:
        raise RuntimeError(
            "WeasyPrint não está instalado. Instale com: pip install weasyprint"
        )

    # Render HTML
    html_content = render_report_html(input_data)

    # Generate PDF
    html = HTML(string=html_content)
    pdf_bytes = html.write_pdf()

    # Generate filename
    case_id = input_data.case_info.case_id
    date_str = input_data.case_info.exam_date.strftime("%Y%m%d")
    filename = f"relatorio_{case_id}_{date_str}.pdf"

    return ReportOutput(
        pdf_bytes=pdf_bytes,
        filename=filename,
        generated_at=datetime.now(),
    )


def generate_pdf_simple(html_content: str, filename: str = "report.pdf") -> bytes:
    """
    Generate PDF from HTML string.

    Simplified version for direct HTML input.

    Args:
        html_content: HTML string
        filename: Output filename

    Returns:
        PDF bytes
    """
    try:
        from weasyprint import HTML
    except ImportError:
        raise RuntimeError("WeasyPrint não está instalado")

    html = HTML(string=html_content)
    return html.write_pdf()
