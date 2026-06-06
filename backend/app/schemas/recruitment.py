from typing import Optional, List
from pydantic import BaseModel, EmailStr
from datetime import datetime
from app.models.recruitment import JobStatus, ApplicationStatus, InterviewType

# Job Posting Schemas
class JobBase(BaseModel):
    title: str
    description: str
    requirements: Optional[str] = None
    department_id: Optional[int] = None
    location: Optional[str] = None
    salary_range: Optional[str] = None
    status: Optional[JobStatus] = JobStatus.DRAFT

class JobCreate(JobBase):
    pass

class JobUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    requirements: Optional[str] = None
    department_id: Optional[int] = None
    location: Optional[str] = None
    salary_range: Optional[str] = None
    status: Optional[JobStatus] = None

class JobRead(JobBase):
    id: int
    created_at: datetime
    application_count: int = 0

    class Config:
        from_attributes = True

# Candidate Schemas
class CandidateBase(BaseModel):
    name: str
    email: EmailStr
    phone: Optional[str] = None
    resume_url: Optional[str] = None
    linked_in_url: Optional[str] = None

class CandidateCreate(CandidateBase):
    pass

class CandidateRead(CandidateBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

# Application Schemas
class ApplicationCreate(BaseModel):
    name: str
    email: EmailStr
    phone: Optional[str] = None
    resume_url: Optional[str] = None
    linked_in_url: Optional[str] = None
    notes: Optional[str] = None

class ApplicationRead(BaseModel):
    id: int
    job_id: int
    candidate_id: int
    status: ApplicationStatus
    notes: Optional[str] = None
    applied_at: datetime
    candidate: CandidateRead
    job_title: Optional[str] = None

    class Config:
        from_attributes = True

# Interview Schemas
class InterviewBase(BaseModel):
    scheduled_at: datetime
    type: InterviewType = InterviewType.TECHNICAL
    interviewer_id: int

class InterviewCreate(InterviewBase):
    pass

class InterviewRead(InterviewBase):
    id: int
    feedback: Optional[str] = None
    status: str

    class Config:
        from_attributes = True
