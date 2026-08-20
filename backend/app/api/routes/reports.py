from fastapi import APIRouter, Depends, HTTPException  # type: ignore
from fastapi.responses import HTMLResponse  # type: ignore
from sqlalchemy.orm import Session  # type: ignore

from app.database.database import get_db
from app.database import models
from app.reports.report_generator import ReportGenerator

router = APIRouter()


@router.get("/download/{run_id}/html", response_class=HTMLResponse)
def download_html_report(run_id: int, db: Session = Depends(get_db)):
    """
    Generates and downloads a styled standalone HTML report for a compliance run.
    """
    run_record = db.query(models.ComplianceRun).filter(models.ComplianceRun.id == run_id).first()
    if not run_record:
        raise HTTPException(status_code=404, detail=f"Compliance run #{run_id} not found.")

    html_content = ReportGenerator.generate_html(run_record)
    return HTMLResponse(content=html_content)