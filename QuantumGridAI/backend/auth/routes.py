import secrets
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel, EmailStr, Field
from db.database import get_db
from models.models import User
from auth.jwt import get_password_hash, verify_password, create_access_token, get_current_user

router = APIRouter(prefix="/auth", tags=["auth"])


class RegisterRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    email: str = Field(..., max_length=100)
    password: str = Field(..., min_length=6, max_length=100)
    country: str = ""
    house_type: str = ""
    family_members: int = 1
    monthly_usage: float = 0.0
    electricity_tariff: float = 0.0
    power_backup: str = "No Backup"


class LoginRequest(BaseModel):
    email: str
    password: str


class ForgotPasswordRequest(BaseModel):
    email: str


class ProfileUpdateRequest(BaseModel):
    name: str = ""
    country: str = ""
    house_type: str = ""
    family_members: int = 1
    monthly_usage: float = 0.0
    electricity_tariff: float = 0.0
    power_backup: str = "No Backup"


class ChangePasswordRequest(BaseModel):
    old_password: str
    new_password: str = Field(..., min_length=6, max_length=100)


@router.post("/register")
def register(req: RegisterRequest, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == req.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    user = User(
        name=req.name,
        email=req.email,
        hashed_password=get_password_hash(req.password),
        country=req.country,
        house_type=req.house_type,
        family_members=req.family_members,
        monthly_usage=req.monthly_usage,
        electricity_tariff=req.electricity_tariff,
        power_backup=req.power_backup,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    token = create_access_token({"sub": str(user.id)})
    return {"token": token, "user": user_to_dict(user)}


@router.post("/login")
def login(req: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == req.email).first()
    if not user or not verify_password(req.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_access_token({"sub": str(user.id)})
    return {"token": token, "user": user_to_dict(user)}


@router.post("/forgot-password")
def forgot_password(req: ForgotPasswordRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == req.email).first()
    if not user:
        return {"message": "If the email exists, a reset link has been sent"}
    temp_password = secrets.token_urlsafe(12)
    user.hashed_password = get_password_hash(temp_password)
    db.commit()
    return {"message": "Temporary password sent to email", "temp_password": temp_password}


@router.get("/me")
def get_profile(current_user: User = Depends(get_current_user)):
    return {"user": user_to_dict(current_user)}


@router.put("/profile")
def update_profile(
    req: ProfileUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if req.name:
        current_user.name = req.name
    current_user.country = req.country or current_user.country
    current_user.house_type = req.house_type or current_user.house_type
    current_user.family_members = req.family_members or current_user.family_members
    current_user.monthly_usage = req.monthly_usage if req.monthly_usage > 0 else current_user.monthly_usage
    current_user.electricity_tariff = req.electricity_tariff if req.electricity_tariff > 0 else current_user.electricity_tariff
    current_user.power_backup = req.power_backup or current_user.power_backup
    current_user.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(current_user)
    return {"user": user_to_dict(current_user)}


@router.put("/change-password")
def change_password(
    req: ChangePasswordRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not verify_password(req.old_password, current_user.hashed_password):
        raise HTTPException(status_code=400, detail="Current password is incorrect")
    current_user.hashed_password = get_password_hash(req.new_password)
    current_user.updated_at = datetime.utcnow()
    db.commit()
    return {"message": "Password changed successfully"}


def user_to_dict(user: User):
    return {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "country": user.country,
        "house_type": user.house_type,
        "family_members": user.family_members,
        "monthly_usage": user.monthly_usage,
        "electricity_tariff": user.electricity_tariff,
        "power_backup": user.power_backup,
        "created_at": str(user.created_at) if user.created_at else "",
    }
