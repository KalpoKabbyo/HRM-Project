from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, Date, Enum, Float
from sqlalchemy.orm import relationship
from app.db.session import Base
import enum

class AttendanceStatus(str, enum.Enum):
    PRESENT = "PRESENT"
    ABSENT = "ABSENT"
    LATE = "LATE"
    HALF_DAY = "HALF_DAY"
    ON_LEAVE = "ON_LEAVE"

class Attendance(Base):
    __tablename__ = "attendance"

    id = Column(Integer, primary_key=True, index=True)
    tenant_id = Column(Integer, ForeignKey("tenants.id"), nullable=False)
    employee_id = Column(Integer, ForeignKey("employees.id"), nullable=False)
    date = Column(Date, index=True, nullable=False)
    check_in = Column(DateTime, nullable=True)
    check_out = Column(DateTime, nullable=True)
    status = Column(Enum(AttendanceStatus), default=AttendanceStatus.PRESENT)
    work_hours = Column(Float, default=0.0)
    overtime_hours = Column(Float, default=0.0)
    notes = Column(String, nullable=True)

    tenant = relationship("Tenant")
    employee = relationship("Employee")
