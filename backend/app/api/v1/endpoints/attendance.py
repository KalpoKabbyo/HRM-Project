from typing import Any, List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from datetime import date, timedelta

from app.api import deps
from app.crud import crud_attendance, crud_employee
from app.schemas.attendance import AttendanceRead, AttendanceCreate, AttendanceUpdate
from app.models.user import User, UserRole
from app.models.employee import Employee

router = APIRouter()

@router.get("/me", response_model=List[AttendanceRead])
def read_my_attendance(
    db: Session = Depends(deps.get_db),
    month: int = Query(None),
    year: int = Query(None),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Get current user's attendance records.
    """
    if not current_user.employee:
        raise HTTPException(status_code=404, detail="Employee profile not found")
        
    today = date.today()
    target_month = month or today.month
    target_year = year or today.year
    
    start_date = date(target_year, target_month, 1)
    if target_month == 12:
        end_date = date(target_year + 1, 1, 1) - timedelta(days=1)
    else:
        end_date = date(target_year, target_month + 1, 1) - timedelta(days=1)
        
    return crud_attendance.get_attendance_for_employee(
        db, employee_id=employee.id, tenant_id=current_user.tenant_id, 
        start_date=start_date, end_date=end_date
    )

@router.get("/today", response_model=Optional[AttendanceRead])
def read_today_status(
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Get today's clock-in status.
    """
    if not current_user.employee:
        return None
    return crud_attendance.get_today_attendance(db, employee_id=current_user.employee.id, tenant_id=current_user.tenant_id)

@router.post("/clock-in", response_model=AttendanceRead)
def clock_in(
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Record clock-in time.
    """
    if not current_user.employee:
        raise HTTPException(status_code=404, detail="Employee profile not found")
        
    db_obj, error = crud_attendance.clock_in(db, employee_id=current_user.employee.id, tenant_id=current_user.tenant_id)
    if error:
        raise HTTPException(status_code=400, detail=error)
    return db_obj

@router.post("/clock-out", response_model=AttendanceRead)
def clock_out(
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Record clock-out time.
    """
    if not current_user.employee:
        raise HTTPException(status_code=404, detail="Employee profile not found")
        
    db_obj, error = crud_attendance.clock_out(db, employee_id=current_user.employee.id, tenant_id=current_user.tenant_id)
    if error:
        raise HTTPException(status_code=400, detail=error)
    return db_obj

@router.get("/daily", response_model=List[Any])
def read_daily_attendance(
    target_date: date = Query(date.today()),
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.RoleChecker([UserRole.SUPER_ADMIN, UserRole.HR_MANAGER])),
) -> Any:
    """
    (HR/Admin) View all attendance records for a specific day.
    """
    results = crud_attendance.get_daily_attendance(db, tenant_id=current_user.tenant_id, target_date=target_date)
    return [{"attendance": att, "employee_name": name} for att, name in results]
