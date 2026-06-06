from typing import Any, List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from datetime import date

from app.api import deps
from app.crud import crud_payroll
from app.schemas.payroll import PayrollRead, PayrollCreate
from app.models.user import User, UserRole

router = APIRouter()

@router.post("/process", response_model=List[PayrollRead])
def process_payroll(
    *,
    db: Session = Depends(deps.get_db),
    payroll_in: PayrollCreate,
    current_user: User = Depends(deps.RoleChecker([UserRole.SUPER_ADMIN, UserRole.HR_MANAGER])),
) -> Any:
    """
    Generate payroll for all active employees for a specific month.
    """
    return crud_payroll.process_monthly_payroll(
        db, tenant_id=current_user.tenant_id, 
        month=payroll_in.month, year=payroll_in.year
    )

@router.get("/me", response_model=List[PayrollRead])
def read_my_payslips(
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Get personal payslip history.
    """
    if not current_user.employee:
        raise HTTPException(status_code=404, detail="Employee profile not found")
    return crud_payroll.get_payroll_for_employee(
        db, employee_id=current_user.employee.id, tenant_id=current_user.tenant_id
    )

@router.get("/report", response_model=List[Any])
def read_payroll_report(
    month: int = Query(...),
    year: int = Query(...),
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.RoleChecker([UserRole.SUPER_ADMIN, UserRole.HR_MANAGER])),
) -> Any:
    """
    (HR/Admin) Get payroll summary for a specific month.
    """
    results = crud_payroll.get_payroll_report(
        db, tenant_id=current_user.tenant_id, month=month, year=year
    )
    return [{"payroll": p, "employee_name": name} for p, name in results]
