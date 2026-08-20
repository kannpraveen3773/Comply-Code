import os
import zipfile
import shutil
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form  # type: ignore
from sqlalchemy.orm import Session  # type: ignore

from app.database.database import get_db
from app.database import models
from app.models.project import ProjectResponse

router = APIRouter()

PROJECTS_DIR = os.path.join(os.getcwd(), "extracted_projects")
os.makedirs(PROJECTS_DIR, exist_ok=True)


@router.post("/", response_model=ProjectResponse)
def create_or_upload_project(
    name: str = Form(...),
    description: Optional[str] = Form(""),
    version: Optional[str] = Form("1.0.0"),
    file: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db)
):
    """
    Accepts project details along with an optional project ZIP file.
    Extracts the ZIP archive into extracted_projects/ and saves the project record.
    """
    project_path = ""

    if file and file.filename:
        target_dir = os.path.join(PROJECTS_DIR, f"{name.replace(' ', '_')}_{version}")
        os.makedirs(target_dir, exist_ok=True)

        zip_path = os.path.join(PROJECTS_DIR, file.filename)
        with open(zip_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        if file.filename.endswith(".zip"):
            try:
                with zipfile.ZipFile(zip_path, 'r') as zip_ref:
                    zip_ref.extractall(target_dir)
                project_path = target_dir
            except Exception as e:
                raise HTTPException(status_code=400, detail=f"Failed to extract ZIP archive: {str(e)}")
            finally:
                if os.path.exists(zip_path):
                    os.remove(zip_path)
        else:
            project_path = zip_path

    db_project = models.Project(
        name=name,
        description=description,
        version=version,
        path=project_path
    )
    db.add(db_project)
    db.commit()
    db.refresh(db_project)
    return db_project


@router.get("/", response_model=List[ProjectResponse])
def list_projects(db: Session = Depends(get_db)):
    return db.query(models.Project).all()