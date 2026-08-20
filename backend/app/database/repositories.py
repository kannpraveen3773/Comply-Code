from sqlalchemy.orm import Session
from sqlalchemy import desc
from . import models

class ProjectRepository:
    @staticmethod
    def create(db: Session, name: str, description: str = None, version: str = "1.0.0", path: str = None):
        project = models.Project(name=name, description=description, version=version, path=path)
        db.add(project)
        db.commit()
        db.refresh(project)
        return project

    @staticmethod
    def get(db: Session, project_id: int):
        return db.query(models.Project).filter(models.Project.id == project_id).first()

    @staticmethod
    def list_all(db: Session):
        return db.query(models.Project).order_by(desc(models.Project.created_at)).all()

    @staticmethod
    def delete(db: Session, project_id: int):
        project = db.query(models.Project).filter(models.Project.id == project_id).first()
        if project:
            db.delete(project)
            db.commit()
            return True
        return False

class RequirementRepository:
    @staticmethod
    def create_document(db: Session, filename: str, file_path: str):
        doc = models.RequirementDocument(filename=filename, file_path=file_path)
        db.add(doc)
        db.commit()
        db.refresh(doc)
        return doc

    @staticmethod
    def list_documents(db: Session):
        return db.query(models.RequirementDocument).order_by(desc(models.RequirementDocument.created_at)).all()

    @staticmethod
    def get_document(db: Session, doc_id: int):
        return db.query(models.RequirementDocument).filter(models.RequirementDocument.id == doc_id).first()

    @staticmethod
    def create_requirement(db: Session, req_id: str, title: str, text: str, category: str, priority: str, doc_id: int):
        req = models.Requirement(req_id=req_id, title=title, text=text, category=category, priority=priority, doc_id=doc_id)
        db.add(req)
        db.commit()
        db.refresh(req)
        return req

    @staticmethod
    def list_requirements(db: Session):
        return db.query(models.Requirement).all()

    @staticmethod
    def list_by_document(db: Session, doc_id: int):
        return db.query(models.Requirement).filter(models.Requirement.doc_id == doc_id).all()

class ComplianceRepository:
    @staticmethod
    def create_run(db: Session, project_id: int, status: str = "Pending"):
        run = models.ComplianceRun(project_id=project_id, status=status)
        db.add(run)
        db.commit()
        db.refresh(run)
        return run

    @staticmethod
    def get_run(db: Session, run_id: int):
        return db.query(models.ComplianceRun).filter(models.ComplianceRun.id == run_id).first()

    @staticmethod
    def list_runs(db: Session, project_id: int = None):
        query = db.query(models.ComplianceRun)
        if project_id:
            query = query.filter(models.ComplianceRun.project_id == project_id)
        return query.order_by(desc(models.ComplianceRun.created_at)).all()

    @staticmethod
    def update_run(db: Session, run_id: int, status: str, overall_score: float = None):
        run = db.query(models.ComplianceRun).filter(models.ComplianceRun.id == run_id).first()
        if run:
            run.status = status
            if overall_score is not None:
                run.overall_score = overall_score
            db.commit()
            db.refresh(run)
        return run

    @staticmethod
    def create_result(db: Session, run_id: int, requirement_id: int, status: str, confidence_score: float, rationale: str):
        res = models.ComplianceResult(
            run_id=run_id,
            requirement_id=requirement_id,
            status=status,
            confidence_score=confidence_score,
            rationale=rationale
        )
        db.add(res)
        db.commit()
        db.refresh(res)
        return res

    @staticmethod
    def create_evidence(db: Session, result_id: int, file_path: str, line_number: int, code_snippet: str, match_type: str):
        ev = models.EvidenceItem(
            result_id=result_id,
            file_path=file_path,
            line_number=line_number,
            code_snippet=code_snippet,
            match_type=match_type
        )
        db.add(ev)
        db.commit()
        db.refresh(ev)
        return ev
