import uuid

from pydantic import BaseModel

from src.db.models import BookStatus


class BookUpdate(BaseModel):
    title: str | None = None
    author: str | None = None
    category: str | None = None
    description: str | None = None
    status: BookStatus | None = None


class BookRead(BaseModel):
    uid: uuid.UUID
    title: str
    author: str
    category: str
    description: str | None
    status: BookStatus
    uploaded_by: uuid.UUID
