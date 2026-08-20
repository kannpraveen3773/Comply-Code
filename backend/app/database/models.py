from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Float
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from .database import Base


class Project(Base):
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    description = Column(Text, nullable=True)
    version = Column(String, default="1.0.0")
    path = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    runs = relationship("ComplianceRun", back_populates="project", cascade="all, delete-orphan")


class RequirementDocument(Base):
    __tablename__ = "requirement_documents"

    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String)
    file_path = Column(String)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    requirements = relationship("Requirement", back_populates="document", cascade="all, delete-orphan")
    runs = relationship("ComplianceRun", back_populates="document", cascade="all, delete-orphan")


class Requirement(Base):
    __tablename__ = "requirements"

    id = Column(Integer, primary_key=True, index=True)
    document_id = Column(Integer, ForeignKey("requirement_documents.id"))
    requirement_id = Column(String, index=True)  # e.g., "REQ-001"
    description = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    document = relationship("RequirementDocument", back_populates="requirements")
    results = relationship("ComplianceResult", back_populates="requirement", cascade="all, delete-orphan")


class ComplianceRun(Base):
    __tablename__ = "compliance_runs"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"))
    document_id = Column(Integer, ForeignKey("requirement_documents.id"))
    overall_score = Column(Float, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    project = relationship("Project", back_populates="runs")
    document = relationship("RequirementDocument", back_populates="runs")
    results = relationship("ComplianceResult", back_populates="run", cascade="all, delete-orphan")


class ComplianceResult(Base):
    __tablename__ = "compliance_results"

    id = Column(Integer, primary_key=True, index=True)
    run_id = Column(Integer, ForeignKey("compliance_runs.id"))
    requirement_id = Column(Integer, ForeignKey("requirements.id"))
    status = Column(String)  # FULL, PARTIAL, NOT COMPLIANT, CANNOT VERIFY
    score = Column(Float)
    reasoning = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    run = relationship("ComplianceRun", back_populates="results")
    requirement = relationship("Requirement", back_populates="results")
    evidence = relationship("Evidence", back_populates="result", cascade="all, delete-orphan")


class Evidence(Base):
    __tablename__ = "evidence"

    id = Column(Integer, primary_key=True, index=True)
    result_id = Column(Integer, ForeignKey("compliance_results.id"))
    file_path = Column(String)
    code_snippet = Column(Text)
    line_numbers = Column(String, nullable=True)
    relevance_score = Column(Float, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    result = relationship("ComplianceResult", back_populates="evidence")