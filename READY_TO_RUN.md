# READY TO RUN - Complete Setup Guide

## Overview

This is your complete guide to get the Typeform Clone running locally with seeded sample data. This takes approximately 5 minutes.

---

## Step 1: Install Backend Dependencies

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

**What this does:**
- Creates isolated Python environment
- Installs all backend dependencies (FastAPI, SQLAlchemy, Pydantic, etc.)

---

## Step 2: Seed the Database

```bash
cd backend
python seed.py
```

**Expected Output:**
```
Database cleared. Injecting seed data...
✅ Seed data successfully injected!
📋 Created 3 published forms with sample responses:
   - Form 1 ID: 1 - Software Engineering Survey (6 questions, 3 responses)
   - Form 2 ID: 2 - Product Feedback (5 questions, 3 responses)
   - Form 3 ID: 3 - Tech Conference Registration (4 questions, 3 responses)
   - Form 4 ID: 4 - Draft Form (empty, unpublished)

🎯 Total: 10 sample responses across published forms
📊 Test the respondent flow by visiting: /to/1, /to/2, or /to/3
📈 Test results dashboard by visiting: /results/1, /results/2, or /results/3
```

**What this does:**
- Clears any existing database
- Creates 4 forms (3 published, 1 draft)
- Seeds 10 realistic responses across the published forms
- Creates diverse question types (short_text, email, multiple_choice, dropdown, rating, yes_no, long_text, etc.)
- Each form represents a real-world use case

**Sample Data Created:**

### Form 1: Software Engineering Survey (ID: 1)
- Questions: Name, Email, Framework preference, Work-life balance rating, Remote work, Biggest challenge
- Responses: 3 completed responses from Alice, Bob, Charlie
- Question Types: short_text, email, multiple_choice, rating, yes_no, long_text

### Form 2: Product Feedback (ID: 2)
- Questions: Product name, Frequency of use, Features used, Team size, Overall satisfaction
- Responses: 3 completed responses from different users
- Question Types: short_text, dropdown, checkbox, number, rating

### Form 3: Tech Conference Registration (ID: 3)
- Questions: Full name, Email, Track interested in, Networking dinner attendance
- Responses: 3 completed responses from Diana, Eve, Frank
- Question Types: short_text, email, dropdown, yes_no

### Form 4: My Draft Form (ID: 4)
- Empty, unpublished form for testing builder
- No questions or responses

---

## Step 3: Start the Backend Server

**Keep your current terminal open with venv activated, then run:**

```bash
uvicorn main:app --reload
```

**Expected Output:**
```
INFO:     Uvicorn running on http://127.0.0.1:8000
INFO:     Application startup complete
```

**What this does:**
- Starts FastAPI backend on `http://localhost:8000`
- `--reload` flag enables auto-restart on code changes (development mode)
- Backend API documentation available at `http://localhost:8000/docs`

**Test it works:**
```bash
curl http://localhost:8000/forms
# Should return list of forms as JSON
```

---

## Step 4: Install Frontend Dependencies

**Open a NEW terminal tab/window (keep backend running), then:**

```bash
cd frontend
npm install
```

**What this does:**
- Installs all frontend dependencies (Next.js, React, Tailwind, Zustand, etc.)
- Creates node_modules directory

---

## Step 5: Start Frontend Development Server

**In your frontend terminal:**

```bash
npm run dev
```

**Expected Output:**
```
  ▲ Next.js 16.3.0
  - Local:        http://localhost:3000
  - Environments: .env.development.local

✓ Ready in 2.5s
```

**What this does:**
- Starts Next.js development server on `http://localhost:3000`
- Enables hot-reload (code changes refresh instantly)
- Tailwind CSS compilation

---

## Step 6: Test Everything

### Access the Application

**Open in your browser:**

1. **Dashboard (Forms List):** http://localhost:3000
   - See 4 forms (3 published, 1 draft)
   - Response counts showing
   - Edit, delete, duplicate, publish buttons

2. **Test Form Filling (Respondent Flow):**
   - http://localhost:3000/to/1 - Software Engineering Survey
   - http://localhost:3000/to/2 - Product Feedback
   - http://localhost:3000/to/3 - Tech Conference
   - Experience one-question-at-a-time interface
   - Try keyboard navigation (Enter key advances)
   - Try submitting a response

3. **View Results:**
   - http://localhost:3000/results/1 - See all responses to Form 1
   - http://localhost:3000/results/2 - See all responses to Form 2
   - http://localhost:3000/results/3 - See all responses to Form 3
   - Check analytics (completion rate, response counts)

4. **Test Builder:**
   - Click "Edit" on Form 1
   - Try adding a question
   - Try reordering questions (drag-drop)
   - Try deleting a question
   - Try publishing/unpublishing
   - See live preview update in real-time

5. **Test Draft Form:**
   - Click Form 4 ("My Draft Form")
   - Add questions
   - Try different question types
   - Don't publish (stays as draft)

### Verify All Features

#### Core Features Checklist

- [ ] **Form Builder**
  - [ ] Can create questions
  - [ ] Can edit question titles/descriptions
  - [ ] Can reorder questions via drag-drop
  - [ ] Can delete questions
  - [ ] Can toggle required/optional
  - [ ] All 8 question types available
  - [ ] Live preview working

- [ ] **Form Management**
  - [ ] Forms list showing all 4 forms
  - [ ] Response count accurate
  - [ ] Can duplicate a form
  - [ ] Can rename a form
  - [ ] Can publish/unpublish
  - [ ] Can delete a form
  - [ ] Shareable link generated for published forms

- [ ] **Respondent Flow (One-Question-at-a-Time)**
  - [ ] Starts with first question only
  - [ ] Each click advances to next question
  - [ ] Progress bar updating
  - [ ] Smooth transitions between questions
  - [ ] Can go back to previous questions
  - [ ] Required field validation working
  - [ ] Email validation on email fields
  - [ ] Number validation on number fields
  - [ ] Thank you screen after submit
  - [ ] No auth required (public link works)

- [ ] **Results Dashboard**
  - [ ] Shows all responses in table
  - [ ] Analytics section visible
  - [ ] Completion rate displayed
  - [ ] Total responses count correct
  - [ ] Per-question statistics showing
  - [ ] Value distribution for choice questions showing

- [ ] **Bonus Features**
  - [ ] CSV export button working
  - [ ] Dark mode toggle (if implemented)
  - [ ] Animations smooth (no jank)

---

## Troubleshooting

### Backend won't start

**Error:** `ModuleNotFoundError: No module named 'fastapi'`
- **Solution:** Make sure you're in the venv. Run: `source venv/bin/activate`

**Error:** `Address already in use :8000`
- **Solution:** Backend already running. Kill it: `lsof -i :8000` then `kill -9 <PID>`

### Frontend won't start

**Error:** `Cannot find module 'next'`
- **Solution:** Install dependencies: `npm install`

**Error:** `EADDRINUSE: address already in use :::3000`
- **Solution:** Port 3000 already in use. Kill it or use different port: `npm run dev -- -p 3001`

### Backend can't connect to database

**Error:** `sqlite:///./typeform_clone.db` not found
- **Solution:** Database file should be created automatically. If not, manually run: `python seed.py`

### Frontend can't reach backend API

**Error:** `Failed to fetch` when submitting form
- **Solution:** 
  - Verify backend is running: `http://localhost:8000/docs`
  - Check CORS config in `/backend/main.py`
  - Verify frontend API client points to right URL

---

## Quick Troubleshoot Script

If something isn't working, run this:

```bash
# Terminal 1: Check backend
cd backend
source venv/bin/activate
curl http://localhost:8000/forms

# Terminal 2: Check frontend build
cd frontend
npm run build  # Check for build errors

# Terminal 3: Check database
cd backend
python -c "from database import SessionLocal; db = SessionLocal(); print('DB OK')"

# Re-seed if needed
cd backend
python seed.py
```

---

## Development Commands

### Backend

```bash
# Run server with reload
uvicorn main:app --reload

# Check API docs
# Visit http://localhost:8000/docs

# Re-seed database
python seed.py

# Interactive shell
python
>>> from database import SessionLocal
>>> db = SessionLocal()
>>> from models import Form
>>> print(db.query(Form).count())  # Should print 4
```

### Frontend

```bash
# Development server
npm run dev

# Build for production
npm run build

# Start production build
npm start

# Lint code
npm run lint
```

---

## What Each Seeded Form Tests

### Form 1: Software Engineering Survey
- **Tests:** Multiple question types, required fields, email validation, rating scale, long text
- **Best for:** Verifying form builder features and respondent flow

### Form 2: Product Feedback
- **Tests:** Dropdown, checkbox (multi-select), number input, rating
- **Best for:** Testing advanced input types and analytics

### Form 3: Tech Conference Registration
- **Tests:** Email validation, dropdown, yes/no toggle
- **Best for:** Simple real-world example

### Form 4: Empty Draft
- **Tests:** Builder from scratch
- **Best for:** Creating new forms and testing publish workflow

---

## Data Structure

### Database Schema

```
Users (1)
  ↓
Forms (4)
  ├─ Questions (varies per form)
  └─ FormResponses (10 total)
       └─ Answers (multiple per response)
```

### Sample Responses Location

```
Form 1: 3 responses (Alice, Bob, Charlie)
Form 2: 3 responses (3 feedback submissions)
Form 3: 3 responses (Diana, Eve, Frank)
Form 4: 0 responses (draft only)
```

---

## API Endpoints Available

All endpoints tested with seeded data:

```
# Forms
GET    /forms                    # List all forms
GET    /forms/{id}               # Get single form
POST   /forms                    # Create form
PUT    /forms/{id}               # Update form
DELETE /forms/{id}               # Delete form

# Questions (Bulk Sync)
PUT    /forms/{id}/questions     # Update all questions

# Responses
POST   /forms/{id}/responses     # Submit response
GET    /forms/{id}/responses     # Get all responses

# Analytics
GET    /forms/{id}/analytics     # Get form analytics

# Export
GET    /forms/{id}/export-csv    # Export as CSV
```

**Full docs:** http://localhost:8000/docs

---

## Next Steps After Running

1. **Explore the Code:**
   - Read `/frontend/src/app/page.tsx` - Dashboard
   - Read `/frontend/src/app/builder/[id]/page.tsx` - Builder
   - Read `/frontend/src/app/to/[id]/page.tsx` - Respondent flow
   - Read `/frontend/src/app/results/[id]/page.tsx` - Results

2. **Modify Sample Data:**
   - Edit `/backend/seed.py` to add more forms/responses
   - Run `python seed.py` again to refresh

3. **Deploy:**
   - Follow `/DEPLOYMENT.md` for production setup

4. **Understand Architecture:**
   - See `/API.md` for complete API documentation
   - See `README.md` for high-level overview

---

## Summary

You now have:

✅ Backend running on http://localhost:8000
✅ Frontend running on http://localhost:3000
✅ Database seeded with 4 forms and 10 responses
✅ All features ready to test
✅ Full sample data to verify functionality

**Total setup time:** ~5 minutes

Start at http://localhost:3000 and explore!

