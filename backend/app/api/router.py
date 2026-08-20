from fastapi import APIRouter # type: ignore
from app.api.routes import projects, requirements, analysis, reports, versions

api_router = APIRouter()

api_router.include_router(projects.router, prefix="/projects", tags=["projects"])
api_router.include_router(requirements.router, prefix="/requirements", tags=["requirements"])
api_router.include_router(analysis.router, prefix="/analysis", tags=["analysis"])
api_router.include_router(reports.router, prefix="/reports", tags=["reports"])
api_router.include_router(versions.router, prefix="/versions", tags=["versions"])