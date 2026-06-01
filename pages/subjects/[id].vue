<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import {
  ArrowLeft, BookOpen, FileText, Clock, Code2, Monitor,
  PenLine, Search, Loader2, AlertCircle, Eye, Calendar, CheckCircle2,
} from 'lucide-vue-next'
import type { Task, TaskType, TaskStatus } from '~/composables/useTasks'

definePageMeta({ middleware: 'auth' })

const route  = useRoute()
const router = useRouter()
const { isDark } = useTheme()
const { subjects, tasks, fetchSubjects, fetchTasks } = useTasks()

const subjectId = route.params.id as string
const loading   = ref(false)

const subject = computed(() => subjects.value.find(s => s.id === subjectId))

const subjectTasks = computed(() =>
  tasks.value.filter(t => t.subject?.id === subjectId)
)

// Stats
const total     = computed(() => subjectTasks.value.length)
const pending   = computed(() => subjectTasks.value.filter(t => t.status === 'PENDING').length)
const overdue   = computed(() => subjectTasks.value.filter(t => t.status === 'OVERDUE').length)
const completed = computed(() => subjectTasks.value.filter(t => t.status === 'COMPLETED').length)
const withPdf   = computed(() => subjectTasks.value.filter(t => t.solution).length)

// Visor de solución
const selectedTask = ref<Task | null>(null)
const showViewer   = ref(false)
function openTask(task: Task) {
  selectedTask.value = task
  showViewer.value   = true
}

// Helpers UI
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
    day: '2-digit', month: 'long', year: 'numeric',
  })
}
function statusTextColor(s: string) {
  const cfg = statusConfig[s] ?? statusConfig.PENDING
  return isDark.value ? cfg.darkText : cfg.lightText
}

// Filter
const activeFilter = ref<string>('Todas')
const filteredTasks = computed(() => {
  if (activeFilter.value === 'Todas') return subjectTasks.value
  const map: Record<string, string> = {
    Pendientes: 'PENDING', Entregadas: 'SUBMITTED', Atrasadas: 'OVERDUE', Completadas: 'COMPLETED',
  }
  return subjectTasks.value.filter(t => t.status === map[activeFilter.value])
})

onMounted(async () => {
  loading.value = true
  await Promise.all([fetchSubjects(), fetchTasks({ subjectId })])
  loading.value = false
  if (!subject.value) router.push('/subjects')
})
</script>

<template>
  <div class="min-h-screen transition-colors duration-200" style="background-color: var(--c-bg);">

    <TasksSolutionViewer :task="selectedTask" :show="showViewer" @close="showViewer = false" />

    <div class="max-w-5xl mx-auto px-6 py-8">

      <!-- Header -->
      <div class="flex items-center gap-4 mb-8">
        <button @click="router.push('/subjects')"
          class="w-9 h-9 rounded-full flex items-center justify-center transition-all hover:scale-105"
          :style="{ backgroundColor: 'var(--c-surface)', border: '1px solid var(--c-separator)', color: 'var(--c-text-2)' }">
          <ArrowLeft :size="16" />
        </button>
        <div class="min-w-0 flex-1">
          <p class="text-xs font-medium uppercase tracking-widest mb-0.5" style="color: var(--c-accent);">
            Materia
          </p>
          <h1 class="text-2xl font-semibold truncate" style="color: var(--c-text-1);">
            {{ subject?.name ?? 'Cargando...' }}
          </h1>
        </div>
      </div>

      <!-- Loading -->
      <div v-if="loading" class="flex items-center justify-center py-20 gap-3" style="color: var(--c-text-3);">
        <Loader2 class="w-6 h-6 animate-spin" />
        <span class="text-sm">Cargando...</span>
      </div>

      <template v-else>

        <!-- Stats cards -->
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          <div v-for="(stat, i) in [
            { label: 'Total',       value: total,     color: 'var(--c-accent)' },
            { label: 'Pendientes',  value: pending,   color: '#f59e0b' },
            { label: 'Atrasadas',   value: overdue,   color: '#ef4444' },
            { label: 'Con solución', value: withPdf,  color: '#10b981' },
          ]" :key="i"
            class="rounded-xl p-4 text-center"
            :style="{ backgroundColor: 'var(--c-card)', border: '1px solid var(--c-card-border)' }">
            <p class="text-2xl font-bold" :style="{ color: stat.color }">{{ stat.value }}</p>
            <p class="text-xs mt-1" style="color: var(--c-text-2);">{{ stat.label }}</p>
          </div>
        </div>

        <!-- Filtros -->
        <div class="flex items-center gap-1 rounded-xl p-1 mb-5 w-fit"
          :style="{ backgroundColor: 'var(--c-tab-bg)', border: '1px solid var(--c-tab-border)' }">
          <button v-for="tab in ['Todas', 'Pendientes', 'Entregadas', 'Atrasadas', 'Completadas']"
            :key="tab" @click="activeFilter = tab"
            class="text-xs font-medium px-3 py-1.5 rounded-lg transition-all"
            :style="activeFilter === tab
              ? { backgroundColor: 'var(--c-accent)', color: 'var(--c-accent-text)' }
              : { backgroundColor: 'transparent', color: 'var(--c-text-2)' }">
            {{ tab }}
          </button>
        </div>

        <!-- Sin tareas -->
        <div v-if="filteredTasks.length === 0"
          class="flex flex-col items-center justify-center py-16 gap-3" style="color: var(--c-text-3);">
          <BookOpen class="w-10 h-10 opacity-20" />
          <p class="text-sm font-medium">No hay tareas para esta materia.</p>
        </div>

        <!-- Lista de tareas -->
        <div v-else class="space-y-3">
          <div v-for="task in filteredTasks" :key="task.id"
            @click="openTask(task)"
            class="rounded-xl p-4 flex items-center gap-4 cursor-pointer group transition-all hover:scale-[0.995]"
            :style="{ backgroundColor: 'var(--c-card)', border: '1px solid var(--c-card-border)' }">

            <!-- Ícono de tipo -->
            <div class="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
              :style="{ backgroundColor: 'var(--c-badge)' }">
              <component :is="typeIcons[task.type]" :size="18" style="color: var(--c-accent);" />
            </div>

            <!-- Info -->
            <div class="flex-1 min-w-0">
              <h3 class="text-sm font-semibold truncate" style="color: var(--c-text-1);">
                {{ task.title }}
              </h3>
              <p class="text-xs mt-0.5 flex items-center gap-1" style="color: var(--c-text-3);">
                <Calendar :size="10" /> {{ formatDate(task.dueDate) }}
                &middot; {{ typeLabel[task.type] }}
              </p>
            </div>

            <!-- Badges -->
            <div class="flex items-center gap-2 flex-shrink-0">
              <span v-if="task.solution"
                class="text-xs px-2 py-0.5 rounded-md font-medium"
                style="background-color: rgba(34,197,94,0.1); color: #16a34a;">
                PDF listo
              </span>
              <span class="text-xs px-2 py-0.5 rounded-md font-medium"
                :style="{ backgroundColor: 'var(--c-badge)', color: statusTextColor(task.status) }">
                {{ statusLabel[task.status] ?? task.status }}
              </span>
              <Eye :size="14" class="opacity-0 group-hover:opacity-100 transition-opacity"
                style="color: var(--c-accent);" />
            </div>
          </div>
        </div>

      </template>
    </div>
  </div>
</template>
