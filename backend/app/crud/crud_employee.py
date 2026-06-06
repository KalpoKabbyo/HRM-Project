from sqlalchemy.orm import Session
from sqlalchemy import or_
from typing import Optional, List
from app.models.employee import Employee, EmployeeStatus
from app.models.department import Department
from app.schemas.employee import EmployeeCreate, EmployeeUpdate

def get_employees(
    db: Session, 
    tenant_id: int, 
    skip: int = 0, 
    limit: int = 100,
    search: Optional[str] = None,
    department_id: Optional[int] = None,
    status: Optional[EmployeeStatus] = None
):
    query = db.query(Employee, Department.name.label("department_name"))\
              .outerjoin(Department, Employee.department_id == Department.id)\
              .filter(Employee.tenant_id == tenant_id)
    
    if search:
        search_filter = or_(
            Employee.name.ilike(f"%{search}%"),
            Employee.emp_id.ilike(f"%{search}%"),
            Employee.email.ilike(f"%{search}%")
        )
        query = query.filter(search_filter)
    
    if department_id:
        query = query.filter(Employee.department_id == department_id)
    
    if status:
        query = query.filter(Employee.status == status)
        
    results = query.offset(skip).limit(limit).all()
    
    employees = []
    for emp, dept_name in results:
        emp_data = emp.__dict__
        emp_data["department_name"] = dept_name
        employees.append(emp_data)
    return employees

def get_employee(db: Session, emp_db_id: int, tenant_id: int):
    return db.query(Employee).filter(
        Employee.id == emp_db_id, 
        Employee.tenant_id == tenant_id
    ).first()

def create_employee(db: Session, obj_in: EmployeeCreate, tenant_id: int):
    db_obj = Employee(
        **obj_in.model_dump(),
        tenant_id=tenant_id
    )
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return db_obj

def update_employee(db: Session, db_obj: Employee, obj_in: EmployeeUpdate):
    update_data = obj_in.model_dump(exclude_unset=True)
    for field in update_data:
        setattr(db_obj, field, update_data[field])
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return db_obj

from app.models.recruitment import JobPosting, JobStatus

def delete_employee(db: Session, emp_db_id: int, tenant_id: int):
    db_obj = get_employee(db, emp_db_id, tenant_id)
    if db_obj:
        # Create a draft job posting for the position
        new_job = JobPosting(
            title=f"Replacement: {db_obj.position}",
            description=f"Automated post to find replacement for {db_obj.name} in {db_obj.department_name or 'their department'}.",
            department_id=db_obj.department_id,
            location="To be specified",
            status=JobStatus.DRAFT,
            tenant_id=tenant_id
        )
        db.add(new_job)
        db.delete(db_obj)
        db.commit()
    return db_obj
