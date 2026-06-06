from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import date
from typing import Optional, List
from app.models.leave import LeaveRequest, LeaveStatus, LeaveType
from app.models.employee import Employee
from app.schemas.leave import LeaveCreate

def get_leaves_for_employee(db: Session, employee_id: int, tenant_id: int):
    return db.query(LeaveRequest).filter(
        LeaveRequest.employee_id == employee_id,
        LeaveRequest.tenant_id == tenant_id
    ).order_by(LeaveRequest.created_at.desc()).all()

def get_pending_leaves(db: Session, tenant_id: int):
    return db.query(LeaveRequest, Employee.name.label("employee_name"))\
             .join(Employee, LeaveRequest.employee_id == Employee.id)\
             .filter(LeaveRequest.tenant_id == tenant_id, LeaveRequest.status == LeaveStatus.PENDING).all()

def create_leave_request(db: Session, obj_in: LeaveCreate, employee_id: int, tenant_id: int):
    db_obj = LeaveRequest(
        **obj_in.model_dump(),
        employee_id=employee_id,
        tenant_id=tenant_id,
        status=LeaveStatus.PENDING
    )
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return db_obj

def update_leave_status(db: Session, leave_id: int, status: LeaveStatus, approver_id: int, tenant_id: int):
    db_obj = db.query(LeaveRequest).filter(
        LeaveRequest.id == leave_id, 
        LeaveRequest.tenant_id == tenant_id
    ).first()
    if db_obj:
        db_obj.status = status
        db_obj.approved_by = approver_id
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
    return db_obj

def get_leave_balance(db: Session, employee_id: int, tenant_id: int):
    # Standard allowance: 20 Annual, 10 Sick (simplified)
    results = db.query(
        LeaveRequest.leave_type,
        func.sum(func.datediff(LeaveRequest.end_date, LeaveRequest.start_date) + 1)
    ).filter(
        LeaveRequest.employee_id == employee_id,
        LeaveRequest.tenant_id == tenant_id,
        LeaveRequest.status == LeaveStatus.APPROVED
    ).group_by(LeaveRequest.leave_type).all()
    
    balance = {"annual": 20, "sick": 10, "used_annual": 0, "used_sick": 0}
    for l_type, days in results:
        if l_type == LeaveType.ANNUAL: balance["used_annual"] = int(days)
        if l_type == LeaveType.SICK: balance["used_sick"] = int(days)
    
    return balance
