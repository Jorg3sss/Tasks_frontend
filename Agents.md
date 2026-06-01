# Frontend Agents and UI Logic Documentation

This document describes how the Frontend interacts with the Backend and AI workflows to provide a seamless experience for students.

> **⚠️ MANDATORY RULE FOR ALL AI AGENTS:**
> When making changes to this project (UI, components, composables, API calls, environment, etc.), you MUST update this `Agents.md` file to reflect the new state. This is the single source of truth for how the frontend works. Failing to update this document after changes will lead to confusion and errors in future sessions.

## 1. Task Management Agent (`useTasks.ts`)
The central hub for data fetching and task-related actions.

- **State Management:** Tracks tasks, subjects, loading states, and errors.
- **Sync:** `syncCalendar()` calls `POST /api/calendar/sync` to re-download the `.ics` and create new tasks.
- **Solution Orchestration:** Handles the call to `requestSolution` and manages UI feedback (loading spinners, "queued" status).

### Exported Functions
| Function | Description |
|----------|-------------|
| `fetchTasks(filters?)` | Fetches tasks from backend with optional filters |
| `registerCalendar(url)` | Registers a new calendar URL |
| `syncCalendar()` | Re-syncs calendar, returns `{ ok, message, newTasks }` |
| `fetchSubjects()` | Fetches all subjects |
| `createSubject(name)` | Creates a new subject |
| `requestSolution(taskId)` | Requests AI solution for a task |

### Task Types (TaskType)
`ESSAY`, `CODE_SNIPPET`, `UML_DIAGRAM`, `PRESENTATION`, `READING`, `EXAM`, `ATTENDANCE`, `OTHER`

### Task Statuses (TaskStatus)
`PENDING`, `SUBMITTED`, `OVERDUE`, `COMPLETED`

## 2. Authentication & Profile Agent (`useAuth.ts`)
Manages the user session and persistent settings.

- **Calendar Link Persistence:** Updates the user's `calendarUrl` and synchronizes it with the Backend.
- **Session Control:** Handles login/logout and provides user initials and profile data for personalization.
- **Profile Updates:** `updateProfile()` PATCH to `/api/users/profile`.

### AuthUser Interface
```typescript
{
  id: string
  nombres: string
  apellidoPaterno: string
  apellidoMaterno: string
  semestre: string
  licenciatura: string
  correo: string
  calendarUrl: string | null
}
```

## 3. Cover Page Agent (`useCover.ts`)
Manages the user's cover page for task PDFs.

- **State:** Tracks current cover page, loading state, and errors.
- **Upload:** `uploadCover(file)` sends a PDF via `FormData` to `POST /api/covers/upload`.
- **Generate:** `generateCover()` calls `POST /api/covers/generate` to create an AI cover.
- **Delete:** `deleteCover()` calls `DELETE /api/covers`.

### Exported Functions
| Function | Description |
|----------|-------------|
| `fetchCover()` | Gets user's current cover page |
| `uploadCover(file)` | Uploads custom PDF cover |
| `generateCover()` | Generates AI cover using profile data |
| `deleteCover()` | Deletes current cover page |

### CoverPage Interface
```typescript
{
  id: string
  pdfUrl: string        // e.g. /uploads/covers/cover-<userId>.pdf
  isCustom: boolean     // true = user uploaded, false = AI generated
  userId: string
  createdAt: string
}
```

## 4. UI Workflows (Dashboard)

### Calendar Onboarding
If a user has no calendar registered:
1. Displays a prominent call-to-action to paste an `.ics` URL.
2. `handleCalendarSubmit` triggers the backend registration.
3. Once successful, it switches the UI to the task list view.

### Manual Sync (Button "Actualizar")
- Calls `syncCalendar()` from `useTasks.ts` → `POST /api/calendar/sync`
- Backend re-downloads `.ics`, creates new tasks (idempotent)
- Shows feedback message: "Se sincronizaron X tarea(s) nueva(s)" or "No hay tareas nuevas"
- Refreshes tasks and subjects from DB

### Task Visualization & Interaction
- **Filtering:** Users can filter by status (Todas, Pendientes, Entregadas, Atrasadas, Completadas) and by Subject (multi-select dropdown).
- **Status Indicators:**
    - `PENDING`: Task is synced and currently being processed by Gemini/n8n.
    - `COMPLETED`: Solution is ready for viewing/download.
    - `OVERDUE`: Task passed its due date without being submitted (Manual request available).
    - `SUBMITTED`: Task delivered manually by student.
- **Type Icons:** ESSAY (FileText), CODE_SNIPPET (Code2), UML_DIAGRAM (Monitor), PRESENTATION (Monitor), READING (BookOpen), EXAM (PenLine), ATTENDANCE (CheckCircle2), OTHER (Search)
- **Solution Viewer:** When a task is clicked, if a solution exists, it opens the `SolutionViewer` to display Markdown content and download links (PDF/ZIP).

### Manual AI Trigger
For tasks that aren't automatically processed (e.g., status is `OVERDUE` or `SUBMITTED`), the UI provides a "Generar solución con IA" (Generate AI Solution) button.
- **Feedback Loop:** The UI shows a "Queued" state to inform the user that they will receive an email once Gemini finishes.

## 5. Profile Page (`pages/profile.vue`)

### Sections
1. **Avatar + Name:** Displays user initials, full name, email, "Estudiante" badge.
2. **Personal Info:** Editable fields (nombres, apellidos, semestre, licenciatura). Correo is read-only.
3. **Calendar:** Shows synced URL, copy/edit/change actions.
4. **Cover Page:** Upload custom PDF, generate with AI, preview, download, delete.
5. **Account Info:** Static text about session expiry.

### Cover Page Actions
- **Upload PDF:** Opens file picker, validates PDF, sends to `POST /api/covers/upload`
- **Generate with AI:** Calls `POST /api/covers/generate`, uses profile data (name, career, semester)
- **Preview:** Opens PDF in new tab via `http://165.245.148.89:3001{pdfUrl}`
- **Download:** Direct download link
- **Delete:** Calls `DELETE /api/covers`

## 6. Aesthetic & Interaction Design
- **Theme Agent:** `useTheme.ts` manages Dark/Light mode preferences.
- **Visual Feedback:** Uses Lucide icons and Tailwind-based transitions to provide a responsive, "alive" feel during long-running AI processes.
- **Theme Colors:**
  - **Light Mode:** Menu button `#2563EB` (blue), menu items `#2563EB`
  - **Dark Mode:** Menu button `#242424` (dark gray), menu items `#242424`

## 7. Environment Configuration

### API Base URL
Configured in `nuxt.config.ts`:
```typescript
apiBase: process.env.API_BASE_URL || 'http://165.245.148.89:3001/api'
```

### Local Development
- **Frontend:** `npm run dev` (runs on `http://localhost:3000`)
- **Backend:** `npm run start:dev` (runs on `http://localhost:3001`)
- **Database Tunnel:** `ssh -L 5432:localhost:5432 root@165.245.148.89`
- **API Base:** Frontend calls `http://localhost:3001/api` (set via `.env` or default)

### Production (VPS)
- **Frontend:** Docker container on port 3000, served via Traefik at `app.{DOMAIN}`
- **Backend:** Docker container on port 3001, served via Traefik at `api.{DOMAIN}`
- **API Base:** `https://api.{DOMAIN}/api` (set via `NUXT_PUBLIC_API_BASE` env var)

### Static File Serving
PDFs and covers are served from the backend:
- **Solutions:** `http://165.245.148.89:3001/uploads/pdfs/solucion-{taskId}.pdf`
- **Covers:** `http://165.245.148.89:3001/uploads/covers/cover-{userId}.pdf`

## 8. Component Architecture

```
pages/
├── index.vue           # Login/Register page
├── dashboard.vue       # Main task dashboard with filters, sync, task cards
├── profile.vue         # User profile, calendar, cover page management
├── settings.vue        # App settings
└── subjects/
    └── [id].vue        # Subject detail with filtered tasks

composables/
├── useAuth.ts          # Authentication, session, profile updates
├── useTasks.ts         # Tasks, subjects, calendar sync, solution requests
├── useCover.ts         # Cover page CRUD
└── useTheme.ts         # Dark/Light theme toggle

components/
├── login/              # Login form components
└── tasks/
    └── SolutionViewer.vue  # Modal to view solution markdown + download PDF/ZIP

middleware/
└── auth.ts             # Route guard: redirects to / if not authenticated
```
