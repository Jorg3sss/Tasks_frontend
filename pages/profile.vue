<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import {
  ArrowLeft, User, Mail, GraduationCap, Hash,
  Pencil, Check, X, Loader2, CalendarDays, Link2, Copy, CheckCheck,
  FileUp, Sparkles, Download, Maximize2, Trash2, FileText,
} from 'lucide-vue-next'

definePageMeta({ middleware: 'auth' })

const router = useRouter()
const { isDark } = useTheme()
const { user, updateProfile, updateCalendarUrl } = useAuth()
const { cover, loading: coverLoading, error: coverError, fetchCover, uploadCover, generateCover, deleteCover } = useCover()

const fullName = computed(() =>
  user.value
    ? `${user.value.nombres} ${user.value.apellidoPaterno} ${user.value.apellidoMaterno}`
    : ''
)
const initials = computed(() => {
  if (!user.value) return '?'
  return (user.value.nombres[0] + user.value.apellidoPaterno[0]).toUpperCase()
})

// Campos editables
const editing = ref(false)
const saving  = ref(false)
const saveError = ref('')
const saveOk    = ref(false)

const form = ref({
  nombres:         user.value?.nombres         ?? '',
  apellidoPaterno: user.value?.apellidoPaterno ?? '',
  apellidoMaterno: user.value?.apellidoMaterno ?? '',
  semestre:        user.value?.semestre        ?? '',
  licenciatura:    user.value?.licenciatura    ?? '',
})

function startEdit() {
  form.value = {
    nombres:         user.value?.nombres         ?? '',
    apellidoPaterno: user.value?.apellidoPaterno ?? '',
    apellidoMaterno: user.value?.apellidoMaterno ?? '',
    semestre:        user.value?.semestre        ?? '',
    licenciatura:    user.value?.licenciatura    ?? '',
  }
  editing.value  = true
  saveError.value = ''
  saveOk.value   = false
}

function cancelEdit() {
  editing.value = false
}

async function save() {
  saving.value    = true
  saveError.value = ''
  saveOk.value    = false
  const result = await updateProfile(form.value)
  saving.value = false
  if (result.ok) {
    editing.value = false
    saveOk.value  = true
    setTimeout(() => { saveOk.value = false }, 3000)
  } else {
    saveError.value = result.error ?? 'No se pudo guardar.'
  }
}

const semestres = [
  '1° semestre', '2° semestre', '3° semestre', '4° semestre',
  '5° semestre', '6° semestre', '7° semestre', '8° semestre',
  '9° semestre', '10° semestre',
]

// ── Calendario: copiar / editar ──────────────────────────────────────
const copied       = ref(false)
const editingCal   = ref(false)
const savingCal    = ref(false)
const calError     = ref('')
const calOk        = ref(false)
const calForm      = ref(user.value?.calendarUrl ?? '')

async function copyCalendarUrl() {
  if (!user.value?.calendarUrl) return
  await navigator.clipboard.writeText(user.value.calendarUrl)
  copied.value = true
  setTimeout(() => { copied.value = false }, 2000)
}

function startEditCal() {
  calForm.value  = user.value?.calendarUrl ?? ''
  calError.value = ''
  calOk.value    = false
  editingCal.value = true
}

function cancelEditCal() {
  editingCal.value = false
  calError.value   = ''
}

async function saveCalendarUrl() {
  if (!calForm.value.trim()) return
  savingCal.value = true
  calError.value  = ''
  const result = await updateCalendarUrl(calForm.value.trim())
  savingCal.value = false
  if (result.ok) {
    editingCal.value = false
    calOk.value      = true
    setTimeout(() => { calOk.value = false }, 3000)
  } else {
    calError.value = result.error ?? 'No se pudo guardar la URL.'
  }
}

// ── Portada ──────────────────────────────────────────────────────
const coverAction = ref<'idle' | 'uploading' | 'generating'>('idle')
const coverOk = ref(false)
const coverErrorMsg = ref('')
const fileInput = ref<HTMLInputElement | null>(null)
const showCoverPreview = ref(false)

function triggerFileInput() {
  fileInput.value?.click()
}

async function handleFileUpload(event: Event) {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return
  if (file.type !== 'application/pdf') {
    coverErrorMsg.value = 'Solo se permiten archivos PDF.'
    return
  }
  coverAction.value = 'uploading'
  coverErrorMsg.value = ''
  const result = await uploadCover(file)
  coverAction.value = 'idle'
  if (result.ok) {
    coverOk.value = true
    setTimeout(() => { coverOk.value = false }, 3000)
  } else {
    coverErrorMsg.value = result.error ?? 'Error al subir.'
  }
  target.value = ''
}

async function handleGenerateCover() {
  coverAction.value = 'generating'
  coverErrorMsg.value = ''
  const result = await generateCover()
  coverAction.value = 'idle'
  if (result.ok) {
    coverOk.value = true
    setTimeout(() => { coverOk.value = false }, 3000)
  } else {
    coverErrorMsg.value = result.error ?? 'Error al generar.'
  }
}

async function handleDeleteCover() {
  await deleteCover()
}

onMounted(() => {
  fetchCover()
})
</script>

<template>
  <div class="min-h-screen transition-colors duration-200" style="background-color: var(--c-bg);">
    <div class="max-w-2xl mx-auto px-6 py-8">

      <!-- Header -->
      <div class="flex items-center gap-4 mb-8">
        <button @click="router.push('/dashboard')"
          class="w-9 h-9 rounded-full flex items-center justify-center transition-all hover:scale-105"
          :style="{ backgroundColor: 'var(--c-surface)', border: '1px solid var(--c-separator)', color: 'var(--c-text-2)' }">
          <ArrowLeft :size="16" />
        </button>
        <div>
          <p class="text-xs font-medium uppercase tracking-widest mb-0.5" style="color: var(--c-accent);">
            Cuenta
          </p>
          <h1 class="text-2xl font-semibold" style="color: var(--c-text-1);">Mi perfil</h1>
        </div>
      </div>

      <!-- Avatar + nombre -->
      <div class="rounded-2xl p-6 mb-5 flex items-center gap-5"
        :style="{ backgroundColor: 'var(--c-card)', border: '1px solid var(--c-card-border)' }">
        <div class="relative">
          <div class="w-20 h-20 rounded-2xl flex items-center justify-center text-2xl font-bold"
            :style="{ backgroundColor: 'var(--c-accent)', color: 'var(--c-accent-text)' }">
            {{ initials }}
          </div>
        </div>
        <div>
          <h2 class="text-xl font-semibold" style="color: var(--c-text-1);">{{ fullName }}</h2>
          <p class="text-sm mt-1" style="color: var(--c-text-2);">{{ user?.correo }}</p>
          <span class="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full mt-2 font-medium"
            :style="{ backgroundColor: 'rgba(37,99,235,0.1)', color: 'var(--c-accent)' }">
            <GraduationCap :size="11" /> Estudiante
          </span>
        </div>
      </div>

      <!-- Datos del perfil -->
      <div class="rounded-2xl overflow-hidden mb-5"
        :style="{ backgroundColor: 'var(--c-card)', border: '1px solid var(--c-card-border)' }">

        <!-- Header sección -->
        <div class="flex items-center justify-between px-5 py-3"
          :style="{ borderBottom: '1px solid var(--c-separator)' }">
          <p class="text-xs font-semibold uppercase tracking-widest" style="color: var(--c-text-2);">
            Información personal
          </p>
          <div class="flex items-center gap-2">
            <Transition name="fade">
              <span v-if="saveOk" class="text-xs font-medium flex items-center gap-1" style="color: #16a34a;">
                <Check :size="12" /> Guardado
              </span>
            </Transition>
            <button v-if="!editing" @click="startEdit"
              class="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg transition-all hover:opacity-80"
              :style="{ backgroundColor: 'rgba(37,99,235,0.1)', color: 'var(--c-accent)' }">
              <Pencil :size="12" /> Editar
            </button>
            <template v-else>
              <button @click="cancelEdit"
                class="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg transition-all hover:opacity-80"
                :style="{ backgroundColor: 'var(--c-surface)', color: 'var(--c-text-2)', border: '1px solid var(--c-separator)' }">
                <X :size="12" /> Cancelar
              </button>
              <button @click="save" :disabled="saving"
                class="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg transition-all hover:opacity-80 disabled:opacity-50"
                :style="{ backgroundColor: 'var(--c-accent)', color: 'var(--c-accent-text)' }">
                <Loader2 v-if="saving" :size="12" class="animate-spin" />
                <Check v-else :size="12" />
                Guardar
              </button>
            </template>
          </div>
        </div>

        <!-- Campos -->
        <div class="divide-y" :style="{ '--tw-divide-opacity': 1 }">

          <!-- Nombres -->
          <div class="px-5 py-4 grid grid-cols-[auto_1fr] gap-3 items-center">
            <div class="w-8 h-8 rounded-lg flex items-center justify-center"
              :style="{ backgroundColor: 'rgba(37,99,235,0.1)' }">
              <User :size="14" style="color: var(--c-accent);" />
            </div>
            <div>
              <p class="text-xs mb-1" style="color: var(--c-text-3);">Nombre(s)</p>
              <input v-if="editing" v-model="form.nombres"
                class="w-full bg-transparent text-sm outline-none rounded-md px-2 py-1"
                :style="{ color: 'var(--c-text-1)', border: '1px solid var(--c-input-border)', backgroundColor: 'var(--c-input)' }" />
              <p v-else class="text-sm font-medium" style="color: var(--c-text-1);">
                {{ user?.nombres }}
              </p>
            </div>
          </div>

          <!-- Apellidos -->
          <div class="px-5 py-4 grid grid-cols-[auto_1fr] gap-3 items-center">
            <div class="w-8 h-8 rounded-lg flex items-center justify-center"
              :style="{ backgroundColor: 'rgba(37,99,235,0.1)' }">
              <User :size="14" style="color: var(--c-accent);" />
            </div>
            <div>
              <p class="text-xs mb-1" style="color: var(--c-text-3);">Apellidos</p>
              <div v-if="editing" class="flex gap-2">
                <input v-model="form.apellidoPaterno" placeholder="Paterno"
                  class="flex-1 bg-transparent text-sm outline-none rounded-md px-2 py-1"
                  :style="{ color: 'var(--c-text-1)', border: '1px solid var(--c-input-border)', backgroundColor: 'var(--c-input)' }" />
                <input v-model="form.apellidoMaterno" placeholder="Materno"
                  class="flex-1 bg-transparent text-sm outline-none rounded-md px-2 py-1"
                  :style="{ color: 'var(--c-text-1)', border: '1px solid var(--c-input-border)', backgroundColor: 'var(--c-input)' }" />
              </div>
              <p v-else class="text-sm font-medium" style="color: var(--c-text-1);">
                {{ user?.apellidoPaterno }} {{ user?.apellidoMaterno }}
              </p>
            </div>
          </div>

          <!-- Correo (no editable) -->
          <div class="px-5 py-4 grid grid-cols-[auto_1fr] gap-3 items-center">
            <div class="w-8 h-8 rounded-lg flex items-center justify-center"
              :style="{ backgroundColor: 'rgba(37,99,235,0.1)' }">
              <Mail :size="14" style="color: var(--c-accent);" />
            </div>
            <div>
              <p class="text-xs mb-1" style="color: var(--c-text-3);">Correo electrónico</p>
              <p class="text-sm font-medium" style="color: var(--c-text-1);">{{ user?.correo }}</p>
              <p class="text-xs mt-0.5" style="color: var(--c-text-3);">No modificable</p>
            </div>
          </div>

          <!-- Semestre -->
          <div class="px-5 py-4 grid grid-cols-[auto_1fr] gap-3 items-center">
            <div class="w-8 h-8 rounded-lg flex items-center justify-center"
              :style="{ backgroundColor: 'rgba(37,99,235,0.1)' }">
              <Hash :size="14" style="color: var(--c-accent);" />
            </div>
            <div>
              <p class="text-xs mb-1" style="color: var(--c-text-3);">Semestre</p>
              <select v-if="editing" v-model="form.semestre"
                class="bg-transparent text-sm outline-none rounded-md px-2 py-1"
                :style="{ color: 'var(--c-text-1)', border: '1px solid var(--c-input-border)', backgroundColor: 'var(--c-input)' }">
                <option v-for="s in semestres" :key="s" :value="s">{{ s }}</option>
              </select>
              <p v-else class="text-sm font-medium capitalize" style="color: var(--c-text-1);">
                {{ user?.semestre }}
              </p>
            </div>
          </div>

          <!-- Licenciatura -->
          <div class="px-5 py-4 grid grid-cols-[auto_1fr] gap-3 items-center">
            <div class="w-8 h-8 rounded-lg flex items-center justify-center"
              :style="{ backgroundColor: 'rgba(37,99,235,0.1)' }">
              <GraduationCap :size="14" style="color: var(--c-accent);" />
            </div>
            <div>
              <p class="text-xs mb-1" style="color: var(--c-text-3);">Licenciatura / Carrera</p>
              <input v-if="editing" v-model="form.licenciatura"
                class="w-full bg-transparent text-sm outline-none rounded-md px-2 py-1"
                :style="{ color: 'var(--c-text-1)', border: '1px solid var(--c-input-border)', backgroundColor: 'var(--c-input)' }" />
              <p v-else class="text-sm font-medium" style="color: var(--c-text-1);">
                {{ user?.licenciatura }}
              </p>
            </div>
          </div>

          <!-- Calendario -->
          <div class="px-5 py-4 grid grid-cols-[auto_1fr] gap-3 items-start">
            <div class="w-8 h-8 rounded-lg flex items-center justify-center mt-0.5"
              :style="{ backgroundColor: 'rgba(37,99,235,0.1)' }">
              <CalendarDays :size="14" style="color: var(--c-accent);" />
            </div>
            <div>
              <!-- Label + botones acción -->
              <div class="flex items-center justify-between mb-1">
                <p class="text-xs" style="color: var(--c-text-3);">Calendario sincronizado</p>
                <div class="flex items-center gap-1">
                  <Transition name="fade">
                    <span v-if="calOk" class="text-xs font-medium flex items-center gap-1" style="color: #16a34a;">
                      <Check :size="11" /> Guardado
                    </span>
                  </Transition>
                  <template v-if="!editingCal">
                    <!-- Copiar URL -->
                    <button v-if="user?.calendarUrl" @click="copyCalendarUrl"
                      class="flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg transition-all hover:opacity-80"
                      :style="{ backgroundColor: 'rgba(37,99,235,0.08)', color: 'var(--c-accent)' }"
                      :title="copied ? '¡Copiado!' : 'Copiar URL'">
                      <CheckCheck v-if="copied" :size="11" />
                      <Copy v-else :size="11" />
                      {{ copied ? 'Copiado' : 'Copiar' }}
                    </button>
                    <!-- Editar URL -->
                    <button @click="startEditCal"
                      class="flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg transition-all hover:opacity-80"
                      :style="{ backgroundColor: 'rgba(37,99,235,0.08)', color: 'var(--c-accent)' }">
                      <Pencil :size="11" /> {{ user?.calendarUrl ? 'Cambiar' : 'Agregar' }}
                    </button>
                  </template>
                  <template v-else>
                    <button @click="cancelEditCal"
                      class="flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg transition-all hover:opacity-80"
                      :style="{ backgroundColor: 'var(--c-surface)', color: 'var(--c-text-2)', border: '1px solid var(--c-separator)' }">
                      <X :size="11" /> Cancelar
                    </button>
                    <button @click="saveCalendarUrl" :disabled="savingCal"
                      class="flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg transition-all hover:opacity-80 disabled:opacity-50"
                      :style="{ backgroundColor: 'var(--c-accent)', color: 'var(--c-accent-text)' }">
                      <Loader2 v-if="savingCal" :size="11" class="animate-spin" />
                      <Check v-else :size="11" />
                      Guardar
                    </button>
                  </template>
                </div>
              </div>

              <!-- Modo edición: input -->
              <div v-if="editingCal" class="mt-1">
                <input v-model="calForm" placeholder="https://..."
                  class="w-full bg-transparent text-xs outline-none rounded-md px-2 py-1.5"
                  :style="{ color: 'var(--c-text-1)', border: '1px solid var(--c-input-border)', backgroundColor: 'var(--c-input)' }" />
                <p v-if="calError" class="text-xs mt-1" style="color: #ef4444;">{{ calError }}</p>
                <p class="text-xs mt-1" style="color: var(--c-text-3);">
                  Pega la URL .ics de tu calendario universitario.
                </p>
              </div>

              <!-- Vista normal -->
              <div v-else>
                <div v-if="user?.calendarUrl" class="flex items-start gap-2">
                  <Link2 :size="12" class="mt-0.5 shrink-0" style="color: var(--c-accent);" />
                  <p class="text-xs break-all" style="color: var(--c-text-2);">
                    {{ user.calendarUrl }}
                  </p>
                </div>
                <p v-else class="text-sm" style="color: var(--c-text-3);">No registrado</p>
                <span v-if="user?.calendarUrl" class="inline-flex text-xs px-2 py-0.5 rounded-full font-medium mt-1"
                  style="background-color: rgba(34,197,94,0.1); color: #16a34a;">
                  Activo
                </span>
              </div>
            </div>
          </div>

        </div>

        <!-- Error al guardar -->
        <div v-if="saveError" class="px-5 py-3"
          :style="{ borderTop: '1px solid var(--c-separator)' }">
          <p class="text-xs" style="color: #ef4444;">{{ saveError }}</p>
        </div>

      </div>

      <!-- Portada de tareas -->
      <div class="rounded-2xl overflow-hidden mb-5"
        :style="{ backgroundColor: 'var(--c-card)', border: '1px solid var(--c-card-border)' }">

        <!-- Header sección -->
        <div class="flex items-center justify-between px-5 py-3"
          :style="{ borderBottom: '1px solid var(--c-separator)' }">
          <p class="text-xs font-semibold uppercase tracking-widest" style="color: var(--c-text-2);">
            Portada de tareas
          </p>
          <Transition name="fade">
            <span v-if="coverOk" class="text-xs font-medium flex items-center gap-1" style="color: #16a34a;">
              <Check :size="12" /> Guardado
            </span>
          </Transition>
        </div>

        <div class="px-5 py-4">
          <p class="text-xs mb-4" style="color: var(--c-text-3);">
            Sube tu propia portada en PDF o genera una con IA. Se usará como primera página de todas las soluciones generadas.
          </p>

          <!-- Portada actual -->
          <div v-if="cover" class="flex items-center gap-4 mb-4 p-4 rounded-xl"
            :style="{ backgroundColor: 'var(--c-surface)', border: '1px solid var(--c-separator)' }">
            <div class="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0"
              :style="{ backgroundColor: 'rgba(37,99,235,0.1)' }">
              <FileText :size="20" style="color: var(--c-accent);" />
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-sm font-medium" style="color: var(--c-text-1);">
                {{ cover.isCustom ? 'Portada personalizada' : 'Portada generada por IA' }}
              </p>
              <p class="text-xs mt-0.5" style="color: var(--c-text-3);">
                Subida el {{ new Date(cover.createdAt).toLocaleDateString('es-MX') }}
              </p>
            </div>
            <div class="flex items-center gap-1.5">
              <!-- Ver en grande -->
              <a :href="`http://165.245.148.89:3001${cover.pdfUrl}`" target="_blank"
                class="w-8 h-8 rounded-lg flex items-center justify-center transition-all hover:opacity-80"
                :style="{ backgroundColor: 'rgba(37,99,235,0.1)', color: 'var(--c-accent)' }"
                title="Ver en grande">
                <Maximize2 :size="14" />
              </a>
              <!-- Descargar -->
              <a :href="`http://165.245.148.89:3001${cover.pdfUrl}`" :download="`portada-${user?.nombres}.pdf`"
                class="w-8 h-8 rounded-lg flex items-center justify-center transition-all hover:opacity-80"
                :style="{ backgroundColor: 'rgba(37,99,235,0.1)', color: 'var(--c-accent)' }"
                title="Descargar">
                <Download :size="14" />
              </a>
              <!-- Eliminar -->
              <button @click="handleDeleteCover"
                class="w-8 h-8 rounded-lg flex items-center justify-center transition-all hover:opacity-80"
                style="background-color: rgba(239,68,68,0.1); color: #ef4444;"
                title="Eliminar portada">
                <Trash2 :size="14" />
              </button>
            </div>
          </div>

          <!-- Acciones -->
          <div class="flex items-center gap-3 flex-wrap">
            <!-- Subir PDF -->
            <input ref="fileInput" type="file" accept=".pdf" class="hidden" @change="handleFileUpload" />
            <button @click="triggerFileInput" :disabled="coverAction !== 'idle'"
              class="flex items-center gap-2 text-xs px-4 py-2.5 rounded-xl font-medium transition-all hover:opacity-80 active:scale-95 disabled:opacity-50"
              :style="{ backgroundColor: 'var(--c-surface)', color: 'var(--c-text-1)', border: '1px solid var(--c-separator)' }">
              <Loader2 v-if="coverAction === 'uploading'" :size="14" class="animate-spin" />
              <FileUp v-else :size="14" />
              {{ coverAction === 'uploading' ? 'Subiendo...' : 'Subir PDF' }}
            </button>

            <!-- Generar con IA -->
            <button @click="handleGenerateCover" :disabled="coverAction !== 'idle'"
              class="flex items-center gap-2 text-xs px-4 py-2.5 rounded-xl font-medium transition-all hover:opacity-80 active:scale-95 disabled:opacity-50"
              :style="{ backgroundColor: 'var(--c-accent)', color: 'var(--c-accent-text)', boxShadow: '0 4px 14px var(--c-accent-shadow)' }">
              <Loader2 v-if="coverAction === 'generating'" :size="14" class="animate-spin" />
              <Sparkles v-else :size="14" />
              {{ coverAction === 'generating' ? 'Generando...' : 'Generar con IA' }}
            </button>
          </div>

          <!-- Error -->
          <p v-if="coverErrorMsg" class="text-xs mt-3" style="color: #ef4444;">{{ coverErrorMsg }}</p>
        </div>
      </div>

      <!-- Visor de portada en grande -->
      <Teleport to="body">
        <Transition name="fade">
          <div v-if="showCoverPreview && cover"
            class="fixed inset-0 z-[100] flex items-center justify-center p-4"
            style="background-color: rgba(0,0,0,0.8);"
            @click="showCoverPreview = false">
            <div class="relative max-w-3xl w-full" @click.stop>
              <button @click="showCoverPreview = false"
                class="absolute -top-10 right-0 text-white hover:opacity-70">
                <X :size="24" />
              </button>
              <iframe :src="`http://165.245.148.89:3001${cover.pdfUrl}`"
                class="w-full rounded-xl" style="height: 80vh; border: none;" />
            </div>
          </div>
        </Transition>
      </Teleport>

      <!-- Info de cuenta -->
      <div class="rounded-2xl p-5"
        :style="{ backgroundColor: 'var(--c-card)', border: '1px solid var(--c-card-border)' }">
        <p class="text-xs font-semibold uppercase tracking-widest mb-2" style="color: var(--c-text-2);">
          Información de cuenta
        </p>
        <p class="text-xs" style="color: var(--c-text-3);">
          Miembro desde que creaste tu cuenta. Tu sesión expira cada 8 horas por seguridad.
        </p>
      </div>

    </div>
  </div>
</template>

<style scoped>
.divide-y > * + * {
  border-top: 1px solid var(--c-separator);
}
.fade-enter-active, .fade-leave-active { transition: opacity 0.3s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
