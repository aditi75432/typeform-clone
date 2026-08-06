# backend/models.py
# This defines our actual database tables. 
# We need to handle forms, questions, and the user responses. 
# Notice how we use JSON for question properties; this is crucial for a dynamic form builder.


from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, DateTime, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base

class User(Base):
    """
    Represents the creator of the forms. 
    For this assignment, we will assume a default mocked user.
    """
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    name = Column(String)
    
    # Relationships allow us to fetch all forms belonging to a user
    forms = relationship("Form", back_populates="owner")

class Form(Base):
    """
    The core form entity. Contains metadata about the form itself.
    """
    __tablename__ = "forms"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True)
    is_published = Column(Boolean, default=False)
    owner_id = Column(Integer, ForeignKey("users.id"))
    
    # Automatically track when forms are created and updated
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Custom theme (colors, fonts) stored as JSON. Null means default styling.
    theme = Column(JSON, nullable=True, default=None)

    owner = relationship("User", back_populates="forms")
    questions = relationship("Question", back_populates="form", cascade="all, delete-orphan")
    responses = relationship("FormResponse", back_populates="form", cascade="all, delete-orphan")

class Question(Base):
    """
    A single question within a form.
    """
    __tablename__ = "questions"

    id = Column(Integer, primary_key=True, index=True)
    form_id = Column(Integer, ForeignKey("forms.id"))
    
    # Question type e.g., 'short_text', 'multiple_choice', 'rating'
    type = Column(String, nullable=False)
    title = Column(String, nullable=False)
    description = Column(String, nullable=True)
    is_required = Column(Boolean, default=False)
    
    # Order determines the sequence in the respondent flow (drag-and-drop handles this)
    order = Column(Integer, nullable=False)
    
    # JSON field is critical here. It stores type-specific configurations.
    # Example for multiple choice: {"choices": ["Option 1", "Option 2"]}
    properties = Column(JSON, default={})
    
    # Logic jump rules for conditional branching. Each rule specifies a condition
    # and a target question ID (or null = end form).
    # Example: [{"condition": "equals", "value": "Yes", "target_question_id": 5}]
    logic_jumps = Column(JSON, default=[])

    form = relationship("Form", back_populates="questions")
    answers = relationship("Answer", back_populates="question", cascade="all, delete-orphan")

class FormResponse(Base):
    """
    Represents a single submission instance from a respondent.
    """
    __tablename__ = "form_responses"

    id = Column(Integer, primary_key=True, index=True)
    form_id = Column(Integer, ForeignKey("forms.id"))
    
    # Track if the user finished the form. Useful for the "partial completion" bonus feature.
    is_completed = Column(Boolean, default=False)
    submitted_at = Column(DateTime(timezone=True), server_default=func.now())

    form = relationship("Form", back_populates="responses")
    answers = relationship("Answer", back_populates="form_response", cascade="all, delete-orphan")

class Answer(Base):
    """
    The actual data submitted for a specific question in a specific response.
    """
    __tablename__ = "answers"

    id = Column(Integer, primary_key=True, index=True)
    response_id = Column(Integer, ForeignKey("form_responses.id"))
    question_id = Column(Integer, ForeignKey("questions.id"))
    
    # We store answers as strings and parse them on the frontend/backend based on question type
    # For multiple choice, it might be the choice text. For ratings, a stringified number.
    value = Column(String, nullable=False)

    form_response = relationship("FormResponse", back_populates="answers")
    question = relationship("Question", back_populates="answers")
