<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import {
  ArrowLeft, BookOpen, Plus, Trash2, Loader2, AlertCircle, Search,
  FileText, Clock, GraduationCap,
} from 'lucide-vue-next'

definePageMeta({ middleware: 'auth' })

const router = useRouter()
const { isDark, toggle } = useTheme()
const { user } = useAuth()
const { subjects, tasks, fetchSubjects, fetchTasks, createSubject } = useTasks()

const loading   = ref(false)
const newName   = ref('')
const adding    = ref(false)
const addError  = ref('')
const search    = ref('')

const filteredSubjects = computed(() =>
  subjects.value.filter(s =>
    s.name.toLowerCase().includes(search.value.toLowerCase())
  )
)

// Conteo de tareas por materia
const taskCountBySubject = computed(() => {
  const map: Record<string, number> = {}
  tasks.value.forEach(t => {
    if (t.subject) map[t.subject.id] = (map[t.subject.id] ?? 0) + 1
  })
  return map
})

const pendingBySubject = computed(() => {
  const map: Record<string, number> = {}
  tasks.value.forEach(t => {
    if (t.subject && t.status === 'PENDING')
      map[t.subject.id] = (map[t.subject.id] ?? 0) + 1
  })
  return map
})

async function addSubject() {
  if (!newName.value.trim()) return
  addError.value = ''
  adding.value = true
  const created = await createSubject(newName.value.trim())
  adding.value = false
  if (created) {
    newName.value = ''
  } else {
    addError.value = 'No se pudo crear la materia.'
  }
}

onMounted(async () => {
  loading.value = true
  await Promise.all([fetchSubjects(), fetchTasks()])
  loading.value = false
})

// Colores de materia por índice
const subjectColors = [
  { bg: 'rgba(37,99,235,0.1)',   border: 'rgba(37,99,235,0.25)',  text: '#2563eb' },
  { bg: 'rgba(124,58,237,0.1)',  border: 'rgba(124,58,237,0.25)', text: '#7c3aed' },
  { bg: 'rgba(16,185,129,0.1)',  border: 'rgba(16,185,129,0.25)', text: '#10b981' },
  { bg: 'rgba(245,158,11,0.1)',  border: 'rgba(245,158,11,0.25)', text: '#f59e0b' },
  { bg: 'rgba(239,68,68,0.1)',   border: 'rgba(239,68,68,0.25)',  text: '#ef4444' },
  { bg: 'rgba(20,184,166,0.1)',  border: 'rgba(20,184,166,0.25)', text: '#14b8a6' },
]

function colorFor(i: number) {
  return subjectColors[i % subjectColors.length]
}
</script>

<template>
  <div class="min-h-screen transition-colors duration-200" style="background-color: var(--c-bg);">
    <div class="max-w-5xl mx-auto px-6 py-8">

      <!-- Header -->
      <div class="flex items-center gap-4 mb-8">
        <button @click="router.push('/dashboard')"
          class="w-9 h-9 rounded-full flex items-center justify-center transition-all hover:scale-105"
          :style="{ backgroundColor: 'var(--c-surface)', border: '1px solid var(--c-separator)', color: 'var(--c-text-2)' }">
          <ArrowLeft :size="16" />
        </button>
        <div>
          <p class="text-xs font-medium uppercase tracking-widest mb-0.5" style="color: var(--c-accent);">
            Materias
          </p>
          <h1 class="text-2xl font-semibold" style="color: var(--c-text-1);">
            Mis materias
          </h1>
        </div>
        <div class="ml-auto flex items-center gap-2">
          <span class="text-xs px-2.5 py-1 rounded-full font-medium"
            :style="{ backgroundColor: 'rgba(37,99,235,0.1)', color: 'var(--c-accent)' }">
            {{ subjects.length }} materia{{ subjects.length !== 1 ? 's' : '' }}
          </span>
        </div>
      </div>

      <!-- Agregar materia -->
      <div class="rounded-xl p-4 mb-6"
        :style="{ backgroundColor: 'var(--c-card)', border: '1px solid var(--c-card-border)' }">
        <p class="text-xs font-medium mb-3" style="color: var(--c-text-2);">Agregar materia manualmente</p>
        <div class="flex gap-2">
          <div class="flex-1 flex items-center gap-2 rounded-lg px-3 py-2"
            :style="{ backgroundColor: 'var(--c-input)', border: `1px solid ${addError ? '#ef4444' : 'var(--c-input-border)'}` }">
            <BookOpen :size="14" style="color: var(--c-icon);" />
            <input v-model="newName" type="text" placeholder="Nombre de la materia"
              @keydown.enter="addSubject"
              class="flex-1 bg-transparent text-sm outline-none border-none"
              style="color: var(--c-text-1); caret-color: var(--c-accent);" />
          </div>
          <button @click="addSubject" :disabled="adding || !newName.trim()"
            class="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all disabled:opacity-50 hover:opacity-90 active:scale-95"
            :style="{ backgroundColor: 'var(--c-accent)', color: 'var(--c-accent-text)' }">
            <Loader2 v-if="adding" :size="14" class="animate-spin" />
            <Plus v-else :size="14" />
            Agregar
          </button>
        </div>
        <p v-if="addError" class="text-xs mt-2" style="color: #ef4444;">{{ addError }}</p>
      </div>

      <!-- Búsqueda -->
      <div v-if="subjects.length > 4"
        class="flex items-center gap-2 rounded-lg px-3 py-2 mb-5"
        :style="{ backgroundColor: 'var(--c-input)', border: '1px solid var(--c-input-border)' }">
        <Search :size="14" style="color: var(--c-icon);" />
        <input v-model="search" type="text" placeholder="Buscar materia..."
          class="flex-1 bg-transparent text-sm outline-none border-none"
          style="color: var(--c-text-1); caret-color: var(--c-accent);" />
      </div>

      <!-- Loading -->
      <div v-if="loading" class="flex items-center justify-center py-20 gap-3" style="color: var(--c-text-3);">
        <Loader2 class="w-6 h-6 animate-spin" />
        <span class="text-sm">Cargando materias...</span>
      </div>

      <!-- Sin materias -->
      <div v-else-if="filteredSubjects.length === 0 && subjects.length === 0"
        class="flex flex-col items-center justify-center py-16 gap-3" style="color: var(--c-text-3);">
        <GraduationCap class="w-12 h-12 opacity-20" />
        <p class="text-sm font-medium">No hay materias registradas.</p>
        <p class="text-xs">Se crean automáticamente al sincronizar tu calendario, o agrégalas manualmente.</p>
      </div>

      <!-- Grid de materias -->
      <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div v-for="(subject, i) in filteredSubjects" :key="subject.id"
          @click="router.push(`/subjects/${subject.id}`)"
          class="rounded-xl p-5 cursor-pointer transition-all duration-200 hover:scale-[0.98] group"
          :style="{
            backgroundColor: 'var(--c-card)',
            border: `1px solid ${colorFor(i).border}`,
          }">

          <!-- Ícono + nombre -->
          <div class="flex items-start gap-3 mb-4">
            <div class="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
              :style="{ backgroundColor: colorFor(i).bg }">
              <BookOpen :size="18" :style="{ color: colorFor(i).text }" />
            </div>
            <div class="min-w-0">
              <h3 class="text-sm font-semibold leading-snug" style="color: var(--c-text-1);">
                {{ subject.name }}
              </h3>
              <p class="text-xs mt-0.5" style="color: var(--c-text-3);">Materia</p>
            </div>
          </div>

          <!-- Estadísticas -->
          <div class="flex items-center justify-between pt-3"
            style="border-top: 1px solid var(--c-separator);">
            <span class="flex items-center gap-1 text-xs" style="color: var(--c-text-2);">
              <FileText :size="11" />
              {{ taskCountBySubject[subject.id] ?? 0 }} tareas
            </span>
            <span v-if="pendingBySubject[subject.id]"
              class="flex items-center gap-1 text-xs px-2 py-0.5 rounded-md font-medium"
              style="background-color: rgba(250,204,21,0.15); color: #b45309;">
              <Clock :size="10" />
              {{ pendingBySubject[subject.id] }} pendiente{{ pendingBySubject[subject.id] !== 1 ? 's' : '' }}
            </span>
            <span v-else class="text-xs" style="color: var(--c-text-3);">Al día</span>
          </div>

          <!-- Arrow hint -->
          <p class="text-xs mt-2 opacity-0 group-hover:opacity-100 transition-opacity"
            :style="{ color: colorFor(i).text }">
            Ver tareas →
          </p>
        </div>
      </div>

    </div>
  </div>
</template>
