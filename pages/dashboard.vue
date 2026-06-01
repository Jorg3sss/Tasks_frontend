<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import {
  Menu as MenuIcon, X, Home, BookOpen, User, Settings,
  Clock, LogOut, RefreshCw, FileText, Code2, Monitor, PenLine,
  Search, BookMarked, Hash, Sun, Moon, GraduationCap, Mail,
  CalendarDays, Link2, AlertCircle, Loader2, Eye, Sparkles, CheckCircle2,
} from 'lucide-vue-next'
import type { TaskStatus, TaskType, TaskFilters } from '~/composables/useTasks'

definePageMeta({ middleware: 'auth' })

const router = useRouter()

// ── Tema ──────────────────────────────────────────────────────────
const { isDark, toggle } = useTheme()

// ── Auth ──────────────────────────────────────────────────────────
const { user, logout, setCalendarUrl } = useAuth()

const fullName = computed(() =>
  user.value
    ? `${user.value.nombres} ${user.value.apellidoPaterno} ${user.value.apellidoMaterno}`
    : ''
)
const initials = computed(() => {
  if (!user.value) return '?'
  return (user.value.nombres[0] + user.value.apellidoPaterno[0]).toUpperCase()
})

// ── Tasks composable ──────────────────────────────────────────────
const {
  tasks, loading: tasksLoading, error: tasksError, fetchTasks,
  calendarLoading, calendarError, registerCalendar, syncCalendar,
  subjects, fetchSubjects,
  requestSolution, requestingId,
} = useTasks()

// feedback por tarea (taskId → 'queued' | 'error' | null)
const requestFeedback = ref<Record<string, 'queued' | 'error'>>({})

async function handleRequestSolution(task: Task, event: Event) {
  event.stopPropagation()
  const result = await requestSolution(task.id)
  if (result.ok) {
    requestFeedback.value = { ...requestFeedback.value, [task.id]: 'queued' }
    // limpiar el feedback después de 4s
    setTimeout(() => {
      const copy = { ...requestFeedback.value }
      delete copy[task.id]
      requestFeedback.value = copy
    }, 4000)
  } else {
    requestFeedback.value = { ...requestFeedback.value, [task.id]: 'error' }
  }
}

// ── Estado del calendario ─────────────────────────────────────────
const calendarUrl     = ref('')
const calendarSyncing = ref(false)
const hasCalendar     = computed(() => !!user.value?.calendarUrl)

async function handleCalendarSubmit() {
  if (!calendarUrl.value.trim()) return
  const ok = await registerCalendar(calendarUrl.value.trim())
  if (ok) {
    setCalendarUrl(calendarUrl.value.trim())
    calendarSyncing.value = true
    await fetchTasks()
  }
}

// ── Filtros ───────────────────────────────────────────────────────
type FilterTab = 'Todas' | 'Pendientes' | 'Entregadas' | 'Atrasadas' | 'Completadas'
const activeTab = ref<FilterTab>('Todas')
const tabToStatus: Record<FilterTab, TaskStatus | undefined> = {
  Todas:       undefined,
  Pendientes:  'PENDING',
  Entregadas:  'SUBMITTED',
  Atrasadas:   'OVERDUE',
  Completadas: 'COMPLETED' as any,
}

// Multi-subject filter
const selectedSubjects = ref<string[]>([])
const subjectDropdownOpen = ref(false)

function toggleSubject(id: string) {
  if (selectedSubjects.value.includes(id)) {
    selectedSubjects.value = selectedSubjects.value.filter(s => s !== id)
  } else {
    selectedSubjects.value = [...selectedSubjects.value, id]
  }
  applyFilter(activeTab.value)
}

function clearSubjectFilter() {
  selectedSubjects.value = []
  applyFilter(activeTab.value)
}

async function applyFilter(tab: FilterTab) {
  activeTab.value = tab
  const filters: TaskFilters = {}
  if (tabToStatus[tab]) filters.status = tabToStatus[tab]
  // If exactly one subject selected, pass it as filter; otherwise fetch all and filter locally
  if (selectedSubjects.value.length === 1) {
    filters.subjectId = selectedSubjects.value[0]
  }
  await fetchTasks(filters)
}

// Filtered tasks (local multi-subject filter when more than 1 selected)
const filteredTasks = computed(() => {
  if (selectedSubjects.value.length <= 1) return tasks.value
  return tasks.value.filter(t => t.subject && selectedSubjects.value.includes(t.subject.id))
})

const subjectFilterLabel = computed(() => {
  if (selectedSubjects.value.length === 0) return 'Todas las materias'
  if (selectedSubjects.value.length === 1) {
    return subjects.value.find(s => s.id === selectedSubjects.value[0])?.name ?? '1 materia'
  }
  return `${selectedSubjects.value.length} materias`
})

// ── Visor de soluciones ───────────────────────────────────────────
import type { Task } from '~/composables/useTasks'
const selectedTask = ref<Task | null>(null)
const showViewer   = ref(false)

function openTask(task: Task) {
  selectedTask.value = task
  showViewer.value   = true
}

// ── Menú circular ─────────────────────────────────────────────────
const menuExpanded = ref(false)
const menuItems = [
  { icon: Home,     label: 'Inicio',   action: () => { menuExpanded.value = false } },
  { icon: BookOpen, label: 'Materias', action: () => router.push('/subjects') },
  { icon: User,     label: 'Perfil',   action: () => router.push('/profile') },
  { icon: Settings, label: 'Ajustes',  action: () => router.push('/settings') },
]

// ── Sincronización manual ─────────────────────────────────────────
const syncing = ref(false)
const syncMessage = ref('')
async function handleSync() {
  syncing.value = true
  syncMessage.value = ''
  // 1. Sincronizar con el calendario remoto (trae tareas nuevas)
  const result = await syncCalendar()
  // 2. Refrescar tareas y materias desde la BD
  await Promise.all([fetchTasks(), fetchSubjects()])
  syncing.value = false
  if (result.ok) {
    syncMessage.value = result.message
  } else {
    syncMessage.value = result.message
  }
  setTimeout(() => { syncMessage.value = '' }, 5000)
}

// ── Helpers de UI ─────────────────────────────────────────────────
const statusConfig: Record<string, { dot: string; lightText: string; darkText: string }> = {
  PENDING:   { dot: '#FACC15', lightText: '#B45309', darkText: '#FDE047' },
  SUBMITTED: { dot: '#4ADE80', lightText: '#15803D', darkText: '#86EFAC' },
  OVERDUE:   { dot: '#F87171', lightText: '#B91C1C', darkText: '#FCA5A5' },
  COMPLETED: { dot: '#60A5FA', lightText: '#1D4ED8', darkText: '#93C5FD' },
}
const statusLabel: Record<string, string> = {
  PENDING: 'Pendiente', SUBMITTED: 'Entregada', OVERDUE: 'Atrasada', COMPLETED: 'Completada',
}
const typeIcons: Record<TaskType, any> = {
  ESSAY: FileText, CODE_SNIPPET: Code2, UML_DIAGRAM: Monitor,
  PRESENTATION: Monitor, READING: BookOpen, EXAM: PenLine, ATTENDANCE: CheckCircle2, OTHER: Search,
}
const typeLabel: Record<TaskType, string> = {
  ESSAY: 'Ensayo', CODE_SNIPPET: 'Código', UML_DIAGRAM: 'Diagrama UML',
  PRESENTATION: 'Presentación', READING: 'Lectura', EXAM: 'Examen', ATTENDANCE: 'Asistencia', OTHER: 'Otro',
}

function formatDate(d: string) {
  return new Date(d + 'T00:00:00').toLocaleDateString('es-MX', {
    day: '2-digit', month: 'short', year: 'numeric',
  })
}

function statusTextColor(s: string) {
  const cfg = statusConfig[s] ?? statusConfig.PENDING
  return isDark.value ? cfg.darkText : cfg.lightText
}

// ── Inicialización ────────────────────────────────────────────────
onMounted(async () => {
  if (hasCalendar.value) {
    await Promise.all([fetchTasks(), fetchSubjects()])
  }
})
</script>

<template>
  <div class="min-h-screen transition-colors duration-200" style="background-color: var(--c-bg);"
    @click="subjectDropdownOpen && (subjectDropdownOpen = false)">

    <!-- Visor de soluciones -->
    <TasksSolutionViewer :task="selectedTask" :show="showViewer" @close="showViewer = false" />

    <!-- ── Menú circular ──────────────────────────────────────────── -->
    <div class="fixed top-5 left-5 z-50">
      <div class="relative w-14">

        <!-- Botón hamburguesa — visible en ambos modos -->
        <button
          @click="menuExpanded = !menuExpanded"
          class="relative w-14 h-14 rounded-full flex items-center justify-center cursor-pointer z-50 transition-all hover:opacity-90 shadow-md"
          :style="{
            backgroundColor: isDark ? '#242424' : '#2563EB',
            border: 'none',
            color: '#ffffff',
          }">
          <div class="relative w-6 h-6">
            <Transition name="icon">
              <MenuIcon v-if="!menuExpanded" :size="22" :stroke-width="2" class="absolute inset-0" />
              <X          v-else              :size="22" :stroke-width="2" class="absolute inset-0" />
            </Transition>
          </div>
        </button>

        <!-- Ítems del menú -->
        <div
          v-for="(item, i) in menuItems" :key="i"
          @click="item.action()"
          class="absolute top-0 left-0 w-14 h-14 rounded-full flex flex-col items-center justify-center transition-all duration-300 cursor-pointer group shadow-md"
          :style="{
            backgroundColor: isDark ? '#242424' : '#2563EB',
            border: 'none',
            color: '#ffffff',
            transform: `translateY(${menuExpanded ? (i + 1) * 60 : 0}px)`,
            opacity: menuExpanded ? 1 : 0,
            zIndex: 40 - i,
            transitionDelay: menuExpanded ? `${i * 30}ms` : '0ms',
            pointerEvents: menuExpanded ? 'auto' : 'none',
          }">
          <component :is="item.icon" :size="18" :stroke-width="2" />
          <span class="text-[9px] font-medium mt-0.5 leading-none opacity-80">{{ item.label }}</span>
        </div>
      </div>
    </div>

    <!-- ── Contenido principal ────────────────────────────────────── -->
    <div class="pl-24 pr-6 pt-6 pb-12 max-w-7xl mx-auto">

      <!-- Header -->
      <div class="flex items-start justify-between mb-6 flex-wrap gap-3">
        <div>
          <p class="text-xs font-medium uppercase tracking-widest mb-1" style="color: var(--c-accent);">
            Dashboard
          </p>
          <h1 class="text-2xl font-semibold tracking-tight" style="color: var(--c-text-1);">
            ¡Hola, {{ user?.nombres || 'Estudiante' }}!
          </h1>
          <p class="text-sm mt-0.5" style="color: var(--c-text-2);">
            <template v-if="hasCalendar">
              {{ tasks.length }} tareas &middot;
              {{ tasks.filter(t => t.status === 'PENDING').length }} pendientes &middot;
              {{ tasks.filter(t => t.status === 'OVERDUE').length }} atrasadas
            </template>
            <template v-else>Sincroniza tu calendario para comenzar</template>
          </p>
        </div>

        <div class="flex items-center gap-2 flex-wrap">
          <!-- Toggle tema -->
          <button @click="toggle"
            class="w-9 h-9 rounded-full flex items-center justify-center transition-all hover:scale-105"
            :style="{ backgroundColor: 'var(--c-surface)', border: '1px solid var(--c-separator)', color: 'var(--c-text-2)' }">
            <Sun v-if="isDark" class="w-4 h-4" />
            <Moon v-else class="w-4 h-4" />
          </button>

          <!-- Sync -->
          <button v-if="hasCalendar" @click="handleSync"
            class="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-md transition-all hover:opacity-80 active:scale-95"
            :style="{ color: 'var(--c-accent)', backgroundColor: 'var(--c-surface)', border: '1px solid var(--c-separator)' }">
            <RefreshCw :size="12" :class="{ 'animate-spin': syncing }" />
            {{ syncing ? 'Sincronizando...' : 'Actualizar' }}
          </button>

          <!-- Avatar -->
          <button @click="router.push('/profile')"
            class="flex items-center gap-2 px-3 py-1.5 rounded-md transition-opacity hover:opacity-80"
            :style="{ backgroundColor: 'var(--c-surface)', border: '1px solid var(--c-separator)' }">
            <div class="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
              :style="{ backgroundColor: 'var(--c-accent)', color: 'var(--c-accent-text)' }">
              {{ initials }}
            </div>
            <span class="text-xs font-medium max-w-[120px] truncate" style="color: var(--c-text-1);">
              {{ user?.nombres }}
            </span>
          </button>

          <!-- Logout -->
          <button @click="logout"
            class="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-md transition-opacity hover:opacity-80"
            :style="{ color: 'var(--c-text-1)', backgroundColor: 'var(--c-surface)', border: '1px solid var(--c-separator)' }">
            <LogOut :size="12" /> Salir
          </button>
        </div>
      </div>

      <!-- ── Sin calendario ──────────────────────────────────────── -->
      <div v-if="!hasCalendar" class="flex flex-col items-center justify-center py-20 px-6">
        <div class="w-20 h-20 rounded-2xl flex items-center justify-center mb-6"
          :style="{ backgroundColor: 'var(--c-surface)', border: '1px solid var(--c-separator)' }">
          <CalendarDays class="w-10 h-10" style="color: var(--c-accent);" />
        </div>
        <h2 class="text-xl font-semibold text-center mb-2" style="color: var(--c-text-1);">
          Aún no hay tareas registradas
        </h2>
        <p class="text-sm text-center max-w-md mb-8" style="color: var(--c-text-2);">
          Sincroniza tu calendario escolar en formato <strong>.ics</strong> para importar tus
          eventos y generar soluciones automáticas con IA.
        </p>
        <div class="w-full max-w-md rounded-2xl p-6"
          :style="{ backgroundColor: 'var(--c-card)', border: '1px solid var(--c-card-border)' }">
          <label class="block text-sm font-medium mb-2" style="color: var(--c-text-1);">
            URL del calendario (.ics)
          </label>
          <div class="flex items-center gap-2 rounded-lg px-3 py-2.5 mb-3"
            :style="{ border: `1px solid ${calendarError ? '#ef4444' : 'var(--c-input-border)'}`, backgroundColor: 'var(--c-input)' }">
            <Link2 class="w-4 h-4 flex-shrink-0" style="color: var(--c-icon);" />
            <input v-model="calendarUrl" type="url"
              placeholder="https://calendar.google.com/calendar/ical/..."
              @keydown.enter="handleCalendarSubmit"
              class="w-full bg-transparent text-sm outline-none border-none"
              style="color: var(--c-text-1); caret-color: var(--c-accent);" />
          </div>
          <p v-if="calendarError" class="text-xs mb-3" style="color: #ef4444;">
            <AlertCircle class="w-3.5 h-3.5 inline mr-1" />{{ calendarError }}
          </p>
          <button @click="handleCalendarSubmit"
            :disabled="calendarLoading || !calendarUrl.trim()"
            class="w-full py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 active:scale-[0.98]"
            :style="{ backgroundColor: 'var(--c-accent)', color: 'var(--c-accent-text)', boxShadow: '0 4px 14px var(--c-accent-shadow)' }">
            <span v-if="calendarLoading" class="flex items-center justify-center gap-2">
              <Loader2 class="w-4 h-4 animate-spin" /> Verificando URL...
            </span>
            <span v-else class="flex items-center justify-center gap-2">
              <CalendarDays class="w-4 h-4" /> Sincronizar calendario
            </span>
          </button>
          <p class="text-xs text-center mt-3" style="color: var(--c-text-3);">
            Google Calendar: Configuración → Exportar → copiar URL .ics
          </p>
        </div>
      </div>

      <!-- ── Banner sincronizando ────────────────────────────────── -->
      <Transition name="slide-down">
        <div v-if="hasCalendar && calendarSyncing && tasks.length === 0"
          class="flex items-center gap-3 rounded-xl px-5 py-4 mb-6"
          :style="{ backgroundColor: 'rgba(37,99,235,0.08)', border: '1px solid rgba(37,99,235,0.2)' }">
          <Loader2 class="w-5 h-5 animate-spin" style="color: var(--c-accent);" />
          <div>
            <p class="text-sm font-medium" style="color: var(--c-accent);">Sincronizando tareas...</p>
            <p class="text-xs mt-0.5" style="color: var(--c-text-2);">
              Las tareas aparecerán en unos momentos.
            </p>
          </div>
        </div>
      </Transition>

      <!-- ── Mensaje de sync manual ──────────────────────────────── -->
      <Transition name="slide-down">
        <div v-if="syncMessage"
          class="flex items-center gap-3 rounded-xl px-5 py-4 mb-6"
          :style="{ backgroundColor: syncMessage.includes('Error') ? 'rgba(239,68,68,0.08)' : 'rgba(34,197,94,0.08)', border: `1px solid ${syncMessage.includes('Error') ? 'rgba(239,68,68,0.2)' : 'rgba(34,197,94,0.2)'}` }">
          <CheckCircle2 v-if="!syncMessage.includes('Error')" class="w-5 h-5" style="color: #16a34a;" />
          <AlertCircle v-else class="w-5 h-5" style="color: #ef4444;" />
          <p class="text-sm font-medium" :style="{ color: syncMessage.includes('Error') ? '#ef4444' : '#16a34a' }">
            {{ syncMessage }}
          </p>
        </div>
      </Transition>

      <!-- ── Lista de tareas ─────────────────────────────────────── -->
      <template v-if="hasCalendar">

        <!-- Filtros -->
        <div class="flex items-center justify-between mb-5 flex-wrap gap-3">
          <!-- Tabs de estado -->
          <div class="flex items-center gap-1 rounded-xl p-1"
            :style="{ backgroundColor: 'var(--c-tab-bg)', border: '1px solid var(--c-tab-border)' }">
            <button
              v-for="tab in (['Todas', 'Pendientes', 'Entregadas', 'Atrasadas', 'Completadas'] as const)"
              :key="tab"
              @click="applyFilter(tab)"
              class="text-xs font-medium px-3 py-1.5 rounded-lg transition-all duration-150"
              :style="activeTab === tab
                ? { backgroundColor: 'var(--c-accent)', color: 'var(--c-accent-text)' }
                : { backgroundColor: 'transparent', color: 'var(--c-text-2)' }">
              {{ tab }}
            </button>
          </div>

          <!-- Filtro por materia (multi-select dropdown) -->
          <div class="flex items-center gap-2">
            <div class="relative" @click.stop>
              <button
                @click="subjectDropdownOpen = !subjectDropdownOpen"
                class="flex items-center gap-2 text-xs rounded-lg px-3 py-1.5 transition-all"
                :style="{
                  backgroundColor: selectedSubjects.length > 0 ? 'rgba(37,99,235,0.1)' : 'var(--c-surface)',
                  border: selectedSubjects.length > 0 ? '1px solid rgba(37,99,235,0.3)' : '1px solid var(--c-separator)',
                  color: selectedSubjects.length > 0 ? 'var(--c-accent)' : 'var(--c-text-2)',
                }">
                <BookOpen :size="12" />
                {{ subjectFilterLabel }}
                <span v-if="selectedSubjects.length > 0"
                  @click.stop="clearSubjectFilter"
                  class="ml-1 w-3.5 h-3.5 rounded-full flex items-center justify-center text-[9px] font-bold hover:opacity-70"
                  :style="{ backgroundColor: 'var(--c-accent)', color: 'var(--c-accent-text)' }">✕</span>
              </button>

              <!-- Dropdown -->
              <Transition name="slide-down">
                <div v-if="subjectDropdownOpen && subjects.length > 0"
                  class="absolute top-full mt-1 right-0 rounded-xl shadow-xl z-30 min-w-[200px] overflow-hidden"
                  :style="{ backgroundColor: 'var(--c-card)', border: '1px solid var(--c-card-border)' }">
                  <div v-for="s in subjects" :key="s.id"
                    @click="toggleSubject(s.id)"
                    class="flex items-center gap-2 px-3 py-2.5 cursor-pointer transition-colors text-xs"
                    :style="{
                      backgroundColor: selectedSubjects.includes(s.id) ? 'rgba(37,99,235,0.08)' : 'transparent',
                      color: selectedSubjects.includes(s.id) ? 'var(--c-accent)' : 'var(--c-text-1)',
                    }">
                    <div class="w-3.5 h-3.5 rounded border flex items-center justify-center flex-shrink-0"
                      :style="{
                        borderColor: selectedSubjects.includes(s.id) ? 'var(--c-accent)' : 'var(--c-separator)',
                        backgroundColor: selectedSubjects.includes(s.id) ? 'var(--c-accent)' : 'transparent',
                      }">
                      <span v-if="selectedSubjects.includes(s.id)" class="text-white text-[8px]">✓</span>
                    </div>
                    {{ s.name }}
                  </div>
                  <div v-if="subjects.length === 0" class="px-3 py-2.5 text-xs" style="color: var(--c-text-3);">
                    Sin materias
                  </div>
                </div>
              </Transition>
            </div>

            <span class="text-xs" style="color: var(--c-text-3);">
              {{ filteredTasks.length }} resultado{{ filteredTasks.length !== 1 ? 's' : '' }}
            </span>
          </div>
        </div>

        <!-- Loading -->
        <div v-if="tasksLoading" class="flex items-center justify-center py-20 gap-3" style="color: var(--c-text-3);">
          <Loader2 class="w-6 h-6 animate-spin" />
          <span class="text-sm">Cargando tareas...</span>
        </div>

        <!-- Error -->
        <div v-else-if="tasksError"
          class="flex items-center gap-2 px-4 py-3 rounded-xl text-sm mb-4"
          style="color: #ef4444; background-color: rgba(239,68,68,0.07); border: 1px solid rgba(239,68,68,0.18);">
          <AlertCircle class="w-4 h-4 flex-shrink-0" />{{ tasksError }}
        </div>

        <!-- Sin tareas -->
        <div v-else-if="filteredTasks.length === 0"
          class="flex flex-col items-center justify-center py-16 gap-3"
          style="color: var(--c-text-3);">
          <CalendarDays class="w-10 h-10 opacity-30" />
          <p class="text-sm font-medium">Aún no hay tareas aquí.</p>
          <p class="text-xs" style="color: var(--c-text-3);">
            Prueba cambiando los filtros o sincroniza tu calendario.
          </p>
        </div>

        <!-- Grid de tareas (más reciente primero — backend retorna DESC) -->
        <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          <div
            v-for="task in filteredTasks" :key="task.id"
            class="task-card rounded-xl p-4 flex flex-col gap-3 cursor-pointer group transition-all duration-200 hover:scale-[0.98]"
            :style="{ backgroundColor: 'var(--c-card)', border: '1px solid var(--c-card-border)' }"
            @click="openTask(task)">

            <!-- Materia -->
            <span class="text-xs font-medium uppercase tracking-wider truncate" style="color: var(--c-text-2);">
              {{ task.subject?.name ?? '—' }}
            </span>

            <!-- Título -->
            <h3 class="text-sm font-semibold leading-snug line-clamp-2" style="color: var(--c-text-1);">
              {{ task.title }}
            </h3>

            <!-- Badges -->
            <div class="flex flex-wrap gap-2">
              <span class="inline-flex items-center gap-1.5 text-xs px-2 py-0.5 rounded-md font-medium"
                :style="{ backgroundColor: 'var(--c-badge)', color: statusTextColor(task.status) }">
                <span class="w-1.5 h-1.5 rounded-full"
                  :style="{ backgroundColor: (statusConfig[task.status] ?? statusConfig.PENDING).dot }" />
                {{ statusLabel[task.status] ?? task.status }}
              </span>
              <span class="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-md"
                :style="{ backgroundColor: 'var(--c-badge)', color: 'var(--c-text-2)' }">
                <component :is="typeIcons[task.type]" :size="12" />
                {{ typeLabel[task.type] }}
              </span>
              <span v-if="task.solution"
                class="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-md font-medium"
                style="background-color: rgba(34,197,94,0.1); color: #16a34a;">
                <FileText :size="11" /> PDF listo
              </span>
            </div>

            <!-- Footer -->
            <div class="flex items-center justify-between mt-auto pt-2"
              style="border-top: 1px solid var(--c-separator);">
              <span class="flex items-center gap-1 text-xs" style="color: var(--c-text-2);">
                <Clock :size="11" /> {{ formatDate(task.dueDate) }}
              </span>
              <span v-if="task.solution"
                class="flex items-center gap-1 text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                style="color: var(--c-accent);">
                <Eye :size="11" /> Ver solución
              </span>
              <span v-else-if="task.status === 'PENDING'"
                class="flex items-center gap-1 text-xs opacity-60"
                style="color: var(--c-text-3);">
                <Loader2 :size="11" class="animate-spin" /> Generando...
              </span>
            </div>

            <!-- Botón generar solución (solo OVERDUE o SUBMITTED sin solución) -->
            <button
              v-if="(task.status === 'OVERDUE' || task.status === 'SUBMITTED') && !task.solution"
              @click="handleRequestSolution(task, $event)"
              :disabled="requestingId === task.id || requestFeedback[task.id] === 'queued'"
              class="w-full flex items-center justify-center gap-1.5 text-xs py-2 rounded-lg font-medium transition-all active:scale-95 disabled:opacity-60"
              :style="requestFeedback[task.id] === 'queued'
                ? { background: 'rgba(16,185,129,0.12)', color: '#059669', border: '1px solid rgba(16,185,129,0.3)' }
                : requestFeedback[task.id] === 'error'
                  ? { background: 'rgba(239,68,68,0.1)', color: '#dc2626', border: '1px solid rgba(239,68,68,0.3)' }
                  : { background: 'rgba(99,102,241,0.1)', color: 'var(--c-accent)', border: '1px solid rgba(99,102,241,0.25)' }">
              <Loader2 v-if="requestingId === task.id" :size="12" class="animate-spin" />
              <CheckCircle2 v-else-if="requestFeedback[task.id] === 'queued'" :size="12" />
              <AlertCircle  v-else-if="requestFeedback[task.id] === 'error'"  :size="12" />
              <Sparkles     v-else :size="12" />
              <span v-if="requestingId === task.id">Enviando...</span>
              <span v-else-if="requestFeedback[task.id] === 'queued'">¡En cola! Recibirás un correo</span>
              <span v-else-if="requestFeedback[task.id] === 'error'">Error, intenta de nuevo</span>
              <span v-else>Generar solución con IA</span>
            </button>
          </div>
        </div>

      </template>
    </div>
  </div>
</template>

<style scoped>
.icon-enter-active, .icon-leave-active {
  transition: opacity 0.2s, transform 0.2s;
  position: absolute;
  inset: 0;
}
.icon-enter-from { opacity: 0; transform: rotate(-180deg) scale(0); }
.icon-leave-to   { opacity: 0; transform: rotate(180deg)  scale(0); }

.slide-down-enter-active, .slide-down-leave-active { transition: all 0.2s ease; }
.slide-down-enter-from, .slide-down-leave-to { opacity: 0; transform: translateY(-6px); }

.task-card:hover { background-color: var(--c-surface) !important; }

.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
