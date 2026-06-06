from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api import deps
from app.crud import crud_department
from app.schemas.department import DepartmentCreate, DepartmentUpdate, DepartmentRead
from app.models.user import User, UserRole

router = APIRouter()

@router.get("/", response_model=List[DepartmentRead])
def read_departments(
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Retrieve departments for the tenant.
    """
    return crud_department.get_departments(db, tenant_id=current_user.tenant_id)

@router.post("/", response_model=DepartmentRead)
def create_department(
    *,
    db: Session = Depends(deps.get_db),
    department_in: DepartmentCreate,
    current_user: User = Depends(deps.RoleChecker([UserRole.SUPER_ADMIN, UserRole.HR_MANAGER])),
) -> Any:
    """
    Create new department.
    """
    return crud_department.create_department(
        db, obj_in=department_in, tenant_id=current_user.tenant_id
    )

@router.patch("/{id}", response_model=DepartmentRead)
def update_department(
    *,
    db: Session = Depends(deps.get_db),
    id: int,
    department_in: DepartmentUpdate,
    current_user: User = Depends(deps.RoleChecker([UserRole.SUPER_ADMIN, UserRole.HR_MANAGER])),
) -> Any:
    """
    Update a department.
    """
    department = crud_department.get_department(db, dept_id=id, tenant_id=current_user.tenant_id)
    if not department:
        raise HTTPException(status_code=404, detail="Department not found")
    return crud_department.update_department(db, db_obj=department, obj_in=department_in)

@router.delete("/{id}")
def delete_department(
    *,
    db: Session = Depends(deps.get_db),
    id: int,
    current_user: User = Depends(deps.RoleChecker([UserRole.SUPER_ADMIN, UserRole.HR_MANAGER])),
) -> Any:
    """
    Delete a department.
    """
    # Check if department exists
    department = crud_department.get_department(db, dept_id=id, tenant_id=current_user.tenant_id)
    if not department:
        raise HTTPException(status_code=404, detail="Department not found")
    
    # Check if department has employees before deleting
    if len(department.employees) > 0:
        raise HTTPException(
            status_code=400, 
            detail="Cannot delete department with assigned employees"
        )
        
    crud_department.delete_department(db, dept_id=id, tenant_id=current_user.tenant_id)
    return {"msg": "Department deleted"}
