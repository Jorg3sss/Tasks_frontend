<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  ArrowLeft, Sun, Moon, Monitor, Bell, BellOff,
  Globe, Lock, Trash2, LogOut, ChevronRight, Check,
} from 'lucide-vue-next'

definePageMeta({ middleware: 'auth' })

const router = useRouter()
const { isDark, theme, toggle } = useTheme()
const { logout, user } = useAuth()

// ── Tema ───────────────────────────────────────────────────────────
const themeOptions = [
  { id: 'light', label: 'Claro',     icon: Sun },
  { id: 'dark',  label: 'Oscuro',    icon: Moon },
]

function setTheme(t: string) {
  if ((t === 'dark') !== isDark.value) toggle()
}

// ── Notificaciones ─────────────────────────────────────────────────
const notifEnabled = ref(true)
const notifEmail   = ref(true)

// ── Idioma ─────────────────────────────────────────────────────────
const language = ref('es')

// ── Confirmar logout ───────────────────────────────────────────────
const confirmLogout = ref(false)

// ── Sección activa ─────────────────────────────────────────────────
type Section = 'appearance' | 'notifications' | 'privacy' | 'account'
const activeSection = ref<Section>('appearance')

const sections: { id: Section; label: string; icon: any; desc: string }[] = [
  { id: 'appearance',    label: 'Apariencia',     icon: Sun,    desc: 'Tema y visualización' },
  { id: 'notifications', label: 'Notificaciones',  icon: Bell,   desc: 'Correos y alertas' },
  { id: 'privacy',       label: 'Privacidad',      icon: Lock,   desc: 'Seguridad de la cuenta' },
  { id: 'account',       label: 'Cuenta',          icon: Trash2, desc: 'Opciones de cuenta' },
]
</script>

<template>
  <div class="min-h-screen transition-colors duration-200" style="background-color: var(--c-bg);">
    <div class="max-w-4xl mx-auto px-6 py-8">

      <!-- Header -->
      <div class="flex items-center gap-4 mb-8">
        <button @click="router.push('/dashboard')"
          class="w-9 h-9 rounded-full flex items-center justify-center transition-all hover:scale-105"
          :style="{ backgroundColor: 'var(--c-surface)', border: '1px solid var(--c-separator)', color: 'var(--c-text-2)' }">
          <ArrowLeft :size="16" />
        </button>
        <div>
          <p class="text-xs font-medium uppercase tracking-widest mb-0.5" style="color: var(--c-accent);">
            Configuración
          </p>
          <h1 class="text-2xl font-semibold" style="color: var(--c-text-1);">Ajustes</h1>
        </div>
      </div>

      <div class="flex gap-6">

        <!-- Sidebar de secciones -->
        <nav class="w-48 flex-shrink-0 space-y-1">
          <button v-for="sec in sections" :key="sec.id"
            @click="activeSection = sec.id"
            class="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all"
            :style="activeSection === sec.id
              ? { backgroundColor: 'rgba(37,99,235,0.1)', color: 'var(--c-accent)' }
              : { backgroundColor: 'transparent', color: 'var(--c-text-2)' }">
            <component :is="sec.icon" :size="16" class="flex-shrink-0" />
            <div>
              <p class="text-xs font-medium">{{ sec.label }}</p>
            </div>
          </button>
        </nav>

        <!-- Contenido -->
        <div class="flex-1 min-w-0">

          <!-- ── Apariencia ─────────────────────────────────────── -->
          <div v-if="activeSection === 'appearance'">
            <div class="rounded-2xl overflow-hidden"
              :style="{ backgroundColor: 'var(--c-card)', border: '1px solid var(--c-card-border)' }">
              <div class="px-5 py-3" :style="{ borderBottom: '1px solid var(--c-separator)' }">
                <p class="text-xs font-semibold uppercase tracking-widest" style="color: var(--c-text-2);">
                  Tema de la interfaz
                </p>
              </div>
              <div class="p-5">
                <div class="grid grid-cols-2 gap-3">
                  <button v-for="opt in themeOptions" :key="opt.id"
                    @click="setTheme(opt.id)"
                    class="relative flex flex-col items-center gap-3 p-4 rounded-xl transition-all"
                    :style="{
                      border: (opt.id === 'dark') === isDark
                        ? '2px solid var(--c-accent)'
                        : '1px solid var(--c-separator)',
                      backgroundColor: 'var(--c-surface)',
                    }">
                    <component :is="opt.icon" :size="24"
                      :style="{ color: (opt.id === 'dark') === isDark ? 'var(--c-accent)' : 'var(--c-text-2)' }" />
                    <span class="text-sm font-medium"
                      :style="{ color: (opt.id === 'dark') === isDark ? 'var(--c-accent)' : 'var(--c-text-2)' }">
                      {{ opt.label }}
                    </span>
                    <div v-if="(opt.id === 'dark') === isDark"
                      class="absolute top-2 right-2 w-5 h-5 rounded-full flex items-center justify-center"
                      :style="{ backgroundColor: 'var(--c-accent)' }">
                      <Check :size="11" style="color: white;" />
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- ── Notificaciones ──────────────────────────────────── -->
          <div v-else-if="activeSection === 'notifications'">
            <div class="rounded-2xl overflow-hidden"
              :style="{ backgroundColor: 'var(--c-card)', border: '1px solid var(--c-card-border)' }">
              <div class="px-5 py-3" :style="{ borderBottom: '1px solid var(--c-separator)' }">
                <p class="text-xs font-semibold uppercase tracking-widest" style="color: var(--c-text-2);">
                  Preferencias de notificaciones
                </p>
              </div>

              <!-- Toggle correo -->
              <div class="px-5 py-4 flex items-center justify-between"
                :style="{ borderBottom: '1px solid var(--c-separator)' }">
                <div class="flex items-center gap-3">
                  <div class="w-8 h-8 rounded-lg flex items-center justify-center"
                    :style="{ backgroundColor: 'rgba(37,99,235,0.1)' }">
                    <Bell :size="14" style="color: var(--c-accent);" />
                  </div>
                  <div>
                    <p class="text-sm font-medium" style="color: var(--c-text-1);">Correo al completar tarea</p>
                    <p class="text-xs" style="color: var(--c-text-3);">Recibe un email cuando la IA genere una solución</p>
                  </div>
                </div>
                <button @click="notifEmail = !notifEmail"
                  class="w-11 h-6 rounded-full transition-all relative flex-shrink-0"
                  :style="{ backgroundColor: notifEmail ? 'var(--c-accent)' : 'var(--c-separator)' }">
                  <div class="w-4.5 h-4.5 rounded-full bg-white absolute top-0.5 transition-all"
                    :style="{ left: notifEmail ? 'calc(100% - 20px)' : '2px' }" />
                </button>
              </div>

              <!-- Correo actual -->
              <div class="px-5 py-4">
                <p class="text-xs mb-1" style="color: var(--c-text-3);">Las notificaciones se enviarán a:</p>
                <p class="text-sm font-medium" style="color: var(--c-text-1);">{{ user?.correo }}</p>
              </div>
            </div>
          </div>

          <!-- ── Privacidad ───────────────────────────────────────── -->
          <div v-else-if="activeSection === 'privacy'">
            <div class="rounded-2xl overflow-hidden"
              :style="{ backgroundColor: 'var(--c-card)', border: '1px solid var(--c-card-border)' }">
              <div class="px-5 py-3" :style="{ borderBottom: '1px solid var(--c-separator)' }">
                <p class="text-xs font-semibold uppercase tracking-widest" style="color: var(--c-text-2);">
                  Seguridad
                </p>
              </div>
              <div class="px-5 py-6 flex flex-col gap-4">
                <div class="rounded-xl p-4"
                  :style="{ backgroundColor: 'rgba(37,99,235,0.05)', border: '1px solid rgba(37,99,235,0.15)' }">
                  <div class="flex items-start gap-3">
                    <Lock :size="16" style="color: var(--c-accent);" class="mt-0.5" />
                    <div>
                      <p class="text-sm font-medium" style="color: var(--c-text-1);">Autenticación JWT</p>
                      <p class="text-xs mt-1" style="color: var(--c-text-2);">
                        Tu sesión está protegida con token JWT con expiración de 8 horas.
                        Al cerrar sesión el token se elimina automáticamente.
                      </p>
                    </div>
                  </div>
                </div>
                <div class="rounded-xl p-4"
                  :style="{ backgroundColor: 'rgba(16,185,129,0.05)', border: '1px solid rgba(16,185,129,0.15)' }">
                  <div class="flex items-start gap-3">
                    <Check :size="16" style="color: #10b981;" class="mt-0.5" />
                    <div>
                      <p class="text-sm font-medium" style="color: var(--c-text-1);">Contraseña cifrada</p>
                      <p class="text-xs mt-1" style="color: var(--c-text-2);">
                        Tu contraseña se almacena con bcrypt (salt 10). Nunca se guarda en texto plano.
                      </p>
                    </div>
                  </div>
                </div>
                <p class="text-xs" style="color: var(--c-text-3);">
                  Para cambiar tu contraseña, cierra sesión y usa la opción de registro nuevamente
                  o contacta al administrador.
                </p>
              </div>
            </div>
          </div>

          <!-- ── Cuenta ───────────────────────────────────────────── -->
          <div v-else-if="activeSection === 'account'">
            <div class="rounded-2xl overflow-hidden"
              :style="{ backgroundColor: 'var(--c-card)', border: '1px solid var(--c-card-border)' }">
              <div class="px-5 py-3" :style="{ borderBottom: '1px solid var(--c-separator)' }">
                <p class="text-xs font-semibold uppercase tracking-widest" style="color: var(--c-text-2);">
                  Opciones de cuenta
                </p>
              </div>

              <!-- Cerrar sesión -->
              <div class="px-5 py-4" :style="{ borderBottom: '1px solid var(--c-separator)' }">
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-3">
                    <div class="w-8 h-8 rounded-lg flex items-center justify-center"
                      :style="{ backgroundColor: 'rgba(239,68,68,0.1)' }">
                      <LogOut :size="14" style="color: #ef4444;" />
                    </div>
                    <div>
                      <p class="text-sm font-medium" style="color: var(--c-text-1);">Cerrar sesión</p>
                      <p class="text-xs" style="color: var(--c-text-3);">Salir de tu cuenta en este dispositivo</p>
                    </div>
                  </div>
                  <template v-if="!confirmLogout">
                    <button @click="confirmLogout = true"
                      class="text-xs px-3 py-1.5 rounded-lg transition-all hover:opacity-80"
                      style="color: #ef4444; background-color: rgba(239,68,68,0.1);">
                      Salir
                    </button>
                  </template>
                  <template v-else>
                    <div class="flex items-center gap-2">
                      <button @click="confirmLogout = false"
                        class="text-xs px-3 py-1.5 rounded-lg transition-all hover:opacity-80"
                        :style="{ color: 'var(--c-text-2)', backgroundColor: 'var(--c-surface)', border: '1px solid var(--c-separator)' }">
                        Cancelar
                      </button>
                      <button @click="logout"
                        class="text-xs px-3 py-1.5 rounded-lg transition-all hover:opacity-80 font-medium"
                        style="color: white; background-color: #ef4444;">
                        Confirmar
                      </button>
                    </div>
                  </template>
                </div>
              </div>

              <!-- Versión -->
              <div class="px-5 py-4">
                <p class="text-xs" style="color: var(--c-text-3);">TaskFlow v1.0.0 · Hecho con NestJS + Nuxt 3</p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  </div>
</template>
