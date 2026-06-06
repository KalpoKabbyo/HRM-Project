from typing import Optional, List
from pydantic import BaseModel
from datetime import datetime

class PayrollBase(BaseModel):
    employee_id: int
    month: int
    year: int
    basic_salary: float
    overtime_pay: float = 0.0
    bonus: float = 0.0
    deductions: float = 0.0
    tax_amount: float = 0.0
    net_salary: float

class PayrollCreate(BaseModel):
    month: int
    year: int

class PayrollRead(PayrollBase):
    id: int
    is_paid: bool
    processed_at: datetime
    employee_name: Optional[str] = None

    class Config:
        from_attributes = True
