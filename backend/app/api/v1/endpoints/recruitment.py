from typing import Any, List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.api import deps
from app.crud import crud_recruitment
from app.schemas.recruitment import JobRead, JobCreate, JobUpdate, ApplicationRead, ApplicationCreate, InterviewRead, InterviewCreate
from app.models.user import User, UserRole
from app.models.recruitment import JobStatus, ApplicationStatus

router = APIRouter()

# HR Endpoints
@router.get("/jobs", response_model=List[JobRead])
def read_jobs(
    db: Session = Depends(deps.get_db),
    status: Optional[JobStatus] = None,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    return crud_recruitment.get_jobs(db, tenant_id=current_user.tenant_id, status=status)

@router.post("/jobs", response_model=JobRead)
def create_job(
    *,
    db: Session = Depends(deps.get_db),
    job_in: JobCreate,
    current_user: User = Depends(deps.RoleChecker([UserRole.SUPER_ADMIN, UserRole.HR_MANAGER])),
) -> Any:
    return crud_recruitment.create_job(db, obj_in=job_in, tenant_id=current_user.tenant_id)

@router.patch("/jobs/{id}", response_model=JobRead)
def update_job(
    *,
    db: Session = Depends(deps.get_db),
    id: int,
    job_in: JobUpdate,
    current_user: User = Depends(deps.RoleChecker([UserRole.SUPER_ADMIN, UserRole.HR_MANAGER])),
) -> Any:
    return crud_recruitment.update_job(db, job_id=id, obj_in=job_in, tenant_id=current_user.tenant_id)

@router.get("/applications", response_model=List[ApplicationRead])
def read_applications(
    db: Session = Depends(deps.get_db),
    job_id: Optional[int] = None,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    return crud_recruitment.get_applications(db, tenant_id=current_user.tenant_id, job_id=job_id)

@router.patch("/applications/{id}/status", response_model=ApplicationRead)
def update_application_status(
    *,
    db: Session = Depends(deps.get_db),
    id: int,
    status: ApplicationStatus,
    current_user: User = Depends(deps.RoleChecker([UserRole.SUPER_ADMIN, UserRole.HR_MANAGER])),
) -> Any:
    return crud_recruitment.update_application_status(db, application_id=id, status=status, tenant_id=current_user.tenant_id)

@router.post("/applications/{id}/interviews", response_model=InterviewRead)
def schedule_interview(
    *,
    db: Session = Depends(deps.get_db),
    id: int,
    interview_in: InterviewCreate,
    current_user: User = Depends(deps.RoleChecker([UserRole.SUPER_ADMIN, UserRole.HR_MANAGER])),
) -> Any:
    return crud_recruitment.create_interview(db, application_id=id, obj_in=interview_in)

# Public Endpoints
@router.post("/jobs/{id}/apply", response_model=ApplicationRead)
def apply_to_job(
    *,
    db: Session = Depends(deps.get_db),
    id: int,
    application_in: ApplicationCreate,
    tenant_id: int = Query(...) 
) -> Any:
    return crud_recruitment.create_application(db, job_id=id, obj_in=application_in, tenant_id=tenant_id)
