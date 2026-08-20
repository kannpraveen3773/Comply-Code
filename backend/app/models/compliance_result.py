from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, ConfigDict


class EvidenceSchema(BaseModel):
    id: int
    file_path: str
    code_snippet: str
    line_numbers: Optional[str] = None
    relevance_score: Optional[float] = None

    model_config = ConfigDict(from_attributes=True)


class ComplianceResultResponse(BaseModel):
    id: int
    requirement_id: int
    status: str
    score: float
    reasoning: str
    evidence: List[EvidenceSchema] = []

    model_config = ConfigDict(from_attributes=True)


class ComplianceRunSummary(BaseModel):
    id: int
    project_id: int
    document_id: int
    overall_score: Optional[float] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ComplianceRunResponse(ComplianceRunSummary):
    results: List[ComplianceResultResponse] = []

    model_config = ConfigDict(from_attributes=True)