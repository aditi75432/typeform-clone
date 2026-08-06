# backend/schemas.py

# Engineering Note: 
# Notice how we separate Create schemas from Response schemas. 
# A user creating a form only sends a title, but the response back to the user 
# will include the database-generated id, created_at, and a list of questions. 
# Separating these concerns prevents users from maliciously injecting fields like id 
# during creation.

from pydantic import BaseModel, ConfigDict
from typing import List, Optional, Any, Dict
from datetime import datetime

# ==========================================
# QUESTION SCHEMAS
# ==========================================
class QuestionBase(BaseModel):
    type: str
    title: str
    description: Optional[str] = None
    is_required: bool = False
    order: int
    properties: Dict[str, Any] = {} # Handles type-specific config like dropdown choices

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

class FormCreate(FormBase):
    pass

class FormUpdate(FormBase):
    title: Optional[str] = None
    is_published: Optional[bool] = None

class FormResponseModel(FormBase):
    id: int
    owner_id: Optional[int] = None
    created_at: datetime
    updated_at: Optional[datetime] = None
    questions: List[QuestionResponse] = []
    
    model_config = ConfigDict(from_attributes=True)

class FormListResponse(FormBase):
    id: int
    created_at: datetime
    response_count: int = 0 # We will calculate this in the endpoint
    
    model_config = ConfigDict(from_attributes=True)

# ==========================================
# RESPONSE & ANSWER SCHEMAS
# ==========================================
class AnswerCreate(BaseModel):
    question_id: int
    value: str

class AnswerResponse(BaseModel):
    id: int
    question_id: int
    value: str
    
    model_config = ConfigDict(from_attributes=True)

class FormSubmissionCreate(BaseModel):
    is_completed: bool = True
    answers: List[AnswerCreate]

class FormSubmissionResponse(BaseModel):
    id: int
    form_id: int
    is_completed: bool
    submitted_at: datetime
    answers: List[AnswerResponse]
    
    model_config = ConfigDict(from_attributes=True)