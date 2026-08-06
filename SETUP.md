# Setup and Development Guide

This guide covers everything needed to set up, develop, and deploy the Typeform Clone application locally and to production.

## Prerequisites

### System Requirements
- **macOS, Linux, or Windows** (with WSL2)
- **Git** installed and configured
- **Node.js 18+** (check with `node --version`)
- **npm or pnpm** (Node package manager)
- **Python 3.10+** (check with `python3 --version`)
- **pip** (Python package manager)

### Accounts Needed (Optional for Deployment)
- GitHub account (for code hosting)
- Vercel account (for frontend hosting)
- Railway, Render, or similar for backend hosting

## Local Development Setup

### Step 1: Clone the Repository

```bash
git clone https://github.com/your-username/typeform-clone.git
cd typeform-clone
```

### Step 2: Backend Setup

Backend runs on port 8000 and provides the REST API.

```bash
# Navigate to backend directory
cd backend

# Create a Python virtual environment (recommended)
python3 -m venv venv

# Activate virtual environment
# On macOS/Linux:
source venv/bin/activate
# On Windows:
venv\Scripts\activate

# Install dependencies from requirements.txt
pip install -r requirements.txt

# Verify installation
pip list
```

**Understanding the backend setup:**
- The virtual environment isolates Python dependencies for this project
- `requirements.txt` lists all Python packages needed
- Activation varies by OS; copy the correct command above

### Step 3: Run the Backend Server

```bash
# Make sure you're in the backend directory with venv activated
cd backend
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

**Expected output:**
```
INFO:     Uvicorn running on http://0.0.0.0:8000
INFO:     Application startup complete
```

**What this means:**
- `--reload` watches files and restarts on changes (development only)
- `--host 0.0.0.0` listens on all network interfaces
- `--port 8000` runs on port 8000
- Interactive API docs available at `http://localhost:8000/docs`

**Test the backend:**
Open your browser to http://localhost:8000/docs and you should see the Swagger UI with all API endpoints documented.

### Step 4: Frontend Setup

Frontend runs on port 3000 and provides the user interface.

```bash
# Open a NEW terminal window (keep backend running in the first)
cd frontend

# Install dependencies
npm install
# or if you have pnpm:
pnpm install

# Create environment file
echo 'NEXT_PUBLIC_API_URL=http://localhost:8000' > .env.local
```

**About .env.local:**
- `NEXT_PUBLIC_` prefix makes variables accessible in the browser
- This points the frontend to your local backend
- Never commit `.env.local` to git

### Step 5: Run the Frontend Server

```bash
# In the frontend directory
npm run dev
# or
pnpm dev
```

**Expected output:**
```
> next dev

  ▲ Next.js 16.0.0
  - Local:        http://localhost:3000
```

**Test the frontend:**
1. Open http://localhost:3000 in your browser
2. You should see the Typeform dashboard
3. Click "Create a new typeform"
4. You should be taken to the form builder

### Step 6: Verify Both Servers Are Running

You should have two terminal windows:

**Terminal 1 - Backend:**
```bash
cd backend
source venv/bin/activate  # or venv\Scripts\activate on Windows
python -m uvicorn main:app --reload
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

## Full Development Workflow

### Making Backend Changes

1. Edit Python files in `backend/`
2. Save the file
3. Backend automatically reloads (uvicorn --reload)
4. Test the API at http://localhost:8000/docs
5. Frontend automatically picks up API changes on next request

**Example: Adding a new endpoint**

```python
# In backend/main.py
@app.get("/forms/{form_id}/summary")
def get_form_summary(form_id: int, db: Session = Depends(get_db)):
    """Get a quick summary of form responses."""
    # Your code here
    pass
```

Then test at http://localhost:8000/docs

### Making Frontend Changes

1. Edit React/TypeScript files in `frontend/src/`
2. Save the file
3. Next.js automatically hot-reloads in the browser
4. You see changes instantly without refresh

**Example: Editing the dashboard**

```tsx
// In frontend/src/app/page.tsx
export default function Dashboard() {
  // Changes here are instantly visible
  return (
    <div>Hello World</div>
  )
}
```

### Database Management

The SQLite database is stored at `backend/typeform_clone.db`

**To reset the database (start fresh):**
```bash
# Stop the backend server (Ctrl+C)
cd backend
rm typeform_clone.db
# Restart backend server
python -m uvicorn main:app --reload
```

The database tables are automatically created on startup by this code in `main.py`:
```python
Base.metadata.create_all(bind=engine)
```

**To inspect the database:**
Install a SQLite viewer:
- macOS: `brew install sqlite3`
- Linux: `sudo apt-get install sqlite3`
- Windows: Download SQLite Studio

Then open: `backend/typeform_clone.db`

## Testing Your Implementation

### Create a Test Form

1. Navigate to http://localhost:3000
2. Click "Create a new typeform"
3. Add 3-4 questions of different types
4. Click "Publish"
5. Click "Preview" to see the respondent view
6. Answer the questions
7. Submit
8. Go to Results tab to see the response

### Test Each Component

**Dashboard:**
- [ ] Create form appears
- [ ] Forms list displays
- [ ] Search filters forms
- [ ] Rename works
- [ ] Duplicate works
- [ ] Delete works

**Form Builder:**
- [ ] Add different question types
- [ ] Drag to reorder questions
- [ ] Edit question text
- [ ] Toggle required
- [ ] Save works (see "Saved" flash)
- [ ] Publish changes from draft to published

**Respondent Flow:**
- [ ] One question at a time displays
- [ ] Progress bar updates
- [ ] Navigation buttons work
- [ ] Required validation works
- [ ] Form submission succeeds
- [ ] Thank you screen displays

**Results Dashboard:**
- [ ] Response count updates
- [ ] Completion rate calculates
- [ ] Summary view shows statistics
- [ ] Responses table displays all answers
- [ ] Export CSV downloads file

## Code Organization and Best Practices

### Frontend Structure

```
frontend/src/
├── app/
│   ├── page.tsx           # Dashboard page
│   ├── builder/[id]/      # Form builder
│   ├── to/[id]/           # Respondent flow
│   ├── results/[id]/      # Analytics
│   ├── layout.tsx         # Root layout
│   └── globals.css        # Global styles
├── components/
│   ├── FormQuestion.tsx   # Renders a question for respondent
│   ├── QuestionEditor.tsx # Edits a question in builder
│   ├── QuestionSettings.tsx
│   └── SortableSidebarItem.tsx
├── store/
│   └── formStore.ts       # Zustand state management
├── lib/
│   └── api.ts             # API client
└── types/
    └── index.ts           # TypeScript types
```

### Backend Structure

```
backend/
├── main.py        # All API routes
├── models.py      # SQLAlchemy ORM models
├── schemas.py     # Pydantic validation schemas
├── database.py    # Database connection setup
├── requirements.txt
└── typeform_clone.db  # SQLite database file
```

### Key Design Patterns

**Frontend:**
- **One-directional data flow:** Components → Zustand store → API
- **Props drilling avoided:** Global state with Zustand
- **Component composition:** Small, focused components
- **Type safety:** TypeScript strict mode

**Backend:**
- **Validation at boundary:** Pydantic schemas validate all input
- **Database abstraction:** SQLAlchemy ORM prevents SQL injection
- **Relationship management:** Foreign keys maintain data integrity
- **REST conventions:** GET, POST, PUT, DELETE methods follow REST

## Debugging

### Frontend Issues

**Page shows blank:**
1. Check browser console (F12 → Console tab)
2. Check network tab to see API calls
3. Verify backend is running on port 8000

**API calls fail with CORS error:**
1. Check CORS middleware in `backend/main.py`
2. Verify `allow_origins` includes your frontend URL
3. For development: `allow_origins=["http://localhost:3000"]`

**State not updating:**
1. Check Zustand store in `formStore.ts`
2. Verify component is calling store actions
3. Add console logs to see state changes

### Backend Issues

**Database locked:**
1. You likely have backend running twice
2. Check for hanging uvicorn processes: `lsof -i :8000`
3. Kill the process: `kill <PID>`
4. Restart backend

**Port already in use:**
1. Backend port 8000 in use:
   ```bash
   lsof -i :8000
   kill <PID>
   ```
2. Frontend port 3000 in use:
   ```bash
   lsof -i :3000
   kill <PID>
   ```

**Validation errors on submit:**
1. Check Pydantic schemas in `schemas.py`
2. Read error message carefully for which field failed
3. Check API docs at http://localhost:8000/docs

### Common Errors

**"Form is not available"**
- Form exists but isn't published
- Form ID is wrong
- Form was deleted

**"Failed to fetch forms"**
- Backend not running
- Wrong API URL in `.env.local`
- CORS not configured

**"Module not found" error in backend**
1. Make sure virtual environment is activated
2. Make sure you installed requirements.txt
3. Reinstall: `pip install -r requirements.txt`

## Performance Tips

### Frontend
- Use React DevTools Profiler to find slow renders
- Check Network tab to see API response times
- Use `npm run build` to test production build locally

### Backend
- Use FastAPI docs at `/docs` to test endpoints
- Check database with SQLite viewer
- Add indexes on frequently queried columns:
  ```python
  form_id = Column(Integer, ForeignKey("forms.id"), index=True)
  ```

## Environment Variables Reference

### Frontend (.env.local)
```
# API base URL for backend
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### Backend (if using .env file)
```
# Database URL (optional, defaults to SQLite)
DATABASE_URL=sqlite:///./typeform_clone.db

# CORS allowed origins (comma-separated)
ALLOWED_ORIGINS=http://localhost:3000,https://yourdomain.com
```

## Stopping Servers

**Clean shutdown:**

Press `Ctrl+C` in each terminal to gracefully stop the servers.

**Force stop if stuck:**

```bash
# Kill backend
lsof -i :8000 | grep -i LISTEN | awk '{print $2}' | xargs kill -9

# Kill frontend
lsof -i :3000 | grep -i LISTEN | awk '{print $2}' | xargs kill -9
```

## Restarting After Stopping

```bash
# Terminal 1: Backend
cd backend
source venv/bin/activate
python -m uvicorn main:app --reload

# Terminal 2: Frontend
cd frontend
npm run dev
```

## Next Steps

After local development is working:

1. **Read the main README.md** for architecture and feature details
2. **Review the code comments** to understand implementation decisions
3. **Test all features** using the testing checklist above
4. **Make changes** to add new features or fix bugs
5. **Deploy** using the deployment guide in README.md

## Getting Help

If you get stuck:

1. **Check the README.md** in the root directory
2. **Search error messages** in browser/terminal
3. **Look at code comments** for implementation details
4. **Check API docs** at http://localhost:8000/docs
5. **Read Pydantic docs** for validation issues
6. **Read Next.js docs** for frontend issues

## Quick Reference

### Useful Commands

```bash
# Backend
source venv/bin/activate           # Activate virtual environment
pip install -r requirements.txt    # Install dependencies
python -m uvicorn main:app --reload  # Start backend server

# Frontend
npm install                         # Install dependencies
npm run dev                         # Start dev server
npm run build                       # Build for production
npm run start                       # Run production build

# Database
sqlite3 backend/typeform_clone.db   # Open database in SQLite

# Git
git status                          # Check status
git add .                           # Stage all changes
git commit -m "message"             # Commit changes
git push                            # Push to remote
```

---

You're now ready to develop! Start with the backend and frontend servers running, then explore the codebase and start building.
