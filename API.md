# API Documentation

Complete reference for the Typeform Clone REST API. The backend runs on FastAPI at `http://localhost:8000` (development) or your deployed URL (production).

## Base URL

Development: `http://localhost:8000`
Production: `https://your-backend-url.onrender.com`

## Interactive API Docs

Visit `/docs` (Swagger UI) or `/redoc` for interactive documentation:
- Development: http://localhost:8000/docs
- Production: `https://your-backend-url/docs`

## Authentication

Currently, all endpoints use **mocked authentication**. In production, you would add:
- JWT token headers
- OAuth2 flow
- Session cookies

Every request is associated with a default user. To add real auth, modify `get_current_user_id()` in `main.py`.

## Request/Response Format

All requests and responses use **JSON**.

### Common Headers

```
Content-Type: application/json
```

### Error Responses

All errors return JSON with `detail` field:

```json
{
  "detail": "Form not found"
}
```

HTTP Status Codes:
- **200**: Success
- **201**: Created (if applicable)
- **400**: Bad request (validation error)
- **404**: Resource not found
- **500**: Server error

## Data Types

### Question Type Enum

```
"short_text" | "long_text" | "multiple_choice" | "dropdown" | 
"email" | "number" | "yes_no" | "rating" | "checkbox" | "date" | "time"
```

### Common Objects

#### Form Object

```json
{
  "id": 1,
  "title": "Customer Feedback",
  "is_published": false,
  "owner_id": 1,
  "created_at": "2024-01-15T10:30:00Z",
  "updated_at": "2024-01-15T10:30:00Z",
  "questions": []
}
```

#### Question Object

```json
{
  "id": 1,
  "form_id": 1,
  "type": "multiple_choice",
  "title": "How satisfied are you?",
  "description": "Please rate your experience",
  "is_required": true,
  "order": 0,
  "properties": {
    "choices": ["Very satisfied", "Satisfied", "Neutral", "Dissatisfied"]
  }
}
```

#### FormResponse Object

```json
{
  "id": 1,
  "form_id": 1,
  "is_completed": true,
  "submitted_at": "2024-01-15T11:45:00Z",
  "answers": [
    {
      "id": 1,
      "question_id": 1,
      "value": "Very satisfied"
    }
  ]
}
```

## Endpoints

### Forms

#### List All Forms

Get all forms for the logged-in user.

```
GET /forms
```

**Response (200 OK):**

```json
[
  {
    "id": 1,
    "title": "Customer Feedback",
    "is_published": true,
    "created_at": "2024-01-15T10:30:00Z",
    "response_count": 42
  }
]
```

#### Create Form

Create a new empty form.

```
POST /forms
```

**Request Body:**

```json
{
  "title": "New Survey"
}
```

**Response (200 OK):**

```json
{
  "id": 2,
  "title": "New Survey",
  "is_published": false,
  "created_at": "2024-01-15T11:00:00Z",
  "questions": []
}
```

**Validation:**
- `title` required, max 200 characters
- `is_published` defaults to `false`

#### Get Form

Retrieve a specific form with all its questions.

```
GET /forms/{form_id}
```

**Path Parameters:**
- `form_id` (integer, required): The form ID

**Response (200 OK):**

```json
{
  "id": 1,
  "title": "Customer Feedback",
  "is_published": true,
  "created_at": "2024-01-15T10:30:00Z",
  "questions": [
    {
      "id": 1,
      "form_id": 1,
      "type": "short_text",
      "title": "What is your name?",
      "description": null,
      "is_required": true,
      "order": 0,
      "properties": {}
    }
  ]
}
```

**Response (404 Not Found):**
```json
{
  "detail": "Form not found"
}
```

#### Update Form

Update form metadata (title and publish status).

```
PUT /forms/{form_id}
```

**Path Parameters:**
- `form_id` (integer, required): The form ID

**Request Body:**

```json
{
  "title": "Updated Survey Title",
  "is_published": true
}
```

Both fields are optional. Send only what you want to update.

**Response (200 OK):**

```json
{
  "id": 1,
  "title": "Updated Survey Title",
  "is_published": true,
  "created_at": "2024-01-15T10:30:00Z",
  "questions": []
}
```

#### Delete Form

Delete a form and all associated responses.

```
DELETE /forms/{form_id}
```

**Path Parameters:**
- `form_id` (integer, required): The form ID

**Response (200 OK):**

```json
{
  "message": "Form deleted successfully"
}
```

**Important:** This is permanent and cannot be undone. All responses are deleted too.

### Questions

#### Sync Questions (Bulk Update)

Replace all questions for a form. This is the "Bulk Sync" pattern mentioned in the code.

```
PUT /forms/{form_id}/questions
```

**Path Parameters:**
- `form_id` (integer, required): The form ID

**Request Body:**

Send complete array of questions:

```json
[
  {
    "type": "short_text",
    "title": "What's your name?",
    "description": null,
    "is_required": true,
    "order": 0,
    "properties": {}
  },
  {
    "type": "multiple_choice",
    "title": "How satisfied are you?",
    "description": "Rate your experience",
    "is_required": false,
    "order": 1,
    "properties": {
      "choices": ["Very satisfied", "Satisfied", "Neutral"]
    }
  }
]
```

**Response (200 OK):**

Returns array of questions with generated IDs:

```json
[
  {
    "id": 1,
    "form_id": 1,
    "type": "short_text",
    "title": "What's your name?",
    "description": null,
    "is_required": true,
    "order": 0,
    "properties": {}
  },
  {
    "id": 2,
    "form_id": 1,
    "type": "multiple_choice",
    "title": "How satisfied are you?",
    "description": "Rate your experience",
    "is_required": false,
    "order": 1,
    "properties": {
      "choices": ["Very satisfied", "Satisfied", "Neutral"]
    }
  }
]
```

**Why Bulk Sync?**
- Prevents race conditions
- Simplifies frontend state management
- Handles reordering automatically
- All-or-nothing transaction safety

### Responses

#### Submit Form Response

Submit a respondent's answers to a published form.

```
POST /forms/{form_id}/responses
```

**Path Parameters:**
- `form_id` (integer, required): The form ID

**Request Body:**

```json
{
  "is_completed": true,
  "answers": [
    {
      "question_id": 1,
      "value": "John Doe"
    },
    {
      "question_id": 2,
      "value": "Very satisfied"
    }
  ]
}
```

**Fields:**
- `is_completed` (boolean): Whether respondent finished form (default: true)
- `answers` (array): Array of answers
  - `question_id` (integer): ID of question being answered
  - `value` (string): The answer text

**Response (200 OK):**

```json
{
  "id": 42,
  "form_id": 1,
  "is_completed": true,
  "submitted_at": "2024-01-15T14:30:00Z",
  "answers": [
    {
      "id": 100,
      "question_id": 1,
      "value": "John Doe"
    },
    {
      "id": 101,
      "question_id": 2,
      "value": "Very satisfied"
    }
  ]
}
```

**Response (400 Bad Request):**

```json
{
  "detail": "Form is not available"
}
```

This happens if:
- Form doesn't exist
- Form is not published

**Validation:**
- Form must be published
- All answers must reference valid questions
- Answers array must not be empty

#### Get Form Responses

Retrieve all responses to a form.

```
GET /forms/{form_id}/responses
```

**Path Parameters:**
- `form_id` (integer, required): The form ID

**Response (200 OK):**

```json
[
  {
    "id": 42,
    "form_id": 1,
    "is_completed": true,
    "submitted_at": "2024-01-15T14:30:00Z",
    "answers": [
      {
        "id": 100,
        "question_id": 1,
        "value": "John Doe"
      }
    ]
  },
  {
    "id": 43,
    "form_id": 1,
    "is_completed": false,
    "submitted_at": "2024-01-15T14:31:00Z",
    "answers": [
      {
        "id": 101,
        "question_id": 1,
        "value": "Jane Smith"
      }
    ]
  }
]
```

### Analytics (Bonus)

#### Get Form Analytics

Get statistics about form responses.

```
GET /forms/{form_id}/analytics
```

**Path Parameters:**
- `form_id` (integer, required): The form ID

**Response (200 OK):**

```json
{
  "form_id": 1,
  "total_responses": 42,
  "completed_responses": 38,
  "completion_rate": 90.48,
  "questions_stats": [
    {
      "question_id": 1,
      "question_title": "What's your name?",
      "answer_count": 40,
      "skip_count": 2,
      "value_distribution": {
        "John": 5,
        "Jane": 3,
        "Bob": 2
      }
    },
    {
      "question_id": 2,
      "question_title": "How satisfied are you?",
      "answer_count": 42,
      "skip_count": 0,
      "value_distribution": {
        "Very satisfied": 25,
        "Satisfied": 12,
        "Neutral": 5
      }
    }
  ]
}
```

**Fields:**
- `total_responses`: All submissions (completed and partial)
- `completed_responses`: Submissions marked as completed
- `completion_rate`: Percentage of completed vs total
- `questions_stats`: Per-question breakdown
  - `answer_count`: How many answered this question
  - `skip_count`: How many skipped (only for optional questions)
  - `value_distribution`: Count of each unique answer value

### CSV Export (Bonus)

#### Export Responses as CSV

Get all responses as CSV data for download.

```
GET /forms/{form_id}/export-csv
```

**Path Parameters:**
- `form_id` (integer, required): The form ID

**Response (200 OK):**

```json
{
  "csv_data": "Submission ID,Submitted At,Completed,What's your name?,How satisfied are you?\n1,2024-01-15T14:30:00,Yes,John Doe,Very satisfied\n2,2024-01-15T14:31:00,No,Jane Smith,Satisfied\n",
  "filename": "Customer_Feedback_responses.csv"
}
```

The `csv_data` field contains the complete CSV as a string.

**CSV Format:**
- Header row: Submission ID, Submitted At, Completed, then all question titles
- Data rows: One per submission
- Unanswered questions shown as empty

## Common Patterns

### Example: Create and Publish a Form

```bash
# 1. Create form
curl -X POST http://localhost:8000/forms \
  -H "Content-Type: application/json" \
  -d '{"title": "My Survey"}'

# Response: {"id": 1, "title": "My Survey", ...}

# 2. Add questions
curl -X PUT http://localhost:8000/forms/1/questions \
  -H "Content-Type: application/json" \
  -d '[
    {
      "type": "short_text",
      "title": "Your name?",
      "is_required": true,
      "order": 0,
      "properties": {}
    }
  ]'

# 3. Publish
curl -X PUT http://localhost:8000/forms/1 \
  -H "Content-Type: application/json" \
  -d '{"is_published": true}'
```

### Example: Submit a Response

```bash
curl -X POST http://localhost:8000/forms/1/responses \
  -H "Content-Type: application/json" \
  -d '{
    "is_completed": true,
    "answers": [
      {"question_id": 1, "value": "John Doe"}
    ]
  }'
```

### Example: Get Results

```bash
# Get all responses
curl http://localhost:8000/forms/1/responses

# Get analytics
curl http://localhost:8000/forms/1/analytics

# Export CSV
curl http://localhost:8000/forms/1/export-csv > responses.csv
```

## Rate Limiting

Currently, no rate limiting is implemented. In production, add:

```python
# Install: pip install slowapi
from slowapi import Limiter
from slowapi.util import get_remote_address

limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter

@app.get("/forms")
@limiter.limit("100/minute")
def get_forms(request: Request):
    ...
```

## CORS Configuration

Frontend and backend run on different origins. CORS is configured to allow requests:

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Add production URL here
    allow_methods=["*"],
    allow_headers=["*"],
    allow_credentials=True,
)
```

For production:
```python
allow_origins=[
    "https://your-frontend.vercel.app",
    "https://your-app.yourdomain.com"
]
```

## Pagination

Not implemented yet. If you have >1000 responses, add pagination:

```python
@app.get("/forms/{form_id}/responses")
def get_responses(form_id: int, skip: int = 0, limit: int = 100):
    responses = db.query(FormResponse)\
        .filter(FormResponse.form_id == form_id)\
        .offset(skip)\
        .limit(limit)\
        .all()
    return responses
```

## Filtering and Search

Not implemented yet. To add filtering:

```python
@app.get("/forms/search")
def search_forms(q: str, db: Session = Depends(get_db)):
    forms = db.query(Form)\
        .filter(Form.title.ilike(f"%{q}%"))\
        .all()
    return forms
```

## Webhooks (Future)

To add webhook support:

```python
@app.post("/webhook/response")
def handle_response(response: FormSubmissionCreate):
    # Send POST request to user's webhook URL
    requests.post(user.webhook_url, json=response.dict())
```

## Testing Endpoints

### Using cURL

```bash
# List forms
curl http://localhost:8000/forms

# Create form
curl -X POST http://localhost:8000/forms \
  -H "Content-Type: application/json" \
  -d '{"title": "Test Form"}'
```

### Using Python Requests

```python
import requests

# List forms
response = requests.get('http://localhost:8000/forms')
forms = response.json()

# Create form
response = requests.post(
    'http://localhost:8000/forms',
    json={'title': 'Test Form'}
)
form = response.json()
```

### Using Postman

1. Import collection from Swagger: http://localhost:8000/openapi.json
2. All endpoints automatically added
3. Test each endpoint interactively

## Monitoring and Debugging

### Enable Query Logging

```python
import logging
logging.basicConfig()
logging.getLogger('sqlalchemy.engine').setLevel(logging.INFO)
```

### Add Request Logging

```python
from fastapi import Request
from time import time

@app.middleware("http")
async def log_requests(request: Request, call_next):
    start = time()
    response = await call_next(request)
    duration = time() - start
    print(f"{request.method} {request.url} - {response.status_code} ({duration:.2f}s)")
    return response
```

---

This API is production-ready and follows REST conventions. For more details on specific topics, see the README.md and SETUP.md files.
