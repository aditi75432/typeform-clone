# backend/database.py
# This file handles the connection to our SQLite database. 
# We use SQLAlchemy's sessionmaker to handle database transactions cleanly.

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

# We are using SQLite for simplicity and portability as requested.
# 'check_same_thread': False is required for SQLite in FastAPI because FastAPI 
# can route requests to different threads, which SQLite normally blocks.
SQLALCHEMY_DATABASE_URL = "sqlite:///./typeform_clone.db"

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
