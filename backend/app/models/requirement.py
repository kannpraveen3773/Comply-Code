from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, ConfigDict


class RequirementBase(BaseModel):
    requirement_id: str
    description: str


class RequirementCreate(RequirementBase):
    pass


class RequirementResponse(RequirementBase):
    id: int
    document_id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class RequirementDocumentResponse(BaseModel):
    id: int
    filename: str
    file_path: str
    created_at: datetime
    requirements: List[RequirementResponse] = []

    model_config = ConfigDict(from_attributes=True)