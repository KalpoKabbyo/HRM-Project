from typing import Optional, List
from pydantic import BaseModel, EmailStr
from datetime import date
from app.models.employee import EmployeeStatus

class EmployeeBase(BaseModel):
    emp_id: str
    name: str
    age: Optional[int] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    department_id: Optional[int] = None
    position: Optional[str] = None
    basic_salary: Optional[float] = None
    status: Optional[EmployeeStatus] = EmployeeStatus.ACTIVE
    join_date: Optional[date] = None

class EmployeeCreate(EmployeeBase):
    pass

class EmployeeUpdate(BaseModel):
    name: Optional[str] = None
    age: Optional[int] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    department_id: Optional[int] = None
    position: Optional[str] = None
    basic_salary: Optional[float] = None
    status: Optional[EmployeeStatus] = None
    join_date: Optional[date] = None

class EmployeeRead(EmployeeBase):
    id: int
    department_name: Optional[str] = None

    class Config:
        from_attributes = True
