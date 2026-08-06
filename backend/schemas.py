# backend/schemas.py

# Engineering Note: 
# Notice how we separate Create schemas from Response schemas. 
# A user creating a form only sends a title, but the response back to the user 
# will include the database-generated id, created_at, and a list of questions. 
# Separating these concerns prevents users from maliciously injecting fields like id 
# during creation.
#
# Additionally, we use Pydantic validators to ensure data integrity at the API boundary.
# This prevents malformed data from reaching the database and reduces the attack surface.

from pydantic import BaseModel, ConfigDict, Field, validator
from typing import List, Optional, Any, Dict
from datetime import datetime

# ==========================================
# QUESTION SCHEMAS
# ==========================================
class LogicJumpSchema(BaseModel):
    condition: str  # equals | not_equals | contains | answered | not_answered
    value: str = ""
    target_question_id: Optional[int] = None  # None = end form

class QuestionBase(BaseModel):
    type: str  # Examples: "short_text", "long_text", "multiple_choice", "rating", "email", "phone"
    title: str
    description: Optional[str] = None
    is_required: bool = False
    order: int = Field(..., ge=0)  # Order must be non-negative
    properties: Dict[str, Any] = {}  # Handles type-specific config like dropdown choices
    logic_jumps: List[LogicJumpSchema] = []  # Conditional branching rules
    
    @validator('type')
    def validate_question_type(cls, v):
        """Ensure question type is one of our supported types."""
        # All supported question types based on requirements and implementation
        allowed_types = {
            "short_text", "long_text", "multiple_choice", "dropdown", 
            "email", "number", "yes_no", "rating", "checkbox", 
            "date", "time", "phone", "file_upload"
        }
        if v not in allowed_types:
            raise ValueError(f"Question type must be one of {allowed_types}")
        return v
    
    @validator('title')
    def validate_title(cls, v):
        """Ensure title is not empty and is reasonable length."""
        if not v or len(v.strip()) == 0:
            raise ValueError("Question title cannot be empty")
        if len(v) > 500:
            raise ValueError("Question title must be less than 500 characters")
        return v.strip()

class QuestionCreate(QuestionBase):
    pass

class QuestionResponse(QuestionBase):
    id: int
    form_id: int
    
    # This configuration tells Pydantic to read data directly from our SQLAlchemy ORM models
    model_config = ConfigDict(from_attributes=True)

# ==========================================
# FORM SCHEMAS
# ==========================================
class FormBase(BaseModel):
    title: str
    is_published: bool = False
    
    @validator('title')
    def validate_form_title(cls, v):
        """Ensure form title is not empty and within reasonable bounds."""
        if not v or len(v.strip()) == 0:
            raise ValueError("Form title cannot be empty")
        if len(v) > 200:
            raise ValueError("Form title must be less than 200 characters")
        return v.strip()

class FormCreate(FormBase):
    pass

class FormUpdate(FormBase):
    title: Optional[str] = None
    is_published: Optional[bool] = None
    theme: Optional[Dict[str, Any]] = None  # Custom theme (colors, fonts)

class FormResponseModel(FormBase):
    id: int
    owner_id: Optional[int] = None
    created_at: datetime
    updated_at: Optional[datetime] = None
    questions: List[QuestionResponse] = []
    theme: Optional[Dict[str, Any]] = None
    
    # ConfigDict allows Pydantic to read from SQLAlchemy ORM models directly
    model_config = ConfigDict(from_attributes=True)

class FormListResponse(FormBase):
    id: int
    created_at: datetime
    response_count: int = 0  # Calculated server-side in the endpoint
    
    model_config = ConfigDict(from_attributes=True)

# ==========================================
# RESPONSE & ANSWER SCHEMAS
# ==========================================
class AnswerCreate(BaseModel):
    question_id: int = Field(..., gt=0)  # Question ID must be positive
    value: str
    
    @validator('value')
    def validate_answer_value(cls, v):
        """
        Validate answer value is not empty (or just whitespace).
        While we allow empty answers for optional questions,
        if a value is provided, it should be meaningful.
        """
        # Allow truly empty values for optional questions
        # But disallow values that are just whitespace
        if isinstance(v, str) and v != "" and len(v.strip()) == 0:
            raise ValueError("Answer value cannot be just whitespace")
        return v

class AnswerResponse(BaseModel):
    id: int
    question_id: int
    value: str
    
    model_config = ConfigDict(from_attributes=True)

class FormSubmissionCreate(BaseModel):
    is_completed: bool = True  # Marks whether respondent finished the form
    answers: List[AnswerCreate]  # List of answers, one per question
    
    @validator('answers')
    def validate_answers(cls, v):
        """Ensure at least one answer is provided."""
        if not v or len(v) == 0:
            raise ValueError("At least one answer must be provided")
        return v

class FormSubmissionResponse(BaseModel):
    id: int
    form_id: int
    is_completed: bool
    submitted_at: datetime
    answers: List[AnswerResponse]
    
    model_config = ConfigDict(from_attributes=True)
