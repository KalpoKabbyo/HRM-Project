from typing import Optional
from pydantic import BaseModel

class TenantBase(BaseModel):
    name: Optional[str] = None
    subdomain: Optional[str] = None

class TenantCreate(TenantBase):
    name: str
    subdomain: str

class TenantUpdate(TenantBase):
    pass

class TenantInDBBase(TenantBase):
    id: int

    class Config:
        from_attributes = True

class Tenant(TenantInDBBase):
    pass
