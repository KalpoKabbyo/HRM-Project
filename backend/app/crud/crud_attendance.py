from sqlalchemy.orm import Session
from sqlalchemy import func, and_
from datetime import datetime, date, time, timedelta
from typing import Optional, List
from app.models.attendance import Attendance, AttendanceStatus
from app.models.employee import Employee

# Constants for business logic (could be moved to tenant settings later)
SHIFT_START_TIME = time(9, 0) # 09:00 AM
GRACE_PERIOD_MINUTES = 15
STANDARD_WORK_HOURS = 8.0

def get_attendance_for_employee(db: Session, employee_id: int, tenant_id: int, start_date: date, end_date: date):
    return db.query(Attendance).filter(
        Attendance.employee_id == employee_id,
        Attendance.tenant_id == tenant_id,
        Attendance.date >= start_date,
        Attendance.date <= end_date
    ).order_by(Attendance.date.desc()).all()

def get_daily_attendance(db: Session, tenant_id: int, target_date: date):
    return db.query(Attendance, Employee.name.label("employee_name"))\
             .join(Employee, Attendance.employee_id == Employee.id)\
             .filter(Attendance.tenant_id == tenant_id, Attendance.date == target_date).all()

def get_today_attendance(db: Session, employee_id: int, tenant_id: int):
    today = date.today()
    return db.query(Attendance).filter(
        Attendance.employee_id == employee_id,
        Attendance.tenant_id == tenant_id,
        Attendance.date == today
    ).first()

def clock_in(db: Session, employee_id: int, tenant_id: int):
    today = date.today()
    now = datetime.now()
    
    # Check if already clocked in today
    db_obj = get_today_attendance(db, employee_id, tenant_id)
    if db_obj:
        return db_obj, "Already clocked in today"
    
    # Detect late arrival
    status = AttendanceStatus.PRESENT
    shift_start_dt = datetime.combine(today, SHIFT_START_TIME)
    grace_period_dt = shift_start_dt + timedelta(minutes=GRACE_PERIOD_MINUTES)
    
    if now > grace_period_dt:
        status = AttendanceStatus.LATE
        
    db_obj = Attendance(
        employee_id=employee_id,
        tenant_id=tenant_id,
        date=today,
        check_in=now,
        status=status
    )
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return db_obj, None

def clock_out(db: Session, employee_id: int, tenant_id: int):
    db_obj = get_today_attendance(db, employee_id, tenant_id)
    if not db_obj:
        return None, "Not clocked in today"
    if db_obj.check_out:
        return db_obj, "Already clocked out today"
    
    now = datetime.now()
    db_obj.check_out = now
    
    # Calculate hours
    if db_obj.check_in:
        duration = now - db_obj.check_in
        hours = duration.total_seconds() / 3600
        db_obj.work_hours = round(hours, 2)
        
        if hours > STANDARD_WORK_HOURS:
            db_obj.overtime_hours = round(hours - STANDARD_WORK_HOURS, 2)
            
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return db_obj, None

def get_attendance_report(db: Session, tenant_id: int, start_date: date, end_date: date):
    # This is a complex aggregation, simplified for this version
    results = db.query(
        Employee.id,
        Employee.name,
        func.count(Attendance.id).label("total_days"),
        func.sum(Attendance.work_hours).label("total_work_hours"),
        func.sum(Attendance.overtime_hours).label("total_overtime_hours")
    ).join(Attendance, Employee.id == Attendance.employee_id)\
     .filter(Employee.tenant_id == tenant_id, Attendance.date >= start_date, Attendance.date <= end_date)\
     .group_by(Employee.id).all()
     
    return results
