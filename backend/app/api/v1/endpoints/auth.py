from datetime import timedelta
from typing import Any
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from jose import jwt
from pydantic import ValidationError
from sqlalchemy.orm import Session

from app.api import deps
from app.core import security
from app.core.config import settings
from app.crud import crud_user, crud_tenant
from app.models.user import User, UserRole
from app.schemas.token import Token, TokenPayload
from app.schemas.user import UserCreate, User as UserSchema
from app.schemas.tenant import TenantCreate

router = APIRouter()

@router.post("/login", response_model=Token)
def login_access_token(
    db: Session = Depends(deps.get_db),
    form_data: OAuth2PasswordRequestForm = Depends()
) -> Any:
    """
    OAuth2 compatible token login, get an access token for future requests
    """
    user = crud_user.authenticate(
        db, email=form_data.username, password=form_data.password
    )
    if not user:
        raise HTTPException(status_code=400, detail="Incorrect email or password")
    elif not user.is_active:
        raise HTTPException(status_code=400, detail="Inactive user")
    
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = security.create_access_token(
        user.id, expires_delta=access_token_expires
    )
    refresh_token = security.create_refresh_token(user.id)
    
    # Update refresh token in DB
    crud_user.update_user_refresh_token(db, user, refresh_token)
    
    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
    }

@router.post("/register", response_model=Token)
def register_tenant(
    *,
    db: Session = Depends(deps.get_db),
    tenant_in: TenantCreate,
    user_in: UserCreate
) -> Any:
    """
    Register a new tenant and its super admin user.
    """
    # Check if tenant subdomain exists
    tenant = crud_tenant.get_tenant_by_subdomain(db, subdomain=tenant_in.subdomain)
    if tenant:
        raise HTTPException(
            status_code=400,
            detail="The tenant with this subdomain already exists in the system.",
        )
    
    # Check if user exists
    user = crud_user.get_user_by_email(db, email=user_in.email)
    if user:
        raise HTTPException(
            status_code=400,
            detail="The user with this email already exists in the system.",
        )
    
    # Create Tenant
    new_tenant = crud_tenant.create_tenant(db, obj_in=tenant_in)
    
    # Create User as SUPER_ADMIN
    user_in.tenant_id = new_tenant.id
    user_in.role = UserRole.SUPER_ADMIN
    new_user = crud_user.create_user(db, obj_in=user_in)
    
    # Generate tokens
    access_token = security.create_access_token(new_user.id)
    refresh_token = security.create_refresh_token(new_user.id)
    crud_user.update_user_refresh_token(db, new_user, refresh_token)
    
    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
    }

@router.post("/refresh", response_model=Token)
def refresh_token(
    db: Session = Depends(deps.get_db),
    refresh_token: str = Depends(deps.reusable_oauth2)
) -> Any:
    """
    Refresh access token.
    """
    try:
        payload = jwt.decode(
            refresh_token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM]
        )
        token_data = TokenPayload(**payload)
        if payload.get("type") != "refresh":
             raise HTTPException(status_code=400, detail="Invalid token type")
    except (jwt.JWTError, ValidationError):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Could not validate credentials",
        )
    
    user = db.query(User).filter(User.id == token_data.sub).first()
    if not user or user.refresh_token != refresh_token:
        raise HTTPException(status_code=400, detail="Invalid refresh token")
    
    access_token = security.create_access_token(user.id)
    new_refresh_token = security.create_refresh_token(user.id)
    
    crud_user.update_user_refresh_token(db, user, new_refresh_token)
    
    return {
        "access_token": access_token,
        "refresh_token": new_refresh_token,
        "token_type": "bearer",
    }

@router.post("/logout")
def logout(
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
) -> Any:
    """
    Logout current user.
    """
    crud_user.update_user_refresh_token(db, current_user, None)
    return {"msg": "Successfully logged out"}

@router.get("/me", response_model=UserSchema)
def read_user_me(
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Get current user.
    """
    return current_user
