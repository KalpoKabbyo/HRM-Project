from typing import Any, List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.api import deps
from app.crud import crud_employee
from app.schemas.employee import EmployeeCreate, EmployeeUpdate, EmployeeRead
from app.models.user import User, UserRole
from app.models.employee import EmployeeStatus

router = APIRouter()

@router.get("/", response_model=List[EmployeeRead])
def read_employees(
    db: Session = Depends(deps.get_db),
    skip: int = 0,
    limit: int = 100,
    search: Optional[str] = None,
    department_id: Optional[int] = None,
    status: Optional[EmployeeStatus] = None,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Retrieve employees for the tenant.
    """
    return crud_employee.get_employees(
        db, 
        tenant_id=current_user.tenant_id,
        skip=skip,
        limit=limit,
        search=search,
        department_id=department_id,
        status=status
    )

@router.post("/", response_model=EmployeeRead)
def create_employee(
    *,
    db: Session = Depends(deps.get_db),
    employee_in: EmployeeCreate,
    current_user: User = Depends(deps.RoleChecker([UserRole.SUPER_ADMIN, UserRole.HR_MANAGER])),
) -> Any:
    """
    Create new employee.
    """
    return crud_employee.create_employee(
        db, obj_in=employee_in, tenant_id=current_user.tenant_id
    )

@router.get("/{id}", response_model=EmployeeRead)
def read_employee(
    *,
    db: Session = Depends(deps.get_db),
    id: int,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Get employee by ID.
    """
    employee = crud_employee.get_employee(db, emp_db_id=id, tenant_id=current_user.tenant_id)
    if not employee:
        raise HTTPException(status_code=404, detail="Employee not found")
    return employee

@router.patch("/{id}", response_model=EmployeeRead)
def update_employee(
    *,
    db: Session = Depends(deps.get_db),
    id: int,
    employee_in: EmployeeUpdate,
    current_user: User = Depends(deps.RoleChecker([UserRole.SUPER_ADMIN, UserRole.HR_MANAGER])),
) -> Any:
    """
    Update an employee.
    """
    employee = crud_employee.get_employee(db, emp_db_id=id, tenant_id=current_user.tenant_id)
    if not employee:
        raise HTTPException(status_code=404, detail="Employee not found")
    return crud_employee.update_employee(db, db_obj=employee, obj_in=employee_in)

@router.delete("/{id}")
def delete_employee(
    *,
    db: Session = Depends(deps.get_db),
    id: int,
    current_user: User = Depends(deps.RoleChecker([UserRole.SUPER_ADMIN, UserRole.HR_MANAGER])),
) -> Any:
    """
    Delete an employee.
    """
    employee = crud_employee.get_employee(db, emp_db_id=id, tenant_id=current_user.tenant_id)
    if not employee:
        raise HTTPException(status_code=404, detail="Employee not found")
    crud_employee.delete_employee(db, emp_db_id=id, tenant_id=current_user.tenant_id)
    return {"msg": "Employee deleted"}
