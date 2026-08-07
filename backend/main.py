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

from fastapi import FastAPI, Depends, HTTPException, UploadFile, File as FastAPIFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List
import re
import os
import shutil
import uuid

import models
import schemas
from database import engine, get_db, Base

# Initialize database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Typeform Clone API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allow any frontend URL to connect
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
    # Explicitly set theme to None if null was passed (clears theme)
    if 'theme' in update_data and update_data['theme'] is None:
        db_form.theme = None
        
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
# FILE UPLOAD ENDPOINT (BONUS)
# ==========================================

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@app.post("/upload")
async def upload_file(file: UploadFile = FastAPIFile(...)):
    """
    Accept a file upload from a respondent's file_upload question.
    Stores the file in the uploads/ directory with a unique name.
    Returns the stored filename so it can be included as the answer value.
    """
    if file.size and file.size > 10 * 1024 * 1024:  # 10 MB limit
        raise HTTPException(status_code=413, detail="File size exceeds 10 MB limit.")
    
    ext = os.path.splitext(file.filename or "")[1]
    unique_name = f"{uuid.uuid4().hex}{ext}"
    dest = os.path.join(UPLOAD_DIR, unique_name)
    
    with open(dest, "wb") as out:
        shutil.copyfileobj(file.file, out)
    
    return {"filename": unique_name, "original_name": file.filename, "url": f"/uploads/{unique_name}"}

# ==========================================
# QUESTION MANAGEMENT ENDPOINT
# ==========================================

@app.put("/forms/{form_id}/questions", response_model=List[schemas.QuestionResponse])
def sync_questions(form_id: int, questions: List[schemas.QuestionCreate], db: Session = Depends(get_db)):
    """
    Bulk sync for questions. 
    We delete all existing questions for this form and insert the new ones.
    This safely handles reordering, additions, and deletions from the frontend builder in one go.
    Logic jumps are also persisted here as JSON alongside the question.
    """
    form = db.query(models.Form).filter(models.Form.id == form_id).first()
    if not form:
        raise HTTPException(status_code=404, detail="Form not found")

    # Clear existing questions
    db.query(models.Question).filter(models.Question.form_id == form_id).delete()
    
    # Insert new questions
    new_questions = []
    for q in questions:
        q_data = q.model_dump()
        # Serialize logic_jumps list of Pydantic models to plain dicts
        q_data['logic_jumps'] = [j if isinstance(j, dict) else j.model_dump() for j in q_data.get('logic_jumps', [])]
        db_question = models.Question(**q_data, form_id=form_id)
        new_questions.append(db_question)
        
    db.add_all(new_questions)
    db.commit()
    
    # Fetch them back to return the newly generated IDs
    return db.query(models.Question).filter(models.Question.form_id == form_id).order_by(models.Question.order).all()

# ==========================================
# RESPONDENT FLOW ENDPOINTS
# ==========================================

def _validate_answer_value(question: models.Question, value: str) -> str | None:
    """
    Server-side per-question validation.
    Returns an error string if invalid, or None if valid.
    """
    v = value.strip() if value else ""

    # Required check
    if question.is_required and not v:
        return f"Question '{question.title}' is required."

    if not v:
        return None  # Optional, no answer provided — allowed

    # Type-specific format checks
    if question.type == "email":
        email_re = re.compile(r'^[^\s@]+@[^\s@]+\.[^\s@]+$')
        if not email_re.match(v):
            return f"'{v}' is not a valid email address."

    if question.type == "number":
        try:
            float(v)
        except ValueError:
            return f"'{v}' is not a valid number."

    if question.type in ("multiple_choice", "dropdown"):
        choices = (question.properties or {}).get("choices", [])
        if choices and v not in choices:
            return f"'{v}' is not a valid choice for question '{question.title}'."

    if question.type == "yes_no":
        if v not in ("Yes", "No"):
            return f"Answer for '{question.title}' must be 'Yes' or 'No'."

    if question.type == "rating":
        try:
            n = int(v)
            scale = (question.properties or {}).get("scale", 5)
            if not (1 <= n <= scale):
                return f"Rating for '{question.title}' must be between 1 and {scale}."
        except ValueError:
            return f"'{v}' is not a valid rating."

    return None


@app.post("/forms/{form_id}/responses", response_model=schemas.FormSubmissionResponse)
def submit_response(form_id: int, submission: schemas.FormSubmissionCreate, db: Session = Depends(get_db)):
    """
    Save a user's answers to the form.

    Validates:
    1. The form exists and is published.
    2. All submitted question IDs belong to this form.
    3. Required questions have non-empty answers.
    4. Type-specific format checks (email, number, valid choice, etc.).
    """
    form = db.query(models.Form).filter(models.Form.id == form_id).first()
    if not form or not form.is_published:
        raise HTTPException(status_code=400, detail="Form is not available")

    # Build a lookup of this form's questions keyed by ID
    questions = db.query(models.Question).filter(models.Question.form_id == form_id).all()
    question_map = {q.id: q for q in questions}
    answered_ids = {ans.question_id for ans in submission.answers}

    # Validate every submitted answer
    for ans in submission.answers:
        if ans.question_id not in question_map:
            raise HTTPException(
                status_code=422,
                detail=f"Question ID {ans.question_id} does not belong to this form."
            )
        question = question_map[ans.question_id]
        err = _validate_answer_value(question, ans.value)
        if err:
            raise HTTPException(status_code=422, detail=err)

    # Also enforce required questions that were completely omitted
    for q in questions:
        if q.is_required and q.id not in answered_ids:
            raise HTTPException(
                status_code=422,
                detail=f"Question '{q.title}' is required but was not answered."
            )

    # Persist the response
    db_response = models.FormResponse(form_id=form_id, is_completed=submission.is_completed)
    db.add(db_response)
    db.commit()
    db.refresh(db_response)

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

@app.put("/forms/{form_id}/responses/{response_id}", response_model=schemas.FormSubmissionResponse)
def update_response(
    form_id: int,
    response_id: int,
    submission: schemas.FormSubmissionCreate,
    db: Session = Depends(get_db),
):
    """Replace an existing response's answers and completion status atomically."""
    form = db.query(models.Form).filter(models.Form.id == form_id).first()
    if not form or not form.is_published:
        raise HTTPException(status_code=400, detail="Form is not available")

    db_response = db.query(models.FormResponse).filter(
        models.FormResponse.id == response_id,
        models.FormResponse.form_id == form_id,
    ).first()
    if not db_response:
        raise HTTPException(status_code=404, detail="Response not found")

    questions = db.query(models.Question).filter(models.Question.form_id == form_id).all()
    question_map = {q.id: q for q in questions}
    answered_ids = {ans.question_id for ans in submission.answers}

    for ans in submission.answers:
        if ans.question_id not in question_map:
            raise HTTPException(
                status_code=422,
                detail=f"Question ID {ans.question_id} does not belong to this form.",
            )
        err = _validate_answer_value(question_map[ans.question_id], ans.value)
        if err:
            raise HTTPException(status_code=422, detail=err)

    for question in questions:
        if question.is_required and question.id not in answered_ids:
            raise HTTPException(
                status_code=422,
                detail=f"Question '{question.title}' is required but was not answered.",
            )

    db.query(models.Answer).filter(
        models.Answer.response_id == response_id
    ).delete(synchronize_session=False)
    db_response.is_completed = submission.is_completed
    db.add_all([
        models.Answer(
            response_id=response_id,
            question_id=ans.question_id,
            value=ans.value,
        )
        for ans in submission.answers
    ])
    db.commit()
    db.refresh(db_response)
    return db_response

@app.get("/forms/{form_id}/responses", response_model=List[schemas.FormSubmissionResponse])
def get_form_responses(form_id: int, db: Session = Depends(get_db)):
    """
    Fetch all responses for a specific form to display in the Results Dashboard.
    Returns complete submission data including all answers for analysis.
    """
    responses = db.query(models.FormResponse).filter(models.FormResponse.form_id == form_id).all()
    return responses

# ==========================================
# ANALYTICS ENDPOINTS (BONUS)
# ==========================================

@app.get("/forms/{form_id}/analytics")
def get_form_analytics(form_id: int, db: Session = Depends(get_db)):
    """
    Calculate and return analytics for a specific form.
    
    This includes:
    - Total responses and completion rate
    - Per-question response statistics
    - Completion over time (optional)
    """
    form = db.query(models.Form).filter(models.Form.id == form_id).first()
    if not form:
        raise HTTPException(status_code=404, detail="Form not found")
    
    # Count total responses and completed ones
    total_responses = db.query(func.count(models.FormResponse.id)).filter(
        models.FormResponse.form_id == form_id
    ).scalar()
    completed_responses = db.query(func.count(models.FormResponse.id)).filter(
        models.FormResponse.form_id == form_id,
        models.FormResponse.is_completed == True
    ).scalar()
    
    completion_rate = (completed_responses / total_responses * 100) if total_responses > 0 else 0
    
    # Calculate per-question statistics
    questions = db.query(models.Question).filter(models.Question.form_id == form_id).all()
    questions_stats = []
    
    for question in questions:
        # Count how many people answered this specific question
        answer_count = db.query(func.count(models.Answer.id)).filter(
            models.Answer.question_id == question.id
        ).scalar()
        
        # Get all answers for this question (for distribution analysis)
        all_answers = db.query(models.Answer.value).filter(
            models.Answer.question_id == question.id
        ).all()
        
        # For multiple choice and rating, we can show value distribution
        value_distribution = {}
        for answer in all_answers:
            val = answer[0]
            value_distribution[val] = value_distribution.get(val, 0) + 1
        
        questions_stats.append({
            "question_id": question.id,
            "question_title": question.title,
            "answer_count": answer_count,
            "skip_count": total_responses - answer_count if total_responses > answer_count else 0,
            "value_distribution": value_distribution
        })
    
    return {
        "form_id": form_id,
        "total_responses": total_responses,
        "completed_responses": completed_responses,
        "completion_rate": completion_rate,
        "questions_stats": questions_stats
    }

# ==========================================
# CSV EXPORT ENDPOINT (BONUS)
# ==========================================

@app.get("/forms/{form_id}/export-csv")
def export_responses_csv(form_id: int, db: Session = Depends(get_db)):
    """
    Export all form responses as CSV data.
    
    Format:
    - Header row contains question titles
    - Each row represents one submission
    - Unanswered questions are left blank
    
    This is useful for importing into Excel or data analysis tools.
    """
    import csv
    from io import StringIO
    
    form = db.query(models.Form).filter(models.Form.id == form_id).first()
    if not form:
        raise HTTPException(status_code=404, detail="Form not found")
    
    # Get all questions for this form in order
    questions = db.query(models.Question).filter(
        models.Question.form_id == form_id
    ).order_by(models.Question.order).all()
    
    # Get all responses
    responses = db.query(models.FormResponse).filter(
        models.FormResponse.form_id == form_id
    ).all()
    
    # Build CSV content
    output = StringIO()
    writer = csv.writer(output)
    
    # Write header
    headers = ["Submission ID", "Submitted At", "Completed"]
    headers.extend([q.title for q in questions])
    writer.writerow(headers)
    
    # Write data rows
    for response in responses:
        row = [
            response.id,
            response.submitted_at.isoformat() if response.submitted_at else "",
            "Yes" if response.is_completed else "No"
        ]
        
        # For each question, find the answer in this response
        for question in questions:
            answer = db.query(models.Answer).filter(
                models.Answer.response_id == response.id,
                models.Answer.question_id == question.id
            ).first()
            row.append(answer.value if answer else "")
        
        writer.writerow(row)
    
    return {
        "csv_data": output.getvalue(),
        "filename": f"{form.title.replace(' ', '_')}_responses.csv"
    }
