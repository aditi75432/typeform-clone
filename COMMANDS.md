# Quick Commands Reference

## One-Time Setup

```bash
# Backend setup
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Frontend setup
cd frontend
npm install
```

## Starting the Application

### Terminal 1: Backend
```bash
cd backend
source venv/bin/activate  # Windows: venv\Scripts\activate
python seed.py            # Seed database with sample data
uvicorn main:app --reload # Start server on http://localhost:8000
```

### Terminal 2: Frontend
```bash
cd frontend
npm run dev               # Start on http://localhost:3000
```

## Access Points

**Dashboard:** http://localhost:3000
**Backend API Docs:** http://localhost:8000/docs

**Test Forms:**
- Form 1 (Survey): http://localhost:3000/to/1
- Form 2 (Feedback): http://localhost:3000/to/2
- Form 3 (Conference): http://localhost:3000/to/3

**Results:**
- Form 1 Results: http://localhost:3000/results/1
- Form 2 Results: http://localhost:3000/results/2
- Form 3 Results: http://localhost:3000/results/3

**Builder:**
- Edit Form 1: http://localhost:3000/builder/1
- Edit Form 4 (Draft): http://localhost:3000/builder/4

## Common Commands

### Backend
```bash
# Re-seed database
python seed.py

# Test API
curl http://localhost:8000/forms

# Check API docs
# Visit http://localhost:8000/docs

# Database query
python -c "from database import SessionLocal; from models import Form; db = SessionLocal(); print(f'Total forms: {db.query(Form).count()}')"
```

### Frontend
```bash
# Build for production
npm run build

# Start production build
npm start

# Lint code
npm run lint
```

## Troubleshooting Commands

```bash
# Kill processes on ports
# macOS/Linux
lsof -i :8000  # Find backend
lsof -i :3000  # Find frontend
kill -9 <PID>

# Windows
netstat -ano | findstr :8000
taskkill /PID <PID> /F

# Reset everything
rm -rf backend/typeform_clone.db
python seed.py

# Reinstall dependencies
pip install -r requirements.txt --force-reinstall
npm install --legacy-peer-deps
```

## Deployment Commands

```bash
# Build frontend
cd frontend
npm run build

# Deploy to Vercel
vercel deploy

# Backend on Railway
railway link
railway deploy
```

## Testing

```bash
# Test form creation
curl -X POST http://localhost:8000/forms \
  -H "Content-Type: application/json" \
  -d '{"title":"Test Form"}'

# Test form list
curl http://localhost:8000/forms

# Test response submission
curl -X POST http://localhost:8000/forms/1/responses \
  -H "Content-Type: application/json" \
  -d '{"is_completed":true,"answers":[{"question_id":1,"value":"Test"}]}'

# Get responses
curl http://localhost:8000/forms/1/responses

# Get analytics
curl http://localhost:8000/forms/1/analytics

# Export CSV
curl http://localhost:8000/forms/1/export-csv
```

---

**That's it! You're ready to go.** 🚀

