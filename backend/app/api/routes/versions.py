from fastapi import APIRouter # type: ignore

router = APIRouter()


@router.get("/")
def get_version_info():
    return {
        "app_name": "ComplyCode - Requirement Compliance Analyzer",
        "version": "1.0.0",
        "status": "Operational"
    }