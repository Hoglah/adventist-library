import os
import uuid
from typing import Annotated

import anyio
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from fastapi.responses import FileResponse
from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession

from src.auth.dependencies import RoleChecker
from src.books.schemas import BookRead, BookUpdate
from src.db.main import get_session
from src.db.models import Book, BookStatus, User, UserRole

book_router = APIRouter()
UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

admin_only = RoleChecker([UserRole.ADMIN])
contributor_or_admin = RoleChecker([UserRole.CONTRIBUTOR, UserRole.ADMIN])

SessionDep = Annotated[AsyncSession, Depends(get_session)]
AdminDep = Annotated[User, Depends(admin_only)]
ContributorDep = Annotated[User, Depends(contributor_or_admin)]


# 1. PUBLIC: View all APPROVED books
@book_router.get("/", response_model=list[BookRead])
async def get_approved_books(session: SessionDep):
    statement = select(Book).where(Book.status == BookStatus.APPROVED)
    result = await session.exec(statement)
    return result.all()


# 2. PUBLIC: Download an APPROVED book
@book_router.get("/{book_uid}/download")
async def download_book(book_uid: uuid.UUID, session: SessionDep):
    book = await session.get(Book, book_uid)
    if not book or book.status != BookStatus.APPROVED:
        raise HTTPException(
            status_code=404, detail="Book not found or not yet approved"
        )
    if not await anyio.Path(book.file_path).exists():
        raise HTTPException(status_code=404, detail="File missing on server")

    return FileResponse(
        path=book.file_path, filename=f"{book.title}.pdf", media_type="application/pdf"
    )


# 3. CONTRIBUTOR / ADMIN: Upload a book (Defaults to PENDING unless Admin)
@book_router.post("/", response_model=BookRead, status_code=status.HTTP_201_CREATED)
async def upload_book(
    title: Annotated[str, Form(...)],
    author: Annotated[str, Form(...)],
    category: Annotated[str, Form(...)],
    file: Annotated[UploadFile, File(...)],
    current_user: ContributorDep,
    session: SessionDep,
    description: Annotated[str | None, Form()] = None,
):
    file_ext = os.path.splitext(file.filename or "")[1]
    safe_filename = f"{uuid.uuid4()}{file_ext}"
    file_path = os.path.join(UPLOAD_DIR, safe_filename)

    # Non-blocking async file write (Ruff ASYNC230 compliant)
    content = await file.read()
    await anyio.Path(file_path).write_bytes(content)

    initial_status = (
        BookStatus.APPROVED
        if current_user.role == UserRole.ADMIN
        else BookStatus.PENDING
    )

    new_book = Book(
        title=title,
        author=author,
        category=category,
        description=description,
        file_path=file_path,
        status=initial_status,
        uploaded_by=current_user.uid,
    )
    session.add(new_book)
    await session.commit()
    await session.refresh(new_book)
    return new_book


# 4. ADMIN ONLY: View all PENDING books
@book_router.get("/pending", response_model=list[BookRead])
async def get_pending_books(
    current_user: AdminDep,
    session: SessionDep,
):
    statement = select(Book).where(Book.status == BookStatus.PENDING)
    result = await session.exec(statement)
    return result.all()


# 5. ADMIN ONLY: Approve a book
@book_router.patch("/{book_uid}/approve", response_model=BookRead)
async def approve_book(
    book_uid: uuid.UUID,
    current_user: AdminDep,
    session: SessionDep,
):
    book = await session.get(Book, book_uid)
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")

    book.status = BookStatus.APPROVED
    session.add(book)
    await session.commit()
    await session.refresh(book)
    return book


# 6. ADMIN ONLY: Update book metadata
@book_router.put("/{book_uid}", response_model=BookRead)
async def update_book(
    book_uid: uuid.UUID,
    update_data: BookUpdate,
    current_user: AdminDep,
    session: SessionDep,
):
    book = await session.get(Book, book_uid)
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")

    for key, value in update_data.model_dump(exclude_unset=True).items():
        setattr(book, key, value)

    session.add(book)
    await session.commit()
    await session.refresh(book)
    return book


# 7. ADMIN ONLY: Delete a book and its file
@book_router.delete("/{book_uid}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_book(
    book_uid: uuid.UUID,
    current_user: AdminDep,
    session: SessionDep,
):
    book = await session.get(Book, book_uid)
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")

    async_file = anyio.Path(book.file_path)
    if await async_file.exists():
        await async_file.unlink()

    await session.delete(book)
    await session.commit()


# PUBLIC: Stream an APPROVED book inline for in-browser reading
@book_router.get("/{book_uid}/view")
async def view_book(book_uid: uuid.UUID, session: SessionDep):
    book = await session.get(Book, book_uid)
    if not book or book.status != BookStatus.APPROVED:
        raise HTTPException(
            status_code=404, detail="Book not found or not yet approved"
        )
    if not await anyio.Path(book.file_path).exists():
        raise HTTPException(status_code=404, detail="File missing on server")

    return FileResponse(
        path=book.file_path,
        media_type="application/pdf",
        content_disposition_type="inline",
    )


# ADMIN ONLY: Preview ANY book (including PENDING submissions) before approving
@book_router.get("/{book_uid}/admin-preview")
async def admin_preview_book(
    book_uid: uuid.UUID,
    current_user: AdminDep,
    session: SessionDep,
):
    book = await session.get(Book, book_uid)
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    if not await anyio.Path(book.file_path).exists():
        raise HTTPException(status_code=404, detail="File missing on server")

    return FileResponse(
        path=book.file_path,
        media_type="application/pdf",
        content_disposition_type="inline",
    )
