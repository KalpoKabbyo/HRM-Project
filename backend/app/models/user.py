from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, DateTime, Enum
from sqlalchemy.orm import relationship
from app.db.session import Base
import enum

class UserRole(str, enum.Enum):
    SUPER_ADMIN = "SUPER_ADMIN"
    HR_MANAGER = "HR_MANAGER"
    DEPT_MANAGER = "DEPT_MANAGER"
    EMPLOYEE = "EMPLOYEE"

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String, index=True)
    role = Column(Enum(UserRole), default=UserRole.EMPLOYEE, nullable=False)
    is_active = Column(Boolean(), default=True)
    tenant_id = Column(Integer, ForeignKey("tenants.id"), nullable=False)
    
    refresh_token = Column(String, index=True, nullable=True)
    reset_token = Column(String, index=True, nullable=True)
    reset_token_expires = Column(DateTime, nullable=True)

    tenant = relationship("Tenant")
    employee = relationship("Employee", back_populates="user", uselist=False)
