# Changelog

Registro histórico cronológico de modificaciones de código validadas e integradas en producción.

**Formato**: Cada entrada incluye fecha, tarea, subagente responsable, descripción y archivos modificados.

---

## [2026-05-31] - Inicialización del Arnés Multi-Agente

### Tarea: Setup
**Subagente**: Leader Agent  
**Descripción**: Inicialización completa del sistema de control multi-agente

**Cambios**:
- Creada estructura de agentes en `.opencode/agents/`
- Implementados 8 subagentes: Leader, UiDev, StateComposable, ConfigEnv, Test, Doc, Explorer, Reviewer
- Configurados archivos de trazabilidad: `progress/current.md`, `feature_list.json`, `review.md`
- Actualizado `Agents.md` con hard rules y flujos de trabajo
- Creado script `scripts/pipeline-guardian.sh` para validación automática

**Archivos creados**:
- `.opencode/agents/leader.md`
- `.opencode/agents/ui-dev.md`
- `.opencode/agents/state-composable.md`
- `.opencode/agents/config-env.md`
- `.opencode/agents/test-agent.md`
- `.opencode/agents/doc-agent.md`
- `.opencode/agents/explorer-agent.md`
- `.opencode/agents/reviewer.md`
- `progress/current.md`
- `feature_list.json`
- `review.md`
- `scripts/pipeline-guardian.sh`

**Rama**: `feat/multi-agent-harness`  
**Commit**: `feat(harness): initialize multi-agent control system`

---

## [2026-05-28] - Sincronización Manual de Calendario

### Tarea: F008
**Subagente**: StateComposableAgent  
**Descripción**: Implementación de botón 'Actualizar' para re-sincronizar tareas desde Moodle

**Cambios**:
- Añadida función `syncCalendar()` en `composables/useTasks.ts`
- Llama a `POST /api/calendar/sync` para re-descargar archivo .ics
- Retorna `{ ok: true, message: "Se sincronizaron X tarea(s) nueva(s)", newTasks: [...] }`
- Dashboard muestra feedback message y refresca lista de tareas

**Archivos modificados**:
- `composables/useTasks.ts` - Añadida función syncCalendar
- `pages/dashboard.vue` - Botón 'Actualizar' y manejo de respuesta

**Rama**: `feat/F008-manual-sync`  
**Commit**: `feat(tasks): add manual calendar sync button with feedback [F008]`

---

## [2026-05-27] - Modo Oscuro/Claro

### Tarea: F007
**Subagente**: UiDevAgent  
**Descripción**: Implementación de toggle de tema con persistencia

**Cambios**:
- Creado composable `useTheme.ts` con estado reactivo de tema
- Toggle button en header con iconos Sun/Moon de Lucide
- Persistencia de preferencia en localStorage
- Todos los componentes actualizados con clases `dark:`

**Archivos modificados**:
- `composables/useTheme.ts` - Nuevo composable
- `components/Header.vue` - Botón de toggle
- `components/tasks/TaskCard.vue` - Soporte dark mode
- `pages/dashboard.vue` - Soporte dark mode
- `tailwind.config.js` - Configuración darkMode: 'class'

**Rama**: `feat/F007-dark-mode`  
**Commit**: `feat(ui): implement dark/light mode toggle with persistence [F007]`

---

## [2026-05-26] - Visor de Soluciones

### Tarea: F004
**Subagente**: UiDevAgent  
**Descripción**: Modal para visualizar soluciones en Markdown y descargar PDF/ZIP

**Cambios**:
- Creado componente `SolutionViewer.vue` con modal
- Renderiza contenido Markdown usando librería markdown-it
- Botones de descarga para PDF y ZIP
- Soporte para cierre con ESC o click fuera del modal

**Archivos modificados**:
- `components/tasks/SolutionViewer.vue` - Nuevo componente
- `pages/dashboard.vue` - Integración de SolutionViewer
- `package.json` - Añadida dependencia markdown-it

**Rama**: `feat/F004-solution-viewer`  
**Commit**: `feat(ui): add solution viewer modal with markdown rendering [F004]`

---

## [2026-05-25] - Solicitud de Soluciones con IA

### Tarea: F003
**Subagente**: StateComposableAgent  
**Descripción**: Botón para solicitar solución generada por Gemini/n8n

**Cambios**:
- Añadida función `requestSolution(taskId)` en `composables/useTasks.ts`
- Llama a `POST /api/tasks/:id/solution` para enviar tarea a n8n
- UI muestra estado 'queued' con spinner de carga
- Backend envía email cuando solución está lista

**Archivos modificados**:
- `composables/useTasks.ts` - Añadida función requestSolution
- `components/tasks/TaskCard.vue` - Botón 'Generar solución con IA'
- `pages/dashboard.vue` - Manejo de estado queued

**Rama**: `feat/F003-solution-request`  
**Commit**: `feat(tasks): add AI solution request button with queued state [F003]`

---

## [2026-05-22] - Perfil de Usuario

### Tarea: F005
**Subagente**: UiDevAgent  
**Descripción**: Página de perfil con datos personales y configuración

**Cambios**:
- Creada página `profile.vue` con secciones:
  - Avatar con iniciales + nombre completo
  - Datos personales editables (nombres, apellidos, semestre, licenciatura)
  - URL de calendario sincronizado con opción de copiar/editar
  - Sección de portada PDF
  - Información de cuenta

**Archivos modificados**:
- `pages/profile.vue` - Nueva página
- `composables/useAuth.ts` - Añadida función updateProfile
- `middleware/auth.ts` - Protección de ruta /profile

**Rama**: `feat/F005-user-profile`  
**Commit**: `feat(ui): add user profile page with editable fields [F005]`

---

## [2026-05-20] - Dashboard de Tareas

### Tarea: F002
**Subagente**: UiDevAgent  
**Descripción**: Dashboard principal con lista de tareas y filtros

**Cambios**:
- Creada página `dashboard.vue` con:
  - Lista de tareas en cards
  - Filtros por status: Todas, Pendientes, Entregadas, Atrasadas, Completadas
  - Filtro por materia (multi-select dropdown)
  - Indicadores visuales por tipo de tarea (iconos Lucide)
  - Empty states para cada filtro

**Archivos modificados**:
- `pages/dashboard.vue` - Nueva página
- `components/tasks/TaskCard.vue` - Nuevo componente
- `components/tasks/TaskFilters.vue` - Nuevo componente
- `composables/useTasks.ts` - Añadida función fetchTasks con filtros

**Rama**: `feat/F002-task-dashboard`  
**Commit**: `feat(ui): implement task dashboard with filters and visual indicators [F002]`

---

## [2026-05-15] - Sincronización de Calendario

### Tarea: F001
**Subagente**: StateComposableAgent  
**Descripción**: Importación de calendarios .ics de Moodle y creación automática de tareas

**Cambios**:
- Creado composable `useTasks.ts` con funciones:
  - `registerCalendar(url)` - Registra URL de calendario
  - `fetchTasks(filters)` - Obtiene tareas con filtros
  - `fetchSubjects()` - Obtiene materias
- Onboarding flow para usuarios sin calendario
- Backend descarga .ics y crea tareas idempotentes

**Archivos modificados**:
- `composables/useTasks.ts` - Nuevo composable
- `pages/index.vue` - Formulario de registro de calendario
- `pages/dashboard.vue` - Onboarding flow

**Rama**: `feat/F001-calendar-sync`  
**Commit**: `feat(tasks): implement calendar sync from Moodle .ics files [F001]`

---

## [2026-05-10] - Autenticación y Registro

### Tarea: F000
**Subagente**: StateComposableAgent + UiDevAgent  
**Descripción**: Sistema de autenticación con login y registro

**Cambios**:
- Creado composable `useAuth.ts` con:
  - `login(credentials)` - Autenticación
  - `register(userData)` - Registro
  - `logout()` - Cerrar sesión
  - `user` - Estado reactivo del usuario
- Página de login/registro con formularios
- Middleware de autenticación para proteger rutas

**Archivos modificados**:
- `composables/useAuth.ts` - Nuevo composable
- `pages/index.vue` - Formularios de login/registro
- `middleware/auth.ts` - Nuevo middleware
- `nuxt.config.ts` - Configuración de runtime config

**Rama**: `feat/F000-authentication`  
**Commit**: `feat(auth): implement login/register with session management [F000]`

---

## Formato de Entradas Futuras

```markdown
## [YYYY-MM-DD] - [Título de la Feature]

### Tarea: F###
**Subagente**: [Nombre del Subagente]  
**Descripción**: [Descripción breve de los cambios]

**Cambios**:
- [Cambio 1]
- [Cambio 2]
- [Cambio 3]

**Archivos modificados**:
- `ruta/archivo1.ts` - [Descripción del cambio]
- `ruta/archivo2.vue` - [Descripción del cambio]

**Rama**: `feat/F###-descripcion-corta`  
**Commit**: `feat(scope): descripcion del commit [F###]`

---
```
