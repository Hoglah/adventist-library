from collections.abc import AsyncGenerator

from sqlalchemy.ext.asyncio import AsyncEngine, async_sessionmaker, create_async_engine
from sqlmodel import SQLModel
from sqlmodel.ext.asyncio.session import AsyncSession

from src.config import Config

async_engine: AsyncEngine = create_async_engine(
    url=Config.DATABASE_URL,
    echo=False,
    connect_args={"ssl": "require"},
    pool_pre_ping=True,  # Checks if Neon closed the idle connection & reconnects automatically
    pool_recycle=300,  # Recycles connections every 5 minutes before Neon drops them
)

async_session_factory = async_sessionmaker(
    bind=async_engine,
    class_=AsyncSession,
    expire_on_commit=False,
)


async def init_db() -> None:
    async with async_engine.begin() as conn:
        await conn.run_sync(SQLModel.metadata.create_all)


async def get_session() -> AsyncGenerator[AsyncSession]:
    async with async_session_factory() as session:
        yield session
