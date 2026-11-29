from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession

from src.auth.schemas import UserCreate, UserLogin, UserRead
from src.auth.utils import create_access_token, generate_passwd_hash, verify_password
from src.db.main import get_session
from src.db.models import User

auth_router = APIRouter()

SessionDep = Annotated[AsyncSession, Depends(get_session)]


@auth_router.post(
    "/signup", response_model=UserRead, status_code=status.HTTP_201_CREATED
)
async def signup(user_data: UserCreate, session: SessionDep):
    statement = select(User).where(User.email == user_data.email)
    existing = (await session.exec(statement)).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    new_user = User(
        email=user_data.email,
        full_name=user_data.full_name,
        password_hash=generate_passwd_hash(user_data.password),
        role=user_data.role,
    )
    session.add(new_user)
    await session.commit()
    await session.refresh(new_user)
    return new_user


@auth_router.post("/login")
async def login(login_data: UserLogin, session: SessionDep):
    statement = select(User).where(User.email == login_data.email)
    user = (await session.exec(statement)).first()

    if not user or not verify_password(login_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials"
        )

    token = create_access_token(
        {"email": user.email, "uid": str(user.uid), "role": user.role}
    )
    return {
        "access_token": token,
        "user": {"email": user.email, "role": user.role, "full_name": user.full_name},
    }
