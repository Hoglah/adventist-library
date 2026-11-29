from collections.abc import Awaitable, Callable
from typing import Any

from fastapi import FastAPI, status
from fastapi.requests import Request
from fastapi.responses import JSONResponse


class LibraryException(Exception):
    """Base class for all Adventist Library errors."""


class InvalidToken(LibraryException):
    """User has provided an invalid or expired token."""


class RevokedToken(LibraryException):
    """User has provided a token that has been revoked."""


class AccessTokenRequired(LibraryException):
    """User has provided a refresh token when an access token is needed."""


class RefreshTokenRequired(LibraryException):
    """User has provided an access token when a refresh token is needed."""


class UserAlreadyExists(LibraryException):
    """User has provided an email that already exists during sign up."""


class InvalidCredentials(LibraryException):
    """User has provided an invalid email or password."""


class InsufficientPermission(LibraryException):
    """User does not have the necessary permissions to perform an action."""


class BookNotFound(LibraryException):
    """Book not found."""


class BookNotApproved(LibraryException):
    """Book has not been approved by an admin yet."""


class UserNotFound(LibraryException):
    """User not found."""


class AccountNotVerified(LibraryException):
    """User account is not yet verified."""


def create_exception_handler(
    status_code: int, initial_detail: Any
) -> Callable[[Request, Any], Awaitable[JSONResponse]]:
    async def exception_handler(request: Request, exc: Any) -> JSONResponse:
        return JSONResponse(content=initial_detail, status_code=status_code)

    return exception_handler


def register_all_errors(app: FastAPI) -> None:
    """Registers all custom exception handlers to the FastAPI application instance."""

    app.add_exception_handler(
        UserAlreadyExists,
        create_exception_handler(
            status_code=status.HTTP_403_FORBIDDEN,
            initial_detail={
                "message": "User with this email already exists",
                "error": "UserAlreadyExists",
            },
        ),
    )

    app.add_exception_handler(
        InvalidCredentials,
        create_exception_handler(
            status_code=status.HTTP_401_UNAUTHORIZED,
            initial_detail={
                "message": "Invalid email or password",
                "error": "InvalidCredentials",
            },
        ),
    )

    app.add_exception_handler(
        InvalidToken,
        create_exception_handler(
            status_code=status.HTTP_401_UNAUTHORIZED,
            initial_detail={
                "message": "Invalid or expired token",
                "error": "InvalidToken",
            },
        ),
    )

    app.add_exception_handler(
        InsufficientPermission,
        create_exception_handler(
            status_code=status.HTTP_403_FORBIDDEN,
            initial_detail={
                "message": "You do not have permission to perform this action",
                "error": "InsufficientPermission",
            },
        ),
    )

    app.add_exception_handler(
        UserNotFound,
        create_exception_handler(
            status_code=status.HTTP_404_NOT_FOUND,
            initial_detail={
                "message": "User not found",
                "error": "UserNotFound",
            },
        ),
    )

    app.add_exception_handler(
        BookNotFound,
        create_exception_handler(
            status_code=status.HTTP_404_NOT_FOUND,
            initial_detail={
                "message": "Book not found",
                "error": "BookNotFound",
            },
        ),
    )

    app.add_exception_handler(
        BookNotApproved,
        create_exception_handler(
            status_code=status.HTTP_403_FORBIDDEN,
            initial_detail={
                "message": "This book is still pending Admin approval",
                "error": "BookNotApproved",
            },
        ),
    )

    app.add_exception_handler(
        AccessTokenRequired,
        create_exception_handler(
            status_code=status.HTTP_401_UNAUTHORIZED,
            initial_detail={
                "message": "Please provide a valid access token",
                "error": "AccessTokenRequired",
            },
        ),
    )

    app.add_exception_handler(
        RefreshTokenRequired,
        create_exception_handler(
            status_code=status.HTTP_401_UNAUTHORIZED,
            initial_detail={
                "message": "Please provide a valid refresh token",
                "error": "RefreshTokenRequired",
            },
        ),
    )

    app.add_exception_handler(
        RevokedToken,
        create_exception_handler(
            status_code=status.HTTP_401_UNAUTHORIZED,
            initial_detail={
                "message": "Token has been revoked",
                "error": "RevokedToken",
            },
        ),
    )

    app.add_exception_handler(
        AccountNotVerified,
        create_exception_handler(
            status_code=status.HTTP_403_FORBIDDEN,
            initial_detail={
                "message": "User account is not yet verified",
                "error": "AccountNotVerified",
                "resolution": "Please verify your account",
            },
        ),
    )

    @app.exception_handler(500)
    async def internal_server_error(request: Request, exc: Exception) -> JSONResponse:
        return JSONResponse(
            content={"message": "Oops! Something went wrong", "error": "server_error"},
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )
