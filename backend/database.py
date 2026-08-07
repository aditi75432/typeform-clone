# backend/database.py
# This file handles the connection to our SQLite database. 
# We use SQLAlchemy's sessionmaker to handle database transactions cleanly.

import os

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

# Use the connected Supabase Postgres database in deployed environments and
# retain SQLite as a zero-configuration local-development fallback.
DATABASE_URL = os.getenv("POSTGRES_URL_NON_POOLING") or os.getenv("POSTGRES_URL")
if DATABASE_URL:
    SQLALCHEMY_DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql+psycopg://", 1).replace(
        "postgresql://", "postgresql+psycopg://", 1
    )
    engine = create_engine(SQLALCHEMY_DATABASE_URL, pool_pre_ping=True)
else:
    DATABASE_PATH = "/tmp/typeform_clone.db" if os.getenv("VERCEL") else "typeform_clone.db"
    SQLALCHEMY_DATABASE_URL = f"sqlite:///{DATABASE_PATH}"
    engine = create_engine(
        SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
    )

# SessionLocal will be used to create independent database sessions for each request
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base is the class that all our ORM models will inherit from
Base = declarative_base()

# Dependency function to provide a database session to our API endpoints.
# The 'yield' ensures the database connection is closed after the request is finished.
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
