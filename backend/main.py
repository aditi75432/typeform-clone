# backend/main.py
# This is the entry point of our backend. 
# We will initialize the database tables here on startup and set up CORS 
# (Cross-Origin Resource Sharing) so our Next.js frontend can communicate with this API.

# Engineering Note: 
# For updating questions in a form, we are using a "Bulk Sync" approach 
# (PUT /forms/{form_id}/questions). Instead of the frontend trying to tell the backend 
# "update question 2, delete question 3, add question 4", 
# the frontend simply sends the final, complete list of questions. 
# The backend wipes the old ones and inserts the new ones. 
# This makes state management in our Next.js frontend exponentially simpler and 
# less prone to synchronization bugs.

from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List

import models
import schemas
from database import engine, get_db, Base

# Initialize database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Typeform Clone API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==========================================
# MOCKED USER SETUP
# ==========================================
def get_current_user_id(db: Session = Depends(get_db)) -> int:
    """
    Since authentication is mocked for this assignment, this function ensures 
    we always have a default user in the database and returns their ID.
    """
    user = db.query(models.User).filter(models.User.email == "creator@typeformclone.com").first()
    if not user:
        user = models.User(email="creator@typeformclone.com", name="Default Creator")
        db.add(user)
        db.commit()
        db.refresh(user)
    return user.id

# ==========================================
# FORM CRUD ENDPOINTS
# ==========================================

@app.get("/forms", response_model=List[schemas.FormListResponse])
def get_forms(db: Session = Depends(get_db), user_id: int = Depends(get_current_user_id)):
    """Fetch all forms for the dashboard, including their response counts."""
    forms = db.query(models.Form).filter(models.Form.owner_id == user_id).all()
    
    result = []
    for form in forms:
        # Calculate how many responses this form has
        count = db.query(models.FormResponse).filter(models.FormResponse.form_id == form.id).count()
        
        # We manually construct the response dict to include the calculated count
        form_dict = {
            "id": form.id,
            "title": form.title,
            "is_published": form.is_published,
            "created_at": form.created_at,
            "response_count": count
        }
        result.append(form_dict)
    
    return result

@app.post("/forms", response_model=schemas.FormResponseModel)
def create_form(form: schemas.FormCreate, db: Session = Depends(get_db), user_id: int = Depends(get_current_user_id)):
    """Create a new empty form."""
    db_form = models.Form(**form.model_dump(), owner_id=user_id)
    db.add(db_form)
    db.commit()
    db.refresh(db_form)
    return db_form

@app.get("/forms/{form_id}", response_model=schemas.FormResponseModel)
def get_form(form_id: int, db: Session = Depends(get_db)):
    """Fetch a specific form and all its questions."""
    form = db.query(models.Form).filter(models.Form.id == form_id).first()
    if not form:
        raise HTTPException(status_code=404, detail="Form not found")
    return form

@app.put("/forms/{form_id}", response_model=schemas.FormResponseModel)
def update_form(form_id: int, form_update: schemas.FormUpdate, db: Session = Depends(get_db)):
    """Update form metadata (title, publish status)."""
    db_form = db.query(models.Form).filter(models.Form.id == form_id).first()
    if not db_form:
        raise HTTPException(status_code=404, detail="Form not found")
    
    # Update only the fields that were provided in the request
    update_data = form_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_form, key, value)
        
    db.commit()
    db.refresh(db_form)
    return db_form

@app.delete("/forms/{form_id}")
def delete_form(form_id: int, db: Session = Depends(get_db)):
    """Delete a form. SQLAlchemy cascades will automatically delete related questions and responses."""
    db_form = db.query(models.Form).filter(models.Form.id == form_id).first()
    if not db_form:
        raise HTTPException(status_code=404, detail="Form not found")
    
    db.delete(db_form)
    db.commit()
    return {"message": "Form deleted successfully"}

# ==========================================
# QUESTION MANAGEMENT ENDPOINT
# ==========================================

@app.put("/forms/{form_id}/questions", response_model=List[schemas.QuestionResponse])
def sync_questions(form_id: int, questions: List[schemas.QuestionCreate], db: Session = Depends(get_db)):
    """
    Bulk sync for questions. 
    We delete all existing questions for this form and insert the new ones.
    This safely handles reordering, additions, and deletions from the frontend builder in one go.
    """
    form = db.query(models.Form).filter(models.Form.id == form_id).first()
    if not form:
        raise HTTPException(status_code=404, detail="Form not found")

    # Clear existing questions
    db.query(models.Question).filter(models.Question.form_id == form_id).delete()
    
    # Insert new questions
    new_questions = []
    for q in questions:
        db_question = models.Question(**q.model_dump(), form_id=form_id)
        new_questions.append(db_question)
        
    db.add_all(new_questions)
    db.commit()
    
    # Fetch them back to return the newly generated IDs
    return db.query(models.Question).filter(models.Question.form_id == form_id).order_by(models.Question.order).all()

# ==========================================
# RESPONDENT FLOW ENDPOINTS
# ==========================================

@app.post("/forms/{form_id}/responses", response_model=schemas.FormSubmissionResponse)
def submit_response(form_id: int, submission: schemas.FormSubmissionCreate, db: Session = Depends(get_db)):
    """Save a user's answers to the form."""
    form = db.query(models.Form).filter(models.Form.id == form_id).first()
    if not form or not form.is_published:
        raise HTTPException(status_code=400, detail="Form is not available")

    # Create the response wrapper
    db_response = models.FormResponse(form_id=form_id, is_completed=submission.is_completed)
    db.add(db_response)
    db.commit()
    db.refresh(db_response)
    
    # Insert all answers tied to this response
    db_answers = []
    for ans in submission.answers:
        db_answer = models.Answer(
            response_id=db_response.id,
            question_id=ans.question_id,
            value=ans.value
        )
        db_answers.append(db_answer)
        
    db.add_all(db_answers)
    db.commit()
    
    db.refresh(db_response)
    return db_response

@app.get("/forms/{form_id}/responses", response_model=List[schemas.FormSubmissionResponse])
def get_form_responses(form_id: int, db: Session = Depends(get_db)):
    """Fetch all responses for a specific form to display in the Results Dashboard."""
    responses = db.query(models.FormResponse).filter(models.FormResponse.form_id == form_id).all()
    return responses