from typing import Optional, List
from pydantic import BaseModel
from datetime import datetime, date
from app.models.attendance import AttendanceStatus

class AttendanceBase(BaseModel):
    date: date
    check_in: Optional[datetime] = None
    check_out: Optional[datetime] = None
    status: Optional[AttendanceStatus] = AttendanceStatus.PRESENT
    work_hours: Optional[float] = 0.0
    overtime_hours: Optional[float] = 0.0
    notes: Optional[str] = None

class AttendanceCreate(AttendanceBase):
    employee_id: int

class AttendanceUpdate(BaseModel):
    check_in: Optional[datetime] = None
    check_out: Optional[datetime] = None
    status: Optional[AttendanceStatus] = None
    work_hours: Optional[float] = None
    overtime_hours: Optional[float] = None
    notes: Optional[str] = None

class AttendanceRead(AttendanceBase):
    id: int
    employee_id: int
    employee_name: Optional[str] = None

    class Config:
        from_attributes = True

class AttendanceReport(BaseModel):
    employee_id: int
    employee_name: str
    total_days: int
    present_days: int
    absent_days: int
    late_days: int
    total_work_hours: float
    total_overtime_hours: float
