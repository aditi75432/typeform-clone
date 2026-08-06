# Typeform Clone

A full-stack, conversational form builder designed to replicate the intuitive user experience of modern data collection platforms like Typeform.
The application features a dynamic drag-and-drop builder for creators and a seamless, animated, one-question-at-a-time interface for respondents.

### Architecture & Tech Stack

**Frontend**
* **Next.js 16 (App Router):** For server-side rendering, routing, and optimized performance.
* **TypeScript:** Ensuring end-to-end type safety and predictable component behavior.
* **Tailwind CSS & Framer Motion:** For pixel-perfect styling and complex physics-based layout animations.

**Backend**
* **FastAPI:** A modern, high-performance Python framework handling asynchronous API routing and data validation.
* **SQLite & SQLAlchemy:** Providing a lightweight, robust relational database structure and ORM for data persistence.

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

---

## Project Overview

This project replicates the core Typeform experience:

- A **form builder** (Create tab) where creators drag, reorder, and configure questions — including conditional logic jumps and a fully live custom theme editor.
- A **respondent flow** (`/to/:id`) presenting one question at a time with animated vertical slide transitions, conditional branching, and automatic partial-response auto-save.
- A **results dashboard** (`/results/:id`) with aggregate analytics, completion-rate tracking, per-question distributions, individual response drill-downs, and CSV export.
- A **Connect tab** with placeholder integrations (Webhooks, Google Sheets, Slack, Zapier, Email).
- A **Share tab** with a publish/unpublish toggle and copy-link flow.
- **Dark mode** available globally via a toggle in the header, persisted across sessions.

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
├── README.md
│
├── backend/
│   ├── main.py          # FastAPI app — all route handlers, file upload endpoint
│   ├── models.py        # SQLAlchemy ORM models (logic_jumps + theme JSON columns)
│   ├── schemas.py       # Pydantic request/response schemas (LogicJumpSchema added)
│   ├── database.py      # DB engine, session factory, Base
│   ├── requirements.txt # Python dependencies
│   ├── uploads/         # Uploaded files from file_upload questions (auto-created)
│   └── typeform.db      # SQLite database (auto-created on startup)
│
└── frontend/
    ├── package.json
    ├── next.config.ts
    └── src/
        ├── app/
        │   ├── layout.tsx               # Root layout + ToastProvider + AppThemeProvider
        │   ├── globals.css              # Tailwind v4 tokens + dark-mode CSS variables
        │   ├── page.tsx                 # Dashboard (workspace) — dark mode aware
        │   ├── builder/[id]/
        │   │   ├── page.tsx             # Builder: Create / Theme / Logic / Ending tabs
        │   │   ├── connect/page.tsx     # Connect tab
        │   │   └── share/page.tsx       # Share tab
        │   ├── results/[id]/page.tsx    # Results, analytics, completion rate, CSV export
        │   └── to/[id]/page.tsx         # Respondent flow — logic jumps + partial save
        ├── components/
        │   ├── FormQuestion.tsx         # Question renderer + FileUploadInput
        │   ├── QuestionEditor.tsx       # Editable question in the builder canvas
        │   ├── QuestionSettings.tsx     # Right-panel settings for a question
        │   ├── SortableSidebarItem.tsx  # Draggable question row in the sidebar
        │   ├── ThemePanel.tsx           # Live color/font theme editor
        │   ├── LogicJumpsPanel.tsx      # Per-question conditional branching rules
        │   ├── ThemeProvider.tsx        # AppThemeProvider + useAppTheme hook
        │   └── Toast.tsx                # Toast notification system
        ├── lib/
        │   └── api.ts                   # All API calls (typed fetch wrapper)
        ├── store/
        │   └── formStore.ts             # Zustand store (theme + logic_jumps actions)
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
The SQLite database (`typeform.db`) and the `uploads/` directory are auto-created on first startup.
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
- **Dark mode toggle** (sun/moon icon) in the header — persisted in `localStorage`.

### Form Builder — Create tab (`/builder/:id`)

- **12 question types**: Short text, Long text, Multiple choice, Dropdown, Email, Number, Yes/No, Rating, Checkbox, Date, Time, and **File upload**.
- **Drag-and-drop reordering** in the left sidebar (powered by @dnd-kit).
- **Inline title editing** for both the form name and each question.
- **Right panel with 4 tabs:**
  - **Question** — required toggle, optional description, choice list (MC/Dropdown), rating scale.
  - **Logic** — per-question conditional jump rules (see Logic Jumps below).
  - **Theme** — live color and font customisation (see Custom Themes below).
  - **Ending** — thank-you title, subtitle, and CTA button label.
- **Save** persists the full question list and theme via a bulk-sync API call.
- **Publish / Update** button publishes a draft or saves changes to a live form.
- Toast notifications confirm every save and publish action.
- **Dark mode toggle** in the builder header.

#### Logic Jumps (Conditional Branching)

The **Logic** tab in the right panel lets creators add jump rules to any question:

- **Condition types**: `equals`, `not equals`, `contains`, `is answered`, `is not answered`.
- Each rule specifies a **target question** to jump to, or **End of form** to submit immediately.
- Multiple rules per question are evaluated top-to-bottom; the first match wins.
- If no rule matches, the form advances to the next question in sequence.
- Logic is persisted as a `logic_jumps` JSON array in the database and evaluated in the respondent flow.

#### Custom Themes

The **Theme** tab provides a live preview of the form's visual style:

- **Preset palettes** — one-click colour combinations.
- **Background color**, **button color**, and **question text color** — each with a color picker and hex input.
- **Font family** — choose from 6 options: Inter, Georgia, Playfair Display, Roboto Mono, Lato, Poppins.
- Theme is applied in real-time in the builder preview and in the respondent flow.
- Stored as a `theme` JSON object on the `forms` table.

### Connect tab (`/builder/:id/connect`)

Placeholder integration cards with "Coming soon" badges:

- Webhooks, Email notifications, Google Sheets, Slack, Zapier.

### Share tab (`/builder/:id/share`)

- **Publish status card** — toggle publish state with a single button.
- **Copy public link** — writes the respondent URL (`/to/:id`) to the clipboard.
- Placeholder tiles for QR Code, Embed, Email campaign, and Team share.

### Respondent Flow (`/to/:id`)

- One question per screen with **vertical slide animations** (Framer Motion spring physics).
- **Custom theme** applied from the form's saved theme settings (background, button colour, font family).
- **Conditional logic jumps** — the flow evaluates each question's rules on advance and skips to the specified target question instead of the next sequential one.
- **Partial-response auto-save** — answers are debounce-saved to the backend every 1.5 s with `is_completed: false`, so partial progress is captured even if the respondent abandons the form.
- **Top progress bar** showing how far through the form the respondent is.
- **Question counter** (`3 / 8`) in the top-right corner.
- **Keyboard navigation**: `Arrow Down` / `Arrow Up` to advance or go back.
- **Up/Down navigation buttons** fixed in the bottom-right corner.
- **Client-side inline validation** with a shake animation on invalid submission.
- **Unpublished guard** — shows a locked screen if the form has not been published.
- **Thank-you screen** on successful submission.
- **File upload questions** — drag-and-drop zone, with files POSTed to the backend `/upload` endpoint.

### Results tab (`/results/:id`)

- **Summary stats**: total responses, completed responses, partial responses, and a completion-rate progress bar.
- **Per-question stats**: answer count, skip count, and a value-distribution bar chart for choice/rating questions.
- **Individual response drill-down**: click any row in the responses table to open a modal with every answer; navigate between submissions with Prev/Next.
- **CSV Export** — client-side generation downloads a file with Submission Date, Status (Completed/Partial), and one column per question.
- **Dark mode** fully supported.

---

## API Reference

Base URL: `http://localhost:8000`
Interactive Swagger UI: `GET /docs`

### Forms

| Method | Path | Description |
|---|---|---|
| `GET` | `/forms` | List all forms for the default user (includes `response_count`). |
| `POST` | `/forms` | Create a new form. Body: `{ "title": string }` |
| `GET` | `/forms/:id` | Get a form with all its questions, logic_jumps, and theme. |
| `PUT` | `/forms/:id` | Update form metadata. Body: `{ "title"?, "is_published"?, "theme"? }` |
| `DELETE` | `/forms/:id` | Delete a form and cascade-delete all questions and responses. |

### Questions

| Method | Path | Description |
|---|---|---|
| `PUT` | `/forms/:id/questions` | Bulk-sync the full question list (logic_jumps included). Replaces all existing questions. |

Question object shape:

```json
{
  "type": "multiple_choice",
  "title": "Which plan are you on?",
  "description": null,
  "is_required": true,
  "order": 0,
  "properties": { "choices": ["Free", "Pro", "Enterprise"] },
  "logic_jumps": [
    { "condition": "equals", "value": "Free", "target_question_id": 3 },
    { "condition": "equals", "value": "Enterprise", "target_question_id": null }
  ]
}
```

Allowed `type` values: `short_text`, `long_text`, `multiple_choice`, `dropdown`, `email`, `number`, `yes_no`, `rating`, `checkbox`, `date`, `time`, `file_upload`.

Logic jump `condition` values: `equals`, `not_equals`, `contains`, `answered`, `not_answered`.
`target_question_id: null` means end the form immediately.

### Responses

| Method | Path | Description |
|---|---|---|
| `POST` | `/forms/:id/responses` | Submit a response. Accepts `is_completed` flag. |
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

Server-side validation: required fields, type-specific format checks (email regex, parseable number, valid choice, `Yes`/`No`, integer within rating scale).

### File Upload

| Method | Path | Description |
|---|---|---|
| `POST` | `/upload` | Upload a file (max 10 MB). Returns `{ filename, original_name, url }`. |

Files are stored in `backend/uploads/` with UUID-prefixed filenames. The returned `filename` value is stored as the answer value for `file_upload` questions.

### Analytics & Export

| Method | Path | Description |
|---|---|---|
| `GET` | `/forms/:id/analytics` | Completion rate, per-question answer counts, and value distribution. |
| `GET` | `/forms/:id/export-csv` | Returns `{ csv_data, filename }` — raw CSV string + suggested filename. |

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
  updated_at    DATETIME
  theme         JSON     -- { backgroundColor, questionColor, buttonColor, fontFamily }

questions
  id            INTEGER  PRIMARY KEY
  form_id       INTEGER  FK -> forms.id  (CASCADE DELETE)
  type          TEXT     NOT NULL        -- includes 'file_upload'
  title         TEXT     NOT NULL
  description   TEXT
  is_required   BOOLEAN  DEFAULT false
  order         INTEGER  NOT NULL
  properties    JSON     -- { choices, scale, … }
  logic_jumps   JSON     -- [{ condition, value, target_question_id }, …]

form_responses
  id            INTEGER  PRIMARY KEY
  form_id       INTEGER  FK -> forms.id  (CASCADE DELETE)
  submitted_at  DATETIME DEFAULT now()
  is_completed  BOOLEAN  DEFAULT false   -- false = partial response

answers
  id            INTEGER  PRIMARY KEY
  response_id   INTEGER  FK -> form_responses.id  (CASCADE DELETE)
  question_id   INTEGER  FK -> questions.id        (CASCADE DELETE)
  value         TEXT
```

---

## Architecture Decisions

### Bulk-sync for questions (`PUT /forms/:id/questions`)

The frontend sends the complete final question list (including logic jumps) on every save. The backend wipes and reinserts. This eliminates sync bugs from partial updates and keeps the Zustand store the single source of truth during editing.

### Zustand for builder state

All in-flight edits — including theme changes and logic jump edits — live in the Zustand `formStore`. Changes are only flushed to the backend on explicit **Save** or **Publish**. Every keystroke is instant with no network traffic.

### CSS variable dark mode

Rather than Tailwind's `dark:` prefix, a CSS variable system (`--bg`, `--fg`, `--surface`, `--border`, `--muted`, `--accent`) is swapped wholesale via a `data-theme="dark"` attribute on `<html>`. This supports both the global dark mode toggle and per-form custom themes simultaneously without class conflicts.

### Logic jump evaluation

`evaluateLogicJumps(question, answer, allQuestions)` is a pure client-side function in the respondent flow. It iterates the question's `logic_jumps` array top-to-bottom, evaluates the condition against the current answer, and returns the target question index (or `-1` for end-of-form). This keeps navigation logic entirely in the frontend without an extra round-trip.

### Partial-response tracking

The respondent flow debounce-saves answers to `POST /forms/:id/responses` with `is_completed: false` every 1.5 s. On final submission the same endpoint is called with `is_completed: true`. The Results page uses the `is_completed` flag to compute a completion rate and show a "Partial" badge per row.

### Mocked authentication

A single user (`creator@typeformclone.com`) is auto-created on the first request and reused via `get_current_user_id`. This satisfies scope without requiring a full auth system.

---

## Bonus Features

| Feature | Status | Location |
|---|---|---|
| Dark mode | Implemented | Global toggle — dashboard, builder, results headers |
| Custom themes (colors + fonts) | Implemented | Builder right panel → Theme tab |
| Logic jumps / conditional branching | Implemented | Builder right panel → Logic tab; evaluated in respondent flow |
| File upload question type | Implemented | Question type `file_upload`; `POST /upload` backend endpoint |
| Partial-response tracking + completion rate | Implemented | Respondent flow auto-save; Results stats cards |
| Export responses as CSV | Implemented | Results page header → Export CSV button |
| Analytics endpoint with value distribution | Implemented | `GET /forms/:id/analytics` |
| Drag-and-drop question reordering | Implemented | Builder left sidebar |
| Keyboard navigation in respondent flow | Implemented | Arrow Up / Down |
| Individual response drill-down modal | Implemented | Results page responses table |
| Connect tab (integration placeholders) | Placeholder | `/builder/:id/connect` |
| Share tab with publish toggle + copy link | Implemented | `/builder/:id/share` |
| Toast notification system | Implemented | All pages via `useToast` hook |
| Unpublished form guard screen | Implemented | Respondent flow |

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
| File uploads silently fail | Ensure the `backend/uploads/` directory exists and the backend process has write permission. |
| Logic jumps not skipping | Open the builder Logic tab and verify the condition value matches the answer exactly (case-sensitive for `equals`). |
| Dark mode flashes on load | The theme is applied client-side from `localStorage`. A brief flash before hydration is expected; add a blocking script to `<head>` to eliminate it if needed. |
