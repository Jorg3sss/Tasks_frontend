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

## 9. Arnés Multi-Agente (Multi-Agent Control Harness)

Sistema de control determinista para desarrollo, testing, observabilidad y despliegue seguro del Frontend.

### 9.1 Hard Rules (Inquebrantables)

Estas reglas aplican a TODOS los agentes y NO pueden ser violadas bajo ninguna circunstancia:

| ID | Regla | Severidad | Categoría |
|----|-------|-----------|-----------|
| R001 | Todos los agentes DEBEN leer `Agents.md` antes de procesar cualquier instrucción | Hard | Context |
| R002 | Ningún agente puede aprobar código sin revisar `review.md` del Reviewer Agent | Hard | Quality |
| R003 | Cada tarea completada DEBE tener commit en rama dedicada con mensaje descriptivo (feat:, fix:, chore:, etc.) | Hard | Versioning |
| R004 | TypeScript estricto: prohibido uso de `any` en código de producción | Hard | Type Safety |
| R005 | Prohibido commitear secrets, keys o credenciales en el repositorio | Hard | Security |
| R006 | Todos los fetch DEBEN tener manejo de errores con try-catch | Hard | Error Handling |
| R007 | Componentes Vue DEBEN usar Composition API con `<script setup>` | Medium | Conventions |
| R008 | Usar Tailwind CSS para estilos, no CSS personalizado | Medium | Styling |
| R009 | Tests unitarios obligatorios para composables (90%+ coverage) | Medium | Testing |
| R010 | `README.md` DEBE actualizarse con cada feature completada | Medium | Documentation |

### 9.2 Arquitectura de Agentes

#### Jerarquía
```
Leader Agent (Orquestador)
├── UiDevAgent          → components/, pages/, assets/
├── StateComposableAgent → composables/
├── ConfigEnvAgent      → nuxt.config.ts, .env, tsconfig
├── TestAgent           → tests/, *.spec.ts, *.test.ts
├── DocAgent            → README.md, docs/, Agents.md
├── ExplorerAgent       → docs/research/, progress/exploration/
└── Reviewer Agent      → review.md (aislado, solo lectura + review)
```

#### Roles y Responsabilidades

**Leader Agent (`.opencode/agents/leader.md`)**
- Único punto de entrada de instrucciones
- Parsea requerimientos, fragmenta entregables, delega tareas
- NO escribe código de aplicación
- Crea entradas en `feature_list.json`
- Ejecuta `scripts/pipeline-guardian.ps1` manualmente
- Control de versiones: crea ramas y commits descriptivos

**UiDevAgent (`.opencode/agents/ui-dev.md`)**
- Especializado en componentes Vue, páginas y Tailwind CSS
- SOLO modifica: `components/`, `pages/`, `assets/`
- Usa Lucide icons, modo oscuro/claro, responsive design

**StateComposableAgent (`.opencode/agents/state-composable.md`)**
- Lógica de negocio en composables, fetch y estados globales
- SOLO modifica: `composables/`
- TypeScript estricto, manejo de errores, tipos para todas las interfaces

**ConfigEnvAgent (`.opencode/agents/config-env.md`)**
- Seguridad perimetral, nuxt.config, variables de entorno, optimización
- SOLO modifica: `nuxt.config.ts`, `.env`, `.env.example`, `tsconfig.json`
- Nunca commitea secrets, optimiza bundle size

**TestAgent (`.opencode/agents/test-agent.md`)**
- Pruebas unitarias (Vitest), integración y E2E (Playwright)
- SOLO modifica: `tests/`, `__tests__/`, `*.spec.ts`, `*.test.ts`
- Coverage: composables 90%+, componentes 80%+

**DocAgent (`.opencode/agents/doc-agent.md`)**
- Documentación técnica, README, guías
- SOLO modifica: `README.md`, `docs/`, `Agents.md`
- Actualiza README con cada feature completada

**ExplorerAgent (`.opencode/agents/explorer-agent.md`)**
- Investigación, análisis de código, evaluación de librerías
- SOLO escribe en: `docs/research/`, `progress/exploration/`
- Reportes con evidencia, benchmarks y recomendaciones

**Reviewer Agent (`.opencode/agents/reviewer.md`)**
- Validador aislado, revisa código estáticamente
- SOLO escribe en: `review.md`
- Clasifica observaciones: 🔴 CRITICAL, 🟡 WARNING, 🔵 INFO
- Mitiga sesgos de complacencia y confirmación

### 9.3 Protocolo Antiteléfono (Trazabilidad)

#### Single Source of Truth
- `Agents.md` → Contexto arquitectónico completo (este archivo)
- Todos los agentes DEBEN leerlo antes de cualquier acción

#### Archivos de Trazabilidad
| Archivo | Propósito | Quién escribe |
|---------|-----------|---------------|
| `progress/current.md` | Registro de actividades de sub-sesión | Todos los agentes |
| `feature_list.json` | Catálogo de tareas asignadas y estados | Leader Agent |
| `changelog.md` | Histórico de modificaciones validadas | Leader Agent |
| `review.md` | Observaciones estructuradas del Reviewer | Reviewer Agent |

#### Flujo de Tarea
```
1. Leader recibe instrucción → analiza → fragmenta en tareas atómicas
2. Leader crea entrada en feature_list.json (status: "pending")
3. Leader asigna a subagente → status cambia a "in_progress"
4. Subagente lee Agents.md + progress/current.md
5. Subagente implementa → registra progreso en progress/current.md
6. Leader ejecuta scripts/pipeline-guardian.ps1
7. Si pasa → status: "review" → Reviewer revisa → escribe en review.md
8. Si Reviewer aprueba → status: "completed" → Leader añade a changelog.md
9. Si falla → status: "blocked" → Subagente corrige → re-ejecutar pipeline
```

### 9.4 Control de Versiones

#### Convención de Ramas
```bash
feat/F###-descripcion-corta    # Nueva feature
fix/F###-descripcion-corta     # Corrección de bug
test/F###-descripcion-corta    # Tests
docs/F###-descripcion-corta    # Documentación
chore/F###-descripcion-corta   # Configuración/optimización
research/F###-descripcion-corta # Investigación
```

#### Convención de Commits
```bash
feat(ui): adapt SolutionViewer to new DTO [F009]
fix(composables): handle null plano_diapositivas [F010]
test(solution): add unit tests for new DTO [F011]
docs(readme): update with new DTO documentation [F012]
chore(config): optimize bundle with manual chunks [F013]
```

### 9.5 Pipeline Guardian (`scripts/pipeline-guardian.ps1`)

Script de verificación determinista ejecutado manualmente tras cada iteración:

| Verificación | Comando | Propósito |
|-------------|---------|-----------|
| 1. TypeScript | `npx nuxi typecheck` | Asegurar type-safety |
| 2. Build | `npx nuxt build` | Validar compilación |
| 3. API Health | `curl http://165.245.148.89:3001/api/health` | Verificar backend |

**Lógica de bloqueo**: Si cualquier verificación falla → tarea marcada como `blocked` → logs transferidos a `review.md` → pipeline congelado hasta corrección.

### 9.6 feature_list.json - Formato de Tareas

```json
{
  "id": "F###",
  "name": "nombre_tecnico",
  "title": "Título descriptivo",
  "description": "Descripción detallada",
  "acceptance": ["Criterio 1", "Criterio 2"],
  "status": "pending | in_progress | review | completed | blocked | discarded",
  "priority": "critical | high | medium | low",
  "assignedAgent": "ui-dev | state-composable | config-env | test-agent | doc-agent | explorer-agent",
  "dependencies": ["F###"],
  "createdAt": "ISO-8601",
  "completedAt": "ISO-8601 | null"
}
```

### 9.7 Mitigación de Sesgos

| Sesgo | Riesgo | Mitigación |
|-------|--------|------------|
| Complacencia | Leader aprueba código mediocre | Reviewer aislado revisa ANTES de aprobación |
| Confirmación | Solo verificar lo declarado | Pipeline guardian ejecuta checks completos |
| Ancoraje | Re-planificar con misma estrategia fallida | Tras 2 fallos, Leader DEBE cambiar estrategia |
| Disponibilidad | Asumir Agents.md actualizado | Agentes verifican fecha de última modificación |

### 9.8 Timeouts por Subagente

| Subagente | Timeout |
|-----------|---------|
| UiDevAgent | 15 minutos |
| StateComposableAgent | 20 minutos |
| ConfigEnvAgent | 10 minutos |
| TestAgent | 25 minutos |
| DocAgent | 15 minutos |
| ExplorerAgent | 30 minutos |

Si excede timeout → marca como `blocked` y escala al Reviewer.

### 9.9 Formatos JSON del Backend

#### Payload Backend → n8n (tareas de Moodle)
```json
{
  "taskId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "title": "Ensayo sobre la Revolución Mexicana",
  "description": "Redactar un ensayo de 5 páginas...",
  "dueDate": "2026-06-15T23:59:00.000Z",
  "assignedDate": "2026-06-01T08:00:00.000Z",
  "subjectName": "Historia de México"
}
```
Campos obligatorios: `taskId`, `title`, `description`

#### Respuesta n8n → Backend (legacy)
```json
{
  "content": "# Ensayo\n\nLa Revolución Mexicana fue...",
  "subjectName": "Historia de México",
  "taskType": "ESSAY"
}
```
Campos obligatorios: `content`, `subjectName`, `taskType`

#### Respuesta n8n → Backend (nuevo DTO — F009)
```json
{
  "metadata_analisis": {
    "taskType": "ESSAY",
    "requisitos_formato": {
      "fuente": "Times New Roman",
      "tamano_fuente": 12,
      "extension_esperada": ".pdf"
    }
  },
  "solucion_academica": {
    "titulo": "Ensayo sobre la Revolución Mexicana",
    "desarrollo_markdown": "# Introducción\n\n..."
  },
  "plano_diapositivas": null
}
```

Para presentaciones (`taskType: PRESENTATION`):
```json
{
  "plano_diapositivas": {
    "estilo_visual": "minimal_light",
    "slides": [
      {
        "num_slide": 1,
        "layout": "titulo_centrado",
        "titulo": "Introducción",
        "contenido": ["Punto 1", "Punto 2"],
        "notas_orador": "Hablar sobre..."
      }
    ]
  }
}
```

### 9.10 Enums del Proyecto

#### TaskStatus
```
PENDING → PROCESSING → COMPLETED
    ↑         ↓
    └─── PENDING (error/timeout)
SUBMITTED, OVERDUE, DISCARDED
```

#### TaskType
`ESSAY`, `CODE_SNIPPET`, `UML_DIAGRAM`, `PRESENTATION`, `READING`, `EXAM`, `ATTENDANCE`, `OTHER`, `MATH_PROBLEM`, `LAB_REPORT`, `RESEARCH_PAPER`, `CASE_STUDY`, `PORTFOLIO`, `WORKSHEET`

### 9.11 Estructura de Archivos del Arnés

```
Frontend/
├── .opencode/
│   ├── agents/
│   │   ├── leader.md
│   │   ├── ui-dev.md
│   │   ├── state-composable.md
│   │   ├── config-env.md
│   │   ├── test-agent.md
│   │   ├── doc-agent.md
│   │   ├── explorer-agent.md
│   │   └── reviewer.md
│   └── permissions.json
├── progress/
│   └── current.md
├── scripts/
│   └── pipeline-guardian.ps1
├── feature_list.json
├── changelog.md
├── review.md
└── Agents.md (este archivo)
```
