from sqlalchemy.orm import Session
from sqlalchemy import func
from app.models.department import Department
from app.models.employee import Employee
from app.schemas.department import DepartmentCreate, DepartmentUpdate

def get_departments(db: Session, tenant_id: int):
    # Query departments and count employees using a subquery or join
    results = db.query(
        Department,
        func.count(Employee.id).label("employee_count")
    ).outerjoin(Employee, Department.id == Employee.department_id)\
     .filter(Department.tenant_id == tenant_id)\
     .group_by(Department.id).all()
    
    departments = []
    for dept, count in results:
        dept_data = dept.__dict__
        dept_data["employee_count"] = count
        departments.append(dept_data)
    return departments

def get_department(db: Session, dept_id: int, tenant_id: int):
    return db.query(Department).filter(
        Department.id == dept_id, 
        Department.tenant_id == tenant_id
    ).first()

def create_department(db: Session, obj_in: DepartmentCreate, tenant_id: int):
    db_obj = Department(
        name=obj_in.name,
        description=obj_in.description,
        manager_id=obj_in.manager_id,
        tenant_id=tenant_id
    )
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return db_obj

def update_department(db: Session, db_obj: Department, obj_in: DepartmentUpdate):
    update_data = obj_in.model_dump(exclude_unset=True)
    for field in update_data:
        setattr(db_obj, field, update_data[field])
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return db_obj

def delete_department(db: Session, dept_id: int, tenant_id: int):
    db_obj = get_department(db, dept_id, tenant_id)
    if db_obj:
        db.delete(db_obj)
        db.commit()
    return db_obj
