export interface Subject {
  id: string
  name: string
}

export interface Solution {
  id: string
  contenidoMarkdown: string
  pdfUrl: string | null
  zipUrl: string | null
  generadoEn: string
}

export type TaskStatus = 'PENDING' | 'SUBMITTED' | 'OVERDUE' | 'COMPLETED'
export type TaskType   = 'ESSAY' | 'CODE_SNIPPET' | 'UML_DIAGRAM' | 'PRESENTATION' | 'READING' | 'EXAM' | 'ATTENDANCE' | 'OTHER'

export interface Task {
  id: string
  externalEventId: string | null
  title: string
  description: string | null
  assignedDate: string
  dueDate: string
  type: TaskType
  status: TaskStatus
  subject: Subject
  solution: Solution | null
  createdAt: string
}

export interface TaskFilters {
  status?: TaskStatus
  type?: TaskType
  subjectId?: string
  from?: string
  to?: string
}

export const useTasks = () => {
  const config  = useRuntimeConfig()
  const apiBase = config.public.apiBase as string
  const { token } = useAuth()

  const tasks   = useState<Task[]>('tasks_list', () => [])
  const loading = ref(false)
  const error   = ref<string | null>(null)

  function authHeaders() {
    return { Authorization: `Bearer ${token.value}` }
  }

  // ── Tareas ────────────────────────────────────────────────────────

  async function fetchTasks(filters?: TaskFilters): Promise<void> {
    loading.value = true
    error.value   = null
    try {
      const query = new URLSearchParams()
      if (filters?.status)    query.set('status',    filters.status)
      if (filters?.type)      query.set('type',       filters.type)
      if (filters?.subjectId) query.set('subjectId',  filters.subjectId)
      if (filters?.from)      query.set('from',       filters.from)
      if (filters?.to)        query.set('to',         filters.to)

      const qs = query.toString()
      tasks.value = await $fetch<Task[]>(`${apiBase}/tasks${qs ? '?' + qs : ''}`, {
        headers: authHeaders(),
      })
    } catch {
      error.value = 'No se pudieron cargar las tareas.'
    } finally {
      loading.value = false
    }
  }

  // ── Calendario ────────────────────────────────────────────────────

  const calendarLoading = ref(false)
  const calendarError   = ref<string | null>(null)

  async function registerCalendar(calendarUrl: string): Promise<boolean> {
    calendarLoading.value = true
    calendarError.value   = null
    try {
      await $fetch(`${apiBase}/calendar/register`, {
        method:  'POST',
        body:    { calendarUrl },
        headers: authHeaders(),
      })
      return true
    } catch (err: any) {
      const msg = err?.data?.message
      calendarError.value = Array.isArray(msg) ? msg.join(' · ') : (msg || 'URL inválida o no accesible.')
      return false
    } finally {
      calendarLoading.value = false
    }
  }

  async function syncCalendar(): Promise<{ ok: boolean; message: string; newTasks: number }> {
    try {
      const result = await $fetch<{ message: string; newTasks: number }>(`${apiBase}/calendar/sync`, {
        method:  'POST',
        headers: authHeaders(),
      })
      return { ok: true, message: result.message, newTasks: result.newTasks }
    } catch (err: any) {
      const msg = err?.data?.message
      return { ok: false, message: Array.isArray(msg) ? msg.join(' · ') : (msg || 'Error al sincronizar.'), newTasks: 0 }
    }
  }

  // ── Asignaturas ───────────────────────────────────────────────────

  const subjects        = useState<Subject[]>('subjects_list', () => [])
  const subjectsLoading = ref(false)

  async function fetchSubjects(): Promise<void> {
    subjectsLoading.value = true
    try {
      subjects.value = await $fetch<Subject[]>(`${apiBase}/subjects`, {
        headers: authHeaders(),
      })
    } finally {
      subjectsLoading.value = false
    }
  }

  async function createSubject(name: string): Promise<Subject | null> {
    try {
      const s = await $fetch<Subject>(`${apiBase}/subjects`, {
        method:  'POST',
        body:    { name },
        headers: authHeaders(),
      })
      subjects.value = [...subjects.value, s]
      return s
    } catch {
      return null
    }
  }

  // ── Solicitud manual de solución ──────────────────────────────────

  const requestingId = ref<string | null>(null)

  async function requestSolution(taskId: string): Promise<{ ok: boolean; error?: string }> {
    requestingId.value = taskId
    try {
      await $fetch(`${apiBase}/tasks/${taskId}/request-solution`, {
        method: 'POST',
        headers: authHeaders(),
      })
      return { ok: true }
    } catch (err: any) {
      const msg = err?.data?.message
      return { ok: false, error: Array.isArray(msg) ? msg.join(' · ') : (msg || 'Error al solicitar solución.') }
    } finally {
      requestingId.value = null
    }
  }

  return {
    // tareas
    tasks, loading, error, fetchTasks,
    // calendario
    calendarLoading, calendarError, registerCalendar, syncCalendar,
    // asignaturas
    subjects, subjectsLoading, fetchSubjects, createSubject,
    // solución manual
    requestSolution, requestingId,
  }
}
