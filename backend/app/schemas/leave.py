from typing import Optional, List
from pydantic import BaseModel
from datetime import date, datetime
from app.models.leave import LeaveType, LeaveStatus

class LeaveBase(BaseModel):
    leave_type: LeaveType
    start_date: date
    end_date: date
    reason: Optional[str] = None

class LeaveCreate(LeaveBase):
    pass

class LeaveUpdate(BaseModel):
    status: Optional[LeaveStatus] = None

class LeaveRead(LeaveBase):
    id: int
    employee_id: int
    status: LeaveStatus
    employee_name: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class LeaveBalance(BaseModel):
    annual: int
    sick: int
    used_annual: int
    used_sick: int
