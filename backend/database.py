"""
SQLite database engine and session factory.
"""

from sqlmodel import SQLModel, Session, create_engine

DATABASE_URL = "sqlite:///./ikb.db"

engine = create_engine(
    DATABASE_URL,
    echo=False,
    connect_args={"check_same_thread": False},   # required for SQLite + FastAPI
)


def create_db_and_tables() -> None:
    """Create all tables defined in models.py."""
    SQLModel.metadata.create_all(engine)


def get_session():
    """FastAPI dependency that yields a database session."""
    with Session(engine) as session:
        yield session
