from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from src.config import Config


def register_middleware(app: FastAPI) -> None:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[
            "http://localhost:5173",
            "https://adventist-library-qvn4.vercel.app",
            Config.DOMAIN,
        ],
        allow_origin_regex=r"https://adventist-library.*\.vercel\.app",
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
