<script setup lang="ts">
import { ref, computed } from 'vue'
import { Eye, EyeOff, LogIn, UserPlus, Mail, Lock, User, BookOpen, GraduationCap, Sun, Moon, Check, X as XIcon } from 'lucide-vue-next'

// ── Tema ──────────────────────────────────────────────────────────
const { isDark, toggle } = useTheme()

// ── Auth ──────────────────────────────────────────────────────────
const { login, register, isAuthenticated, extractErrorMessage } = useAuth()
if (isAuthenticated()) navigateTo('/dashboard')

// ── Modo login / signup ───────────────────────────────────────────
const mode = ref<'login' | 'signup'>('login')
const isLogin = computed(() => mode.value === 'login')

// ── Estado del formulario ─────────────────────────────────────────
const showPassword = ref(false)
const isLoading    = ref(false)
const generalError = ref('')   // solo errores del servidor (ej. email ya existe)
const submitted    = ref(false)
const touched      = ref<Record<string, boolean>>({})

const correo          = ref('')
const password        = ref('')
const nombres         = ref('')
const apellidoPaterno = ref('')
const apellidoMaterno = ref('')
const semestre        = ref('')
const licenciatura    = ref('')

const SEMESTRES = ['primero','segundo','tercero','cuarto','quinto','sexto','séptimo','octavo','noveno','décimo']

// ── Reglas de validación (mismas que el backend) ──────────────────
const LETTERS_RE  = /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/
const EMAIL_RE    = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PASSWORD_RE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&_\-#])[A-Za-z\d@$!%*?&_\-#]{8,}$/

// ── Errores por campo ─────────────────────────────────────────────
const fieldErrors = computed<Record<string, string>>(() => {
  const e: Record<string, string> = {}
  if (!isLogin.value) {
    if (!nombres.value.trim())
      e.nombres = 'El nombre no puede estar vacío.'
    else if (!LETTERS_RE.test(nombres.value))
      e.nombres = 'Solo letras y espacios, sin números ni caracteres especiales.'

    if (!apellidoPaterno.value.trim())
      e.apellidoPaterno = 'Este campo no puede estar vacío.'
    else if (!LETTERS_RE.test(apellidoPaterno.value))
      e.apellidoPaterno = 'Solo letras y espacios, sin números ni caracteres especiales.'

    if (!apellidoMaterno.value.trim())
      e.apellidoMaterno = 'Este campo no puede estar vacío.'
    else if (!LETTERS_RE.test(apellidoMaterno.value))
      e.apellidoMaterno = 'Solo letras y espacios, sin números ni caracteres especiales.'

    if (!semestre.value)
      e.semestre = 'Selecciona un semestre.'

    if (!licenciatura.value.trim())
      e.licenciatura = 'El campo licenciatura no puede estar vacío.'
    else if (!LETTERS_RE.test(licenciatura.value))
      e.licenciatura  = 'Solo letras y espacios, sin números ni caracteres especiales.'
  }
  if (!correo.value.trim())
    e.correo = 'El campo correo no puede estar vacío.'
  else if (!EMAIL_RE.test(correo.value))
    e.correo = 'El correo debe ser una dirección de email válida.'

  if (!password.value)
    e.password = 'La contraseña no puede estar vacía.'
  else if (!PASSWORD_RE.test(password.value))
    e.password = 'La contraseña no cumple todos los requisitos.'

  return e
})

/** Devuelve el error de un campo solo si fue tocado o ya se intentó enviar */
function showErr(field: string): string | null {
  if (!submitted.value && !touched.value[field]) return null
  return fieldErrors.value[field] ?? null
}

function touch(field: string) {
  touched.value[field] = true
}

// ── Checklist de contraseña en tiempo real ────────────────────────
const pwReqs = computed(() => ({
  length:  { label: 'Mínimo 8 caracteres',      ok: password.value.length >= 8 },
  upper:   { label: 'Al menos 1 mayúscula',      ok: /[A-Z]/.test(password.value) },
  lower:   { label: 'Al menos 1 minúscula',      ok: /[a-z]/.test(password.value) },
  number:  { label: 'Al menos 1 número',         ok: /\d/.test(password.value) },
  special: { label: 'Al menos 1 especial (@$!%*?&_-#)', ok: /[@$!%*?&_\-#]/.test(password.value) },
}))

const pwAllValid  = computed(() => Object.values(pwReqs.value).every(r => r.ok))
const showPwCheck = computed(() => !isLogin.value && password.value.length > 0)

// ── Reset ──────────────────────────────────────────────────────────
function resetForm() {
  generalError.value = ''
  submitted.value = false
  touched.value = {}
  showPassword.value = false
  correo.value = ''
  password.value = ''
  nombres.value = ''
  apellidoPaterno.value = ''
  apellidoMaterno.value = ''
  semestre.value = ''
  licenciatura.value = ''
}

function switchMode(m: 'login' | 'signup') {
  mode.value = m
  resetForm()
}

// ── Submit ────────────────────────────────────────────────────────
async function handleSubmit() {
  submitted.value = true
  generalError.value = ''
  if (Object.keys(fieldErrors.value).length > 0) return   // errores frontend

  isLoading.value = true
  try {
    if (isLogin.value) {
      await login(correo.value, password.value)
    } else {
      await register({
        nombres: nombres.value,
        apellidoPaterno: apellidoPaterno.value,
        apellidoMaterno: apellidoMaterno.value,
        semestre: semestre.value,
        licenciatura: licenciatura.value,
        correo: correo.value,
        password: password.value,
      })
    }
  } catch (err) {
    generalError.value = extractErrorMessage(err)
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="flex items-center justify-center min-h-screen px-4 py-10"
    style="background-color: var(--c-bg);">

    <!-- Toggle de tema -->
    <button @click="toggle"
      class="fixed top-4 right-4 z-50 w-9 h-9 rounded-full flex items-center justify-center transition-all hover:scale-110"
      :style="{ backgroundColor: 'var(--c-surface)', border: '1px solid var(--c-separator)', color: 'var(--c-text-2)' }"
      :title="isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'">
      <Sun v-if="isDark" class="w-4 h-4" />
      <Moon v-else class="w-4 h-4" />
    </button>

    <!-- Card -->
    <div class="w-full max-w-[460px] rounded-2xl shadow-lg"
      :style="{
        backgroundColor: 'var(--c-card)',
        border: '1px solid var(--c-card-border)',
        boxShadow: isDark ? '0 8px 40px rgba(0,0,0,0.6)' : '0 4px 24px rgba(0,0,0,0.08)',
      }">

      <!-- CardHeader -->
      <div class="px-8 pt-8 pb-4">

        <!-- Tabs -->
        <div class="flex rounded-xl p-1 mb-7"
          :style="{ backgroundColor: 'var(--c-tab-bg)', border: '1px solid var(--c-tab-border)' }">
          <button @click="switchMode('login')"
            class="flex-1 flex items-center justify-center gap-2 text-sm font-medium py-2.5 rounded-lg transition-all duration-200"
            :style="isLogin
              ? { backgroundColor: 'var(--c-accent)', color: 'var(--c-accent-text)', boxShadow: '0 2px 10px var(--c-accent-shadow)' }
              : { backgroundColor: 'transparent', color: 'var(--c-text-2)' }">
            <LogIn class="size-4" /> Iniciar sesión
          </button>
          <button @click="switchMode('signup')"
            class="flex-1 flex items-center justify-center gap-2 text-sm font-medium py-2.5 rounded-lg transition-all duration-200"
            :style="!isLogin
              ? { backgroundColor: 'var(--c-accent)', color: 'var(--c-accent-text)', boxShadow: '0 2px 10px var(--c-accent-shadow)' }
              : { backgroundColor: 'transparent', color: 'var(--c-text-2)' }">
            <UserPlus class="size-4" /> Registrarse
          </button>
        </div>

        <h2 class="text-2xl font-semibold text-center" style="color: var(--c-text-1);">
          {{ isLogin ? '¡Bienvenido de vuelta!' : 'Crea tu cuenta' }}
        </h2>
        <p class="text-center text-sm mt-1.5" style="color: var(--c-text-2);">
          {{ isLogin ? 'Ingresa tus credenciales para continuar.' : 'Regístrate y comienza a organizar tus tareas.' }}
        </p>
      </div>

      <!-- CardContent -->
      <div class="px-8 pb-8 pt-2">
        <form @submit.prevent="handleSubmit" class="space-y-4">

          <!-- ── Registro ── -->
          <template v-if="!isLogin">

            <!-- Nombres -->
            <div>
              <label class="block text-sm font-medium mb-1.5" style="color: var(--c-text-1);">Nombres</label>
              <div class="flex items-center gap-2 rounded-lg px-3 py-2.5 transition-colors"
                :style="{
                  border: `1px solid ${showErr('nombres') ? '#ef4444' : 'var(--c-input-border)'}`,
                  backgroundColor: 'var(--c-input)',
                }">
                <User class="w-4 h-4 flex-shrink-0" style="color: var(--c-icon);" />
                <input v-model="nombres" type="text" placeholder="Ana Sofía" required
                  @blur="touch('nombres')"
                  class="w-full bg-transparent text-sm outline-none border-none"
                  style="color: var(--c-text-1); caret-color: var(--c-accent);" />
              </div>
              <p v-if="showErr('nombres')" class="text-xs mt-1" style="color: #ef4444;">
                {{ showErr('nombres') }}
              </p>
            </div>

            <!-- Apellidos -->
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-sm font-medium mb-1.5" style="color: var(--c-text-1);">Ap. paterno</label>
                <div class="flex items-center gap-2 rounded-lg px-3 py-2.5"
                  :style="{
                    border: `1px solid ${showErr('apellidoPaterno') ? '#ef4444' : 'var(--c-input-border)'}`,
                    backgroundColor: 'var(--c-input)',
                  }">
                  <User class="w-4 h-4 flex-shrink-0" style="color: var(--c-icon);" />
                  <input v-model="apellidoPaterno" type="text" placeholder="García" required
                    @blur="touch('apellidoPaterno')"
                    class="w-full bg-transparent text-sm outline-none border-none"
                    style="color: var(--c-text-1); caret-color: var(--c-accent);" />
                </div>
                <p v-if="showErr('apellidoPaterno')" class="text-xs mt-1" style="color: #ef4444;">
                  {{ showErr('apellidoPaterno') }}
                </p>
              </div>
              <div>
                <label class="block text-sm font-medium mb-1.5" style="color: var(--c-text-1);">Ap. materno</label>
                <div class="flex items-center gap-2 rounded-lg px-3 py-2.5"
                  :style="{
                    border: `1px solid ${showErr('apellidoMaterno') ? '#ef4444' : 'var(--c-input-border)'}`,
                    backgroundColor: 'var(--c-input)',
                  }">
                  <User class="w-4 h-4 flex-shrink-0" style="color: var(--c-icon);" />
                  <input v-model="apellidoMaterno" type="text" placeholder="López" required
                    @blur="touch('apellidoMaterno')"
                    class="w-full bg-transparent text-sm outline-none border-none"
                    style="color: var(--c-text-1); caret-color: var(--c-accent);" />
                </div>
                <p v-if="showErr('apellidoMaterno')" class="text-xs mt-1" style="color: #ef4444;">
                  {{ showErr('apellidoMaterno') }}
                </p>
              </div>
            </div>

            <!-- Semestre + Licenciatura -->
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-sm font-medium mb-1.5" style="color: var(--c-text-1);">Semestre</label>
                <div class="flex items-center gap-2 rounded-lg px-3 py-2.5"
                  :style="{
                    border: `1px solid ${showErr('semestre') ? '#ef4444' : 'var(--c-input-border)'}`,
                    backgroundColor: 'var(--c-input)',
                  }">
                  <BookOpen class="w-4 h-4 flex-shrink-0" style="color: var(--c-icon);" />
                  <select v-model="semestre" required
                    @blur="touch('semestre')"
                    class="w-full bg-transparent text-sm outline-none border-none appearance-none"
                    :style="{ color: semestre ? 'var(--c-text-1)' : 'var(--c-text-3)' }">
                    <option value="" disabled :style="{ background: 'var(--c-card)', color: 'var(--c-text-3)' }">Selecciona</option>
                    <option v-for="s in SEMESTRES" :key="s" :value="s"
                      :style="{ background: 'var(--c-card)', color: 'var(--c-text-1)' }">
                      {{ s.charAt(0).toUpperCase() + s.slice(1) }}
                    </option>
                  </select>
                </div>
                <p v-if="showErr('semestre')" class="text-xs mt-1" style="color: #ef4444;">
                  {{ showErr('semestre') }}
                </p>
              </div>
              <div>
                <label class="block text-sm font-medium mb-1.5" style="color: var(--c-text-1);">Licenciatura</label>
                <div class="flex items-center gap-2 rounded-lg px-3 py-2.5"
                  :style="{
                    border: `1px solid ${showErr('licenciatura') ? '#ef4444' : 'var(--c-input-border)'}`,
                    backgroundColor: 'var(--c-input)',
                  }">
                  <GraduationCap class="w-4 h-4 flex-shrink-0" style="color: var(--c-icon);" />
                  <input v-model="licenciatura" type="text" placeholder="Ing. Sistemas" required
                    @blur="touch('licenciatura')"
                    class="w-full bg-transparent text-sm outline-none border-none"
                    style="color: var(--c-text-1); caret-color: var(--c-accent);" />
                </div>
                <p v-if="showErr('licenciatura')" class="text-xs mt-1" style="color: #ef4444;">
                  {{ showErr('licenciatura') }}
                </p>
              </div>
            </div>

          </template>

          <!-- ── Correo ── -->
          <div>
            <label class="block text-sm font-medium mb-1.5" style="color: var(--c-text-1);">Correo electrónico</label>
            <div class="flex items-center gap-2 rounded-lg px-3 py-2.5 transition-colors"
              :style="{
                border: `1px solid ${showErr('correo') ? '#ef4444' : 'var(--c-input-border)'}`,
                backgroundColor: 'var(--c-input)',
              }">
              <Mail class="w-4 h-4 flex-shrink-0" style="color: var(--c-icon);" />
              <input v-model="correo" type="email" placeholder="ana@correo.com" required autocomplete="off"
                @blur="touch('correo')"
                class="w-full bg-transparent text-sm outline-none border-none"
                style="color: var(--c-text-1); caret-color: var(--c-accent);" />
            </div>
            <p v-if="showErr('correo')" class="text-xs mt-1" style="color: #ef4444;">
              {{ showErr('correo') }}
            </p>
          </div>

          <!-- ── Contraseña ── -->
          <div>
            <label class="block text-sm font-medium mb-1.5" style="color: var(--c-text-1);">Contraseña</label>
            <div class="flex items-center gap-2 rounded-lg px-3 py-2.5 transition-colors"
              :style="{
                border: `1px solid ${showErr('password') ? '#ef4444' : 'var(--c-input-border)'}`,
                backgroundColor: 'var(--c-input)',
              }">
              <Lock class="w-4 h-4 flex-shrink-0" style="color: var(--c-icon);" />
              <input v-model="password" :type="showPassword ? 'text' : 'password'"
                placeholder="••••••••" required
                @blur="touch('password')"
                class="w-full bg-transparent text-sm outline-none border-none"
                style="color: var(--c-text-1); caret-color: var(--c-accent);" />
              <button type="button" @click="showPassword = !showPassword"
                class="flex-shrink-0 hover:opacity-70 transition-opacity"
                style="color: var(--c-icon);">
                <EyeOff v-if="showPassword" class="w-4 h-4" />
                <Eye v-else class="w-4 h-4" />
              </button>
            </div>

            <!-- Error de contraseña (solo login o si no se muestra el checklist) -->
            <p v-if="showErr('password') && !showPwCheck" class="text-xs mt-1" style="color: #ef4444;">
              {{ showErr('password') }}
            </p>

            <!-- Checklist en tiempo real (solo signup mientras escribe) -->
            <Transition name="fade-down">
              <div v-if="showPwCheck"
                class="mt-2 rounded-lg px-3 py-2.5 space-y-1"
                :style="{ backgroundColor: 'var(--c-surface)', border: '1px solid var(--c-separator)' }">
                <p class="text-xs font-medium mb-1.5" style="color: var(--c-text-2);">Requisitos de contraseña</p>
                <div v-for="(req, key) in pwReqs" :key="key"
                  class="flex items-center gap-2 text-xs transition-colors duration-200"
                  :style="{ color: req.ok ? '#22c55e' : (showErr('password') ? '#ef4444' : 'var(--c-text-3)') }">
                  <div class="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 transition-colors duration-200"
                    :style="{
                      backgroundColor: req.ok ? 'rgba(34,197,94,0.12)' : 'transparent',
                      border: `1px solid ${req.ok ? '#22c55e' : 'var(--c-separator)'}`,
                    }">
                    <Check v-if="req.ok" class="w-2.5 h-2.5" />
                    <XIcon v-else class="w-2.5 h-2.5" style="color: var(--c-text-3);" />
                  </div>
                  {{ req.label }}
                </div>
              </div>
            </Transition>
          </div>

          <!-- Recordarme / Olvidé (solo login) -->
          <div v-if="isLogin" class="flex items-center justify-between">
            <label class="flex items-center gap-2 text-xs cursor-pointer select-none" style="color: var(--c-text-2);">
              <input type="checkbox" style="accent-color: var(--c-accent);" />
              Recordarme 30 días
            </label>
            <a href="#" class="text-xs font-medium hover:underline" style="color: var(--c-accent);">
              ¿Olvidaste tu contraseña?
            </a>
          </div>

          <!-- Error del servidor (email ya existe, credenciales incorrectas, etc.) -->
          <div v-if="generalError" class="px-4 py-3 text-sm rounded-lg"
            style="color: #ef4444; background-color: rgba(239,68,68,0.07); border: 1px solid rgba(239,68,68,0.18);">
            {{ generalError }}
          </div>

          <!-- Submit -->
          <button type="submit" :disabled="isLoading"
            class="w-full py-3 rounded-xl text-sm font-semibold cursor-pointer transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 active:scale-[0.98]"
            :style="{
              backgroundColor: 'var(--c-accent)',
              color: 'var(--c-accent-text)',
              boxShadow: '0 4px 18px var(--c-accent-shadow)',
              marginTop: '8px',
            }">
            <span v-if="isLoading" class="flex items-center justify-center gap-2">
              <svg class="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
              </svg>
              {{ isLogin ? 'Iniciando sesión...' : 'Creando cuenta...' }}
            </span>
            <span v-else>{{ isLogin ? 'Iniciar sesión' : 'Crear cuenta' }}</span>
          </button>

        </form>

        <!-- Footer -->
        <p class="text-xs text-center mt-5" style="color: var(--c-text-2);">
          {{ isLogin ? '¿No tienes cuenta?' : '¿Ya tienes cuenta?' }}
          <button @click="switchMode(isLogin ? 'signup' : 'login')"
            class="font-semibold ml-1 hover:underline" style="color: var(--c-accent);">
            {{ isLogin ? 'Regístrate' : 'Inicia sesión' }}
          </button>
        </p>
        <p class="text-xs text-center mt-2.5" style="color: var(--c-text-3);">
          Al continuar, aceptas nuestros
          <span class="cursor-pointer hover:underline" style="color: var(--c-accent);">Términos de servicio</span>
          y la
          <span class="cursor-pointer hover:underline" style="color: var(--c-accent);">Política de privacidad</span>.
        </p>
      </div>

    </div>
  </div>
</template>

<style scoped>
.fade-down-enter-active, .fade-down-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.fade-down-enter-from, .fade-down-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
</style>
