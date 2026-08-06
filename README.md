# Typeform Clone

A full-stack conversational form builder inspired by Typeform. Built with Next.js 16 (App Router) + TypeScript on the frontend and FastAPI + SQLite on the backend.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Tech Stack](#tech-stack)
3. [Project Structure](#project-structure)
4. [Quick Start](#quick-start)
5. [Environment Variables](#environment-variables)
6. [Features](#features)
7. [API Reference](#api-reference)
8. [Database Schema](#database-schema)
9. [Architecture Decisions](#architecture-decisions)
10. [Bonus Features](#bonus-features)
11. [Deployment](#deployment)
12. [Troubleshooting](#troubleshooting)
13. [Known Limitations / Coming Soon](#known-limitations--coming-soon)

---

## Project Overview

This project replicates the core Typeform experience:

- A **form builder** (Create tab) where creators drag, reorder, and configure questions.
- A **respondent flow** (`/to/:id`) presenting one question at a time with animated vertical slide transitions.
- A **results dashboard** (Results tab) with aggregate analytics, per-question distributions, and individual response drill-downs.
- A **Connect tab** with placeholder integrations (Webhooks, Google Sheets, Slack, Zapier, Email).
- A **Share tab** with a publish/unpublish toggle and copy-link flow.

Authentication is mocked with a single hard-coded creator account (`creator@typeformclone.com`). All forms are scoped to that user.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| State management | Zustand |
| Drag-and-drop | @dnd-kit/core + @dnd-kit/sortable |
| Animations | Framer Motion |
| Icons | Lucide React |
| Backend framework | FastAPI (Python 3.11+) |
| ORM | SQLAlchemy |
| Database | SQLite (`typeform.db`, auto-created) |
| Schema validation | Pydantic v2 |
| Package manager | pnpm (frontend) / pip (backend) |

---

## Project Structure

```
typeform-clone/
├── README.md                            # This file (single source of truth)
│
├── backend/
│   ├── main.py                          # FastAPI app — all route handlers + validation
│   ├── models.py                        # SQLAlchemy ORM models
│   ├── schemas.py                       # Pydantic request/response schemas
│   ├── database.py                      # DB engine, session factory, Base
│   ├── requirements.txt                 # Python dependencies
│   └── typeform.db                      # SQLite database (auto-created on startup)
│
└── frontend/
    ├── package.json
    ├── next.config.ts
    └── src/
        ├── app/
        │   ├── layout.tsx               # Root layout + ToastProvider
        │   ├── globals.css              # Tailwind v4 theme tokens
        │   ├── page.tsx                 # Dashboard (workspace)
        │   ├── builder/[id]/
        │   │   ├── page.tsx             # Form builder (Create tab)
        │   │   ├── connect/page.tsx     # Connect tab
        │   │   └── share/page.tsx       # Share tab
        │   ├── results/[id]/page.tsx    # Results & analytics
        │   └── to/[id]/page.tsx         # Respondent flow
        ├── components/
        │   ├── FormQuestion.tsx         # Renders a question for respondents
        │   ├── QuestionEditor.tsx       # Editable question in the builder canvas
        │   ├── QuestionSettings.tsx     # Right-panel settings for a question
        │   ├── SortableSidebarItem.tsx  # Draggable question row in the sidebar
        │   └── Toast.tsx                # Toast notification system (provider + hook)
        ├── lib/
        │   └── api.ts                   # All API calls (typed fetch wrapper)
        ├── store/
        │   └── formStore.ts             # Zustand store for builder state
        └── types/
            └── index.ts                 # Shared TypeScript interfaces
```

---

## Quick Start

### Prerequisites

- Node.js 20+ and pnpm
- Python 3.11+

### 1. Clone the repo

```bash
git clone https://github.com/aditi75432/typeform-clone.git
cd typeform-clone
```

### 2. Start the backend

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

The API is now running at `http://localhost:8000`.
The SQLite database (`typeform.db`) is auto-created on first startup.
Interactive docs: `http://localhost:8000/docs`

### 3. Start the frontend

```bash
cd frontend
pnpm install
pnpm dev
```

Open `http://localhost:3000` in your browser.

---

## Environment Variables

### Frontend — `frontend/.env.local`

| Variable | Default | Description |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000` | Backend API base URL. Override for production. |

```bash
echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > frontend/.env.local
```

### Backend

No environment variables are required for local development. For production:

| Variable | Description |
|---|---|
| `DATABASE_URL` | Override the SQLite path with a PostgreSQL DSN (e.g. `postgresql://user:pass@host/db`). |

---

## Features

### Dashboard (`/`)

- Grid of all forms with published/draft status badges.
- **Create** a new form — navigates directly to the builder.
- **Rename** a form inline via the card action menu.
- **Duplicate** a form including all its questions.
- **Publish / Unpublish** toggle from the card menu with optimistic UI update.
- **Share modal** — copies the public respondent URL to the clipboard.
- **Open live form** shortcut (disabled when unpublished).
- **Delete** with a confirmation prompt.
- Search/filter forms by title.
- Sidebar shows the total response count across all forms.

### Form Builder — Create tab (`/builder/:id`)

- **8 question types**: Short text, Long text, Multiple choice, Dropdown, Email, Number, Yes/No, Rating.
- **Drag-and-drop reordering** in the left sidebar (powered by @dnd-kit).
- **Inline title editing** for both the form name and each question.
- **Right panel with 3 tabs:**
  - **Question** — required toggle, optional description, choice list (MC/Dropdown), rating scale.
  - **Theme** — background color swatches and font picker (coming soon, clearly labelled).
  - **Ending** — thank-you title, subtitle, and CTA button label (coming soon, clearly labelled).
- **Save** persists the full question list via a bulk-sync API call.
- **Publish / Update** button publishes a draft or saves changes to a live form.
- Toast notifications confirm every save and publish action.

### Connect tab (`/builder/:id/connect`)

Placeholder integration cards with "Coming soon" badges:

- Webhooks
- Email notifications
- Google Sheets
- Slack
- Zapier

### Share tab (`/builder/:id/share`)

- **Publish status card** — toggle publish state with a single button.
- **Copy public link** — writes the respondent URL (`/to/:id`) to the clipboard.
- Placeholder tiles for QR Code, Embed, Email campaign, and Team share (all clearly labelled coming soon).

### Respondent Flow (`/to/:id`)

- One question per screen with **vertical slide animations** (Framer Motion spring physics).
- **Top progress bar** showing how far through the form the respondent is.
- **Question counter** (`3 / 8`) in the top-right corner.
- **Keyboard navigation**: `Arrow Down` / `Arrow Up` to advance or go back (suppressed inside text inputs).
- **Up/Down navigation buttons** fixed in the bottom-right corner.
- **Client-side inline validation** — shows an error message and a shake animation on the current question.
- **Unpublished guard** — shows a locked screen if the form has not been published yet.
- **Thank-you screen** on successful submission.

### Results tab (`/results/:id`)

- **Summary stats**: total responses, completion count, and a completion-rate progress bar.
- **Per-question stats**: answer count, skip count, and a value-distribution bar chart for choice/rating questions with the top answer highlighted.
- **Individual response drill-down**: click any row in the responses table to open a modal showing every answer for that submission; navigate between responses with Prev / Next.
- **CSV Export** button (calls `GET /forms/:id/export-csv`).
- Full four-tab navigation bar (Create / Results / Connect / Share).

---

## API Reference

Base URL: `http://localhost:8000`
Interactive Swagger UI: `GET /docs`

### Forms

| Method | Path | Description |
|---|---|---|
| `GET` | `/forms` | List all forms for the default user (includes `response_count`). |
| `POST` | `/forms` | Create a new form. Body: `{ "title": string }` |
| `GET` | `/forms/:id` | Get a form with all its questions. |
| `PUT` | `/forms/:id` | Update form metadata. Body: `{ "title"?, "is_published"? }` |
| `DELETE` | `/forms/:id` | Delete a form and cascade-delete all questions and responses. |

### Questions

| Method | Path | Description |
|---|---|---|
| `PUT` | `/forms/:id/questions` | Bulk-sync the full question list. Replaces all existing questions. |

Question object shape:

```json
{
  "type": "short_text",
  "title": "What is your name?",
  "description": null,
  "is_required": true,
  "order": 0,
  "properties": {
    "choices": ["Option A", "Option B"],
    "scale": 5
  }
}
```

Allowed `type` values: `short_text`, `long_text`, `multiple_choice`, `dropdown`, `email`, `number`, `yes_no`, `rating`.

### Responses

| Method | Path | Description |
|---|---|---|
| `POST` | `/forms/:id/responses` | Submit a response. Server validates required fields and type formats. |
| `GET` | `/forms/:id/responses` | Get all responses for a form (used by the Results page). |

Submit body:

```json
{
  "is_completed": true,
  "answers": [
    { "question_id": 1, "value": "Alice" },
    { "question_id": 2, "value": "alice@example.com" }
  ]
}
```

Server-side validation on submit:
- Form must exist and be published (400 if not).
- Every submitted `question_id` must belong to this form (422 if not).
- Required questions must have a non-empty answer (422 if missing).
- Type-specific format checks: valid email regex, parseable number, value within allowed choices, `Yes`/`No` for yes_no, integer within rating scale.

### Analytics & Export (Bonus)

| Method | Path | Description |
|---|---|---|
| `GET` | `/forms/:id/analytics` | Completion rate, per-question answer counts, and value distribution. |
| `GET` | `/forms/:id/export-csv` | Returns `{ csv_data, filename }` — raw CSV string + suggested filename. |

Analytics response shape:

```json
{
  "form_id": 1,
  "total_responses": 42,
  "completed_responses": 38,
  "completion_rate": 90.5,
  "questions_stats": [
    {
      "question_id": 1,
      "question_title": "How satisfied are you?",
      "answer_count": 40,
      "skip_count": 2,
      "value_distribution": { "5": 20, "4": 12, "3": 8 }
    }
  ]
}
```

---

## Database Schema

```
users
  id            INTEGER  PRIMARY KEY
  email         TEXT     UNIQUE NOT NULL
  name          TEXT

forms
  id            INTEGER  PRIMARY KEY
  owner_id      INTEGER  FK -> users.id
  title         TEXT     NOT NULL
  is_published  BOOLEAN  DEFAULT false
  created_at    DATETIME DEFAULT now()

questions
  id            INTEGER  PRIMARY KEY
  form_id       INTEGER  FK -> forms.id  (CASCADE DELETE)
  type          TEXT     NOT NULL
  title         TEXT     NOT NULL
  description   TEXT
  is_required   BOOLEAN  DEFAULT false
  order         INTEGER  NOT NULL
  properties    JSON     -- e.g. {"choices":["A","B"]} or {"scale":5}

form_responses
  id            INTEGER  PRIMARY KEY
  form_id       INTEGER  FK -> forms.id  (CASCADE DELETE)
  submitted_at  DATETIME DEFAULT now()
  is_completed  BOOLEAN  DEFAULT false

answers
  id            INTEGER  PRIMARY KEY
  response_id   INTEGER  FK -> form_responses.id  (CASCADE DELETE)
  question_id   INTEGER  FK -> questions.id        (CASCADE DELETE)
  value         TEXT
```

---

## Architecture Decisions

### Bulk-sync for questions (`PUT /forms/:id/questions`)

Instead of individual create/update/delete question endpoints, the frontend sends the complete final list of questions on every save. The backend wipes existing questions and inserts the new set. This eliminates synchronisation bugs from partial updates and makes the Zustand store the single source of truth during editing.

### Zustand for builder state

All in-flight edits live in the Zustand `formStore`. Changes are only flushed to the backend when the user explicitly clicks **Save** or **Publish**. This keeps every keystroke instant and avoids unnecessary network traffic.

### Client-side + server-side validation (dual layer)

Validation runs on both layers intentionally. The client catches errors immediately and gives inline feedback with a shake animation so the respondent never leaves the question. The backend independently re-validates every submission, so the API cannot be abused by bypassing the frontend.

### Mocked authentication

A single user (`creator@typeformclone.com`) is auto-created on the first request and reused for all subsequent requests via `get_current_user_id`. This satisfies assignment scope without requiring a full auth system. All forms are scoped to this user.

### JSON `properties` column on `questions`

Storing question-specific config in a single JSON column keeps the schema flat while still supporting arbitrary per-type metadata:
- Multiple choice / Dropdown: `{ "choices": ["A", "B", "C"] }`
- Rating: `{ "scale": 5 }`

---

## Bonus Features

| Feature | Location |
|---|---|
| Analytics endpoint with value distribution | `GET /forms/:id/analytics` |
| CSV export endpoint | `GET /forms/:id/export-csv` |
| CSV export button in the UI | Results page header |
| Drag-and-drop question reordering | Builder left sidebar |
| Keyboard navigation in respondent flow | Arrow Up / Down |
| Individual response drill-down modal | Results page responses table |
| Connect tab (integration placeholders) | `/builder/:id/connect` |
| Share tab with publish toggle and copy link | `/builder/:id/share` |
| Publish/unpublish from dashboard card menu | Dashboard |
| Toast notification system | All pages (via `useToast` hook) |
| Unpublished form guard screen | Respondent flow |
| Shake animation on validation error | Respondent flow |
| Partial completion tracking (`is_completed`) | Backend `form_responses` table |

---

## Deployment

### Frontend (Vercel)

1. Push to GitHub.
2. Import the repo on [vercel.com](https://vercel.com), set root directory to `frontend/`.
3. Add environment variable: `NEXT_PUBLIC_API_URL=https://your-backend-url.com`
4. Deploy.

### Backend options

**Railway (easiest)**
```bash
npm i -g @railway/cli
railway login
cd backend
railway init
railway up
```

**Render**
- New Web Service → connect repo → root directory: `backend/`
- Build command: `pip install -r requirements.txt`
- Start command: `uvicorn main:app --host 0.0.0.0 --port 8000`

**PostgreSQL in production**

Update `database.py` to read `DATABASE_URL` from the environment:

```python
import os
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./typeform.db")
engine = create_engine(DATABASE_URL)
```

---

## Troubleshooting

| Symptom | Fix |
|---|---|
| "Failed to load forms" on dashboard | Confirm the backend is running at `localhost:8000` and `NEXT_PUBLIC_API_URL` is set correctly. |
| "Form is not available" in respondent flow | The form must be published. Use the Publish button in the builder or the dashboard card menu. |
| Drag-and-drop not working | Check the browser console. Ensure no ad-blocker is interfering with pointer events. |
| `database is locked` (SQLite) | SQLite has concurrency limits. Restart the backend. Use PostgreSQL for production. |
| Slack icon error (lucide-react) | The `Slack` export was removed from lucide-react. The codebase uses `MessageSquare` as a replacement. |

---

## Known Limitations / Coming Soon

- **Authentication** is mocked. A real system would use JWT or session cookies with proper registration.
- **Theme customisation** (background color, font) UI is present but not persisted to the backend.
- **Ending screen** (custom thank-you title/subtitle/button) UI is present but not persisted.
- **Integrations** (Webhooks, Sheets, Slack, Zapier, Email) show clearly-labelled placeholder cards.
- **Sharing methods** (QR code, embed, email campaign, team share) show clearly-labelled placeholder cards.
- **Database** uses SQLite for simplicity. Swap for PostgreSQL in production via `DATABASE_URL`.
- **File uploads** and image question types are not implemented.
