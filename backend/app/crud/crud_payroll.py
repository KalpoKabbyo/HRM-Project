from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import date
from typing import Optional, List
from app.models.payroll import PayrollRecord
from app.models.employee import Employee
from app.models.attendance import Attendance
from app.schemas.payroll import PayrollCreate

OVERTIME_RATE = 1.5 # 1.5x basic hourly rate

def process_monthly_payroll(db: Session, tenant_id: int, month: int, year: int):
    # Fetch all active employees for the tenant
    employees = db.query(Employee).filter(Employee.tenant_id == tenant_id, Employee.is_active == True).all()
    
    processed_records = []
    for emp in employees:
        # Check if already processed
        existing = db.query(PayrollRecord).filter(
            PayrollRecord.employee_id == emp.id,
            PayrollRecord.month == month,
            PayrollRecord.year == year
        ).first()
        if existing: continue

        # Calculate Overtime Pay
        total_ot_hours = db.query(func.sum(Attendance.overtime_hours)).filter(
            Attendance.employee_id == emp.id,
            func.extract('month', Attendance.date) == month,
            func.extract('year', Attendance.date) == year
        ).scalar() or 0.0
        
        hourly_rate = emp.basic_salary / 160 # Assuming 160 standard hours/month
        ot_pay = round(total_ot_hours * hourly_rate * OVERTIME_RATE, 2)
        
        # Simple Tax calculation (10%)
        gross = emp.basic_salary + ot_pay
        tax = round(gross * 0.1, 2)
        net = gross - tax
        
        db_obj = PayrollRecord(
            tenant_id=tenant_id,
            employee_id=emp.id,
            month=month,
            year=year,
            basic_salary=emp.basic_salary,
            overtime_pay=ot_pay,
            tax_amount=tax,
            net_salary=net
        )
        db.add(db_obj)
        processed_records.append(db_obj)
        
    db.commit()
    return processed_records

def get_payroll_for_employee(db: Session, employee_id: int, tenant_id: int):
    return db.query(PayrollRecord).filter(
        PayrollRecord.employee_id == employee_id,
        PayrollRecord.tenant_id == tenant_id
    ).order_by(PayrollRecord.year.desc(), PayrollRecord.month.desc()).all()

def get_payroll_report(db: Session, tenant_id: int, month: int, year: int):
    return db.query(PayrollRecord, Employee.name.label("employee_name"))\
             .join(Employee, PayrollRecord.employee_id == Employee.id)\
             .filter(PayrollRecord.tenant_id == tenant_id, PayrollRecord.month == month, PayrollRecord.year == year).all()
