from typing import Any, List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from datetime import date

from app.api import deps
from app.crud import crud_leave, crud_employee
from app.schemas.leave import LeaveRead, LeaveCreate, LeaveUpdate, LeaveBalance
from app.models.user import User, UserRole
from app.models.employee import Employee
from app.models.leave import LeaveStatus

router = APIRouter()

@router.get("/me", response_model=List[LeaveRead])
def read_my_leaves(
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Get current user's leave requests.
    """
    if not current_user.employee:
        raise HTTPException(status_code=404, detail="Employee profile not found")
    return crud_leave.get_leaves_for_employee(db, employee_id=current_user.employee.id, tenant_id=current_user.tenant_id)

@router.get("/me/balance", response_model=LeaveBalance)
def read_my_leave_balance(
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Get current user's leave balance.
    """
    if not current_user.employee:
        raise HTTPException(status_code=404, detail="Employee profile not found")
    return crud_leave.get_leave_balance(db, employee_id=current_user.employee.id, tenant_id=current_user.tenant_id)

@router.post("/", response_model=LeaveRead)
def create_leave_request(
    *,
    db: Session = Depends(deps.get_db),
    leave_in: LeaveCreate,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Submit a new leave request.
    """
    if not current_user.employee:
        raise HTTPException(status_code=404, detail="Employee profile not found")
    return crud_leave.create_leave_request(
        db, obj_in=leave_in, employee_id=current_user.employee.id, tenant_id=current_user.tenant_id
    )

@router.get("/pending", response_model=List[Any])
def read_pending_leaves(
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.RoleChecker([UserRole.SUPER_ADMIN, UserRole.HR_MANAGER, UserRole.DEPT_MANAGER])),
) -> Any:
    """
    (Manager/HR) View all pending leave requests.
    """
    results = crud_leave.get_pending_leaves(db, tenant_id=current_user.tenant_id)
    return [{"leave": l, "employee_name": name} for l, name in results]

@router.patch("/{id}/status", response_model=LeaveRead)
def update_leave_status(
    *,
    db: Session = Depends(deps.get_db),
    id: int,
    status_in: LeaveUpdate,
    current_user: User = Depends(deps.RoleChecker([UserRole.SUPER_ADMIN, UserRole.HR_MANAGER, UserRole.DEPT_MANAGER])),
) -> Any:
    """
    Approve or reject a leave request.
    """
    leave = crud_leave.update_leave_status(
        db, leave_id=id, status=status_in.status, 
        approver_id=current_user.id, tenant_id=current_user.tenant_id
    )
    if not leave:
        raise HTTPException(status_code=404, detail="Leave request not found")
    return leave
