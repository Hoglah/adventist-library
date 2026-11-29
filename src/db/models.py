import uuid
from datetime import UTC, datetime
from enum import Enum

import sqlalchemy.dialects.postgresql as pg
from sqlmodel import Column, Field, SQLModel


def utc_now() -> datetime:
    return datetime.now(UTC)


class UserRole(str, Enum):
    USER = "user"
    CONTRIBUTOR = "contributor"
    ADMIN = "admin"


class BookStatus(str, Enum):
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"


class User(SQLModel, table=True):
    __tablename__ = "users"

    uid: uuid.UUID = Field(
        sa_column=Column(pg.UUID, nullable=False, primary_key=True, default=uuid.uuid4)
    )
    email: str = Field(unique=True, index=True)
    full_name: str
    password_hash: str
    role: UserRole = Field(default=UserRole.USER)
    created_at: datetime = Field(
        default_factory=utc_now,
        sa_column=Column(pg.TIMESTAMP(timezone=True), nullable=False),
    )


class Book(SQLModel, table=True):
    __tablename__ = "books"

    uid: uuid.UUID = Field(
        sa_column=Column(pg.UUID, nullable=False, primary_key=True, default=uuid.uuid4)
    )
    title: str = Field(index=True)
    author: str = Field(index=True)
    category: str  # e.g., Spirit of Prophecy, Sabbath School, Health, History
    description: str | None = None
    file_path: str
    status: BookStatus = Field(default=BookStatus.PENDING)
    uploaded_by: uuid.UUID = Field(foreign_key="users.uid")
    created_at: datetime = Field(
        default_factory=utc_now,
        sa_column=Column(pg.TIMESTAMP(timezone=True), nullable=False),
    )
