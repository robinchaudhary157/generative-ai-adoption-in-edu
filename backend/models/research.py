from datetime import datetime, timezone
from typing import List
from uuid import uuid4

from pydantic import BaseModel, Field


class ResearchResponseCreate(BaseModel):
    respondent_role: str
    institution_type: str
    adoption_level: int = Field(ge=1, le=5)
    perceived_threats: List[str] = Field(min_length=1)
    km_training: int = Field(ge=1, le=5)
    km_guidelines: int = Field(ge=1, le=5)
    km_support: int = Field(ge=1, le=5)
    sustainability_access: int = Field(ge=1, le=5)
    sustainability_inclusion: int = Field(ge=1, le=5)
    sustainability_affordability: int = Field(ge=1, le=5)
    benefits: List[str] = Field(default_factory=list)
    concerns: List[str] = Field(default_factory=list)
    qualitative_feedback: str = Field(default="", max_length=1000)


class ResearchResponse(ResearchResponseCreate):
    id: str = Field(default_factory=lambda: str(uuid4()))
    submitted_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class SampleResetResponse(BaseModel):
    message: str
    count: int


class InstitutionSnapshotCreate(BaseModel):
    name: str = Field(min_length=1, max_length=80)
    institutions: List[str] = Field(min_length=2)


class InstitutionSnapshot(InstitutionSnapshotCreate):
    id: str = Field(default_factory=lambda: str(uuid4()))
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class PilotTaskUpdate(BaseModel):
    completed: bool


class PilotTask(BaseModel):
    id: str
    stage: str
    title: str
    description: str
    completed: bool = False
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))