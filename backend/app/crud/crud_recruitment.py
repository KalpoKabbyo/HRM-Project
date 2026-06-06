from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import Optional, List
from app.models.recruitment import JobPosting, Candidate, Application, ApplicationStatus, JobStatus, Interview
from app.schemas.recruitment import JobCreate, JobUpdate, ApplicationCreate, InterviewCreate

...

def create_interview(db: Session, application_id: int, obj_in: InterviewCreate):
    db_obj = Interview(
        **obj_in.model_dump(),
        application_id=application_id,
        status="SCHEDULED"
    )
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return db_obj

def get_jobs(db: Session, tenant_id: int, status: Optional[JobStatus] = None):
    query = db.query(JobPosting).filter(JobPosting.tenant_id == tenant_id)
    if status:
        query = query.filter(JobPosting.status == status)
    return query.order_by(JobPosting.created_at.desc()).all()

def create_job(db: Session, obj_in: JobCreate, tenant_id: int):
    db_obj = JobPosting(**obj_in.model_dump(), tenant_id=tenant_id)
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return db_obj

def update_job(db: Session, job_id: int, obj_in: JobUpdate, tenant_id: int):
    db_obj = db.query(JobPosting).filter(JobPosting.id == job_id, JobPosting.tenant_id == tenant_id).first()
    if db_obj:
        update_data = obj_in.model_dump(exclude_unset=True)
        for field in update_data:
            setattr(db_obj, field, update_data[field])
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
    return db_obj

def create_application(db: Session, job_id: int, obj_in: ApplicationCreate, tenant_id: int):
    # First, find or create candidate
    candidate = db.query(Candidate).filter(
        Candidate.email == obj_in.email, 
        Candidate.tenant_id == tenant_id
    ).first()
    
    if not candidate:
        candidate = Candidate(
            name=obj_in.name,
            email=obj_in.email,
            phone=obj_in.phone,
            resume_url=obj_in.resume_url,
            linked_in_url=obj_in.linked_in_url,
            tenant_id=tenant_id
        )
        db.add(candidate)
        db.flush() # Get candidate ID
        
    db_obj = Application(
        job_id=job_id,
        candidate_id=candidate.id,
        tenant_id=tenant_id,
        status=ApplicationStatus.APPLIED,
        notes=obj_in.notes
    )
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return db_obj

def get_applications(db: Session, tenant_id: int, job_id: Optional[int] = None):
    query = db.query(Application).filter(Application.tenant_id == tenant_id)
    if job_id:
        query = query.filter(Application.job_id == job_id)
    return query.order_by(Application.applied_at.desc()).all()

def update_application_status(db: Session, application_id: int, status: ApplicationStatus, tenant_id: int):
    db_obj = db.query(Application).filter(Application.id == application_id, Application.tenant_id == tenant_id).first()
    if db_obj:
        db_obj.status = status
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
    return db_obj
