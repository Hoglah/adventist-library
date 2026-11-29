import uuid

from pydantic import BaseModel, EmailStr

from src.db.models import UserRole


class UserCreate(BaseModel):
    email: EmailStr
    full_name: str
    password: str
    role: UserRole = UserRole.USER


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserRead(BaseModel):
    uid: uuid.UUID
    email: EmailStr
    full_name: str
    role: UserRole
