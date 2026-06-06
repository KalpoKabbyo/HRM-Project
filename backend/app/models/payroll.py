from sqlalchemy import Column, Integer, String, ForeignKey, Float, DateTime, Boolean, func
from sqlalchemy.orm import relationship
from app.db.session import Base

class PayrollRecord(Base):
    __tablename__ = "payroll_records"

    id = Column(Integer, primary_key=True, index=True)
    tenant_id = Column(Integer, ForeignKey("tenants.id"), nullable=False)
    employee_id = Column(Integer, ForeignKey("employees.id"), nullable=False)
    month = Column(Integer, nullable=False)
    year = Column(Integer, nullable=False)
    
    basic_salary = Column(Float, nullable=False)
    overtime_pay = Column(Float, default=0.0)
    bonus = Column(Float, default=0.0)
    deductions = Column(Float, default=0.0)
    tax_amount = Column(Float, default=0.0)
    net_salary = Column(Float, nullable=False)
    
    is_paid = Column(Boolean, default=False)
    processed_at = Column(DateTime, server_default=func.now())

    tenant = relationship("Tenant")
    employee = relationship("Employee")
