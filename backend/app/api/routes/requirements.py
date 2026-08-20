import os
import shutil
from typing import List
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File # type: ignore
from sqlalchemy.orm import Session # type: ignore

from app.database.database import get_db
from app.database import models
from app.models.requirement import RequirementDocumentResponse
from app.parsers.pdf_parser import PDFParser
from app.parsers.requirement_parser import RequirementParser

router = APIRouter()

UPLOAD_DIR = os.path.join(os.getcwd(), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)


@router.post("/upload", response_model=RequirementDocumentResponse)
def upload_requirement_document(file: UploadFile = File(...), db: Session = Depends(get_db)):
    file_path = os.path.join(UPLOAD_DIR, file.filename)
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    doc = models.RequirementDocument(
        filename=file.filename,
        file_path=file_path
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)

    # Parse plain text and create individual requirement records
    raw_text = PDFParser.parse(file_path)
    parsed_reqs = RequirementParser.parse_text(raw_text)

    for req in parsed_reqs:
        req_obj = models.Requirement(
            document_id=doc.id,
            requirement_id=req["requirement_id"],
            description=req["description"]
        )
        db.add(req_obj)

    db.commit()
    db.refresh(doc)
    return doc


@router.get("/documents", response_model=List[RequirementDocumentResponse])
def list_requirement_documents(db: Session = Depends(get_db)):
    return db.query(models.RequirementDocument).all()