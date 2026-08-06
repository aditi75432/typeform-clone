# Quick Start Guide - Typeform Clone

Get the application running locally in 5 minutes.

## Prerequisites

- Node.js 18+ and npm/yarn
- Python 3.10+
- Git

## 1. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Seed the database with sample data
python seed.py

# Start the backend server (runs on http://localhost:8000)
uvicorn main:app --reload
```

Expected output:
```
✅ Seed data successfully injected!
📋 Created 3 published forms with sample responses:
   - Form 1 ID: 1 - Software Engineering Survey (6 questions, 3 responses)
   - Form 2 ID: 2 - Product Feedback (5 questions, 3 responses)
   - Form 3 ID: 3 - Tech Conference Registration (4 questions, 3 responses)
   - Form 4 ID: 4 - Draft Form (empty, unpublished)
```

## 2. Frontend Setup

In a new terminal:

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install
# or if using yarn:
yarn install

# Start the development server (runs on http://localhost:3000)
npm run dev
# or:
yarn dev
```

## 3. Access the Application

Open your browser and go to:

- **Dashboard:** http://localhost:3000
- **Form 1 (Respondent):** http://localhost:3000/to/1
- **Form 2 (Respondent):** http://localhost:3000/to/2
- **Form 3 (Respondent):** http://localhost:3000/to/3
- **Results Dashboard:** http://localhost:3000/results/1

## 4. Test the Full Flow

### Create a Form
1. Go to http://localhost:3000
2. Click "Create a typeform"
3. Add questions using the builder
4. Click "Publish"
5. Share the link (or manually navigate to `/to/{form_id}`)

### Fill a Form
1. Visit any published form link (e.g., /to/1)
2. Answer questions one at a time (Typeform-style)
3. Click Submit
4. See thank you screen

### View Results
1. Go to http://localhost:3000/results/1
2. See all responses in a table
3. View analytics and statistics

## Testing All Question Types

The seeded data includes:

- **short_text** - "What is your name?"
- **email** - "What's your email?"
- **multiple_choice** - "Which framework do you enjoy..."
- **rating** - "How would you rate..."
- **yes_no** - "Do you work remotely?"
- **dropdown** - "How frequently do you use it?"
- **checkbox** - "Which features do you use?"
- **long_text** - "What is the biggest challenge..."

Form 1 demonstrates basic question types with validation.
Form 2 showcases dropdowns, checkboxes, and numbers.
Form 3 shows a simpler event registration form.

## Troubleshooting

### Backend won't start
```bash
# Make sure port 8000 is free
# Kill any process on port 8000, or specify a different port:
uvicorn main:app --reload --port 8001

# Make sure virtual environment is activated:
source venv/bin/activate  # macOS/Linux
venv\Scripts\activate      # Windows
```

### Frontend won't start
```bash
# Make sure port 3000 is free
# Clear Next.js cache:
rm -rf .next

# Reinstall dependencies:
rm -rf node_modules
npm install
npm run dev
```

### CORS errors
- Make sure backend is running on http://localhost:8000
- Frontend should be on http://localhost:3000
- Check that `allow_origins` in backend/main.py includes http://localhost:3000

### Database errors
```bash
# Reset database (this will delete all data):
rm backend/forms.db  # Delete SQLite database

# Reseed:
python backend/seed.py
```

## Next Steps

- **Explore the code:** Check `/DOCS_INDEX.md` for complete documentation
- **Read the API:** See `/API.md` for all endpoints
- **Setup guide:** See `/SETUP.md` for more detailed instructions
- **Deployment:** See `/DEPLOYMENT.md` for production deployment

## Key Features Included

✅ Form builder with drag-and-drop reordering
✅ 11+ question types
✅ One-question-at-a-time respondent flow
✅ Results dashboard with analytics
✅ CSV export
✅ Form publishing and sharing
✅ Sample data seeding
✅ Full validation (frontend + backend)
✅ Beautiful animations with Framer Motion
✅ Production-ready code with detailed comments

## Database Schema

The application uses SQLite with these tables:

- **users** - Form creators
- **forms** - Form metadata (title, published status)
- **questions** - Questions within forms (with type and properties)
- **form_responses** - Submissions (one row per respondent)
- **answers** - Individual answers (one row per question per respondent)

See `/API.md` for the complete schema documentation.

## Support

If you encounter issues:

1. Check the debug output in terminal
2. Read the error message carefully
3. See `/SETUP.md` for common issues
4. Review code comments - everything is documented

Enjoy building with Typeform Clone!
