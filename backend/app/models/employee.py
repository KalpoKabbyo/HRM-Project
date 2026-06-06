from sqlalchemy import Column, Integer, String, ForeignKey, Date, Enum, Float
from sqlalchemy.orm import relationship
from app.db.session import Base
import enum

class EmployeeStatus(str, enum.Enum):
    ACTIVE = "ACTIVE"
    INACTIVE = "INACTIVE"
    ON_LEAVE = "ON_LEAVE"

class Employee(Base):
    __tablename__ = "employees"

    id = Column(Integer, primary_key=True, index=True)
    tenant_id = Column(Integer, ForeignKey("tenants.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    emp_id = Column(String, index=True, nullable=False) # e.g. EMP001
    name = Column(String, index=True, nullable=False)
    age = Column(Integer)
    email = Column(String, index=True)
    phone = Column(String)
    department_id = Column(Integer, ForeignKey("departments.id"), nullable=True)
    position = Column(String)
    basic_salary = Column(Float)
    status = Column(Enum(EmployeeStatus), default=EmployeeStatus.ACTIVE)
    join_date = Column(Date)

    tenant = relationship("Tenant")
    user = relationship("User", back_populates="employee")
    department = relationship("Department", foreign_keys=[department_id], back_populates="employees")
