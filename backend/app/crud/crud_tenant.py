from sqlalchemy.orm import Session
from app.models.tenant import Tenant
from app.schemas.tenant import TenantCreate

def get_tenant_by_subdomain(db: Session, subdomain: str):
    return db.query(Tenant).filter(Tenant.subdomain == subdomain).first()

def create_tenant(db: Session, obj_in: TenantCreate):
    db_obj = Tenant(
        name=obj_in.name,
        subdomain=obj_in.subdomain
    )
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return db_obj
