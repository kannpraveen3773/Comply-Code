import os
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException  # type: ignore
from sqlalchemy.orm import Session  # type: ignore
from pydantic import BaseModel  # type: ignore

from app.database.database import get_db
from app.database import models
from app.compliance.compliance_engine import ComplianceEngine

router = APIRouter()


class AnalysisRequest(BaseModel):
    project_id: int
    document_id: Optional[int] = None


@router.post("/run")
def trigger_compliance_analysis(payload: AnalysisRequest, db: Session = Depends(get_db)):
    project = db.query(models.Project).filter(models.Project.id == payload.project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail=f"Project with ID {payload.project_id} not found.")

    doc = None
    if payload.document_id:
        doc = db.query(models.RequirementDocument).filter(models.RequirementDocument.id == payload.document_id).first()
    else:
        doc = db.query(models.RequirementDocument).order_by(models.RequirementDocument.id.desc()).first()

    if not doc:
        raise HTTPException(
            status_code=400, 
            detail="No requirement document found. Please upload a requirement document (PDF or TXT) first."
        )

    project_path = project.path
    if not project_path or not os.path.exists(project_path) or project_path == "/source":
        project_path = os.getcwd()

    raw_text = ""
    try:
        from app.parsers.pdf_parser import PDFParser
        raw_text = PDFParser.parse(doc.file_path)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to parse document: {str(e)}")

    engine = ComplianceEngine(db=db)
    run_record = engine.run_analysis(
        project_id=project.id,
        document_id=doc.id,
        raw_document_text=raw_text,
        project_path=project_path
    )

    # Return full run details with results & evidence
    return get_compliance_run_details(run_record.id, db)


@router.get("/runs/{run_id}")
def get_compliance_run_details(run_id: int, db: Session = Depends(get_db)):
    run_record = db.query(models.ComplianceRun).filter(models.ComplianceRun.id == run_id).first()
    if not run_record:
        raise HTTPException(status_code=404, detail=f"Compliance run {run_id} not found.")

    # Fetch associated results and evidence
    results = db.query(models.ComplianceResult).filter(models.ComplianceResult.run_id == run_id).all()
    
    results_data = []
    compliant_count = 0
    partial_count = 0
    non_compliant_count = 0

    for res in results:
        req = db.query(models.Requirement).filter(models.Requirement.id == res.requirement_id).first()
        evidences = db.query(models.Evidence).filter(models.Evidence.result_id == res.id).all()

        st = (res.status or "CANNOT VERIFY").upper()
        if "COMPLIANT" in st and "NON" not in st and "PARTIAL" not in st:
            compliant_count += 1
        elif "PARTIAL" in st:
            partial_count += 1
        else:
            non_compliant_count += 1

        results_data.append({
            "id": res.id,
            "requirement_id": req.requirement_id if req else f"REQ-{res.requirement_id}",
            "requirement_description": req.description if req else "",
            "status": res.status,
            "score": res.score,
            "reasoning": res.reasoning,
            "evidence": [
                {
                    "id": ev.id,
                    "file_path": ev.file_path,
                    "code_snippet": ev.code_snippet,
                    "line_numbers": ev.line_numbers,
                    "relevance_score": ev.relevance_score
                }
                for ev in evidences
            ]
        })

    return {
        "id": run_record.id,
        "project_id": run_record.project_id,
        "document_id": run_record.document_id,
        "overall_score": run_record.overall_score,
        "created_at": str(run_record.created_at),
        "compliant_count": compliant_count,
        "partially_compliant_count": partial_count,
        "non_compliant_count": non_compliant_count,
        "results": results_data
    }