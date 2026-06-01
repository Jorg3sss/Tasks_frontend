<script setup lang="ts">
import { computed } from 'vue'
import {
  X, Download, FileText, ExternalLink, Code2, Archive,
  BookOpen, Monitor, PenLine, Search, Calendar, Tag, AlignLeft,
} from 'lucide-vue-next'
import type { Task } from '~/composables/useTasks'

const props = defineProps<{
  task: Task | null
  show: boolean
}>()

const emit = defineEmits<{ close: [] }>()

const config  = useRuntimeConfig()
const apiBase = (config.public.apiBase as string).replace('/api', '')

const pdfFullUrl = computed(() =>
  props.task?.solution?.pdfUrl ? `${apiBase}${props.task.solution.pdfUrl}` : null
)
const zipFullUrl = computed(() =>
  props.task?.solution?.zipUrl ? `${apiBase}${props.task.solution.zipUrl}` : null
)

function formatDate(d: string | Date) {
  return new Date(d).toLocaleDateString('es-MX', { day: '2-digit', month: 'long', year: 'numeric' })
}

const typeLabels: Record<string, string> = {
  ESSAY: 'Ensayo / Reporte', CODE_SNIPPET: 'Programación', UML_DIAGRAM: 'Diagrama UML',
  PRESENTATION: 'Presentación', READING: 'Lectura', EXAM: 'Examen', OTHER: 'Tarea',
}

const typeIcons: Record<string, any> = {
  ESSAY: FileText, CODE_SNIPPET: Code2, UML_DIAGRAM: Monitor,
  PRESENTATION: Monitor, READING: BookOpen, EXAM: PenLine, OTHER: Search,
}

const statusColors: Record<string, string> = {
  PENDING:   'rgba(234,179,8,0.15)',
  SUBMITTED: 'rgba(99,102,241,0.15)',
  COMPLETED: 'rgba(16,185,129,0.15)',
  OVERDUE:   'rgba(239,68,68,0.15)',
}
const statusLabels: Record<string, string> = {
  PENDING:   'Pendiente', SUBMITTED: 'Enviada',
  COMPLETED: 'Completada', OVERDUE: 'Vencida',
}
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="show && task"
        class="fixed inset-0 z-[100] flex items-start justify-center"
        style="background-color: rgba(0,0,0,0.75); backdrop-filter: blur(6px); padding: 24px 16px;"
        @click.self="emit('close')">

        <!-- Panel principal — ancho grande, casi pantalla completa -->
        <div class="w-full flex flex-col rounded-2xl overflow-hidden"
          style="
            max-width: 960px;
            max-height: calc(100vh - 48px);
            background-color: var(--c-card);
            border: 1px solid var(--c-card-border);
            box-shadow: 0 32px 80px rgba(0,0,0,0.6);
          ">

          <!-- ── Barra de título ─────────────────────────────────── -->
          <div class="flex items-center justify-between px-6 py-3 flex-shrink-0"
            style="border-bottom: 1px solid var(--c-separator); background: var(--c-surface);">
            <div class="flex items-center gap-2 min-w-0">
              <component :is="typeIcons[task.type] ?? Search" :size="15"
                style="color: var(--c-accent); flex-shrink: 0;" />
              <span class="text-sm font-semibold truncate" style="color: var(--c-text-1);">
                {{ task.title }}
              </span>
            </div>
            <button @click="emit('close')"
              class="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ml-3"
              style="background: var(--c-badge); color: var(--c-text-2);"
              title="Cerrar">
              <X class="w-4 h-4" />
            </button>
          </div>

          <!-- ── Cuerpo scrolleable ─────────────────────────────── -->
          <div class="flex-1 overflow-y-auto">

            <!-- Detalles de la tarea -->
            <div class="px-6 py-5 flex flex-col gap-4"
              style="border-bottom: 1px solid var(--c-separator);">

              <!-- Fila de badges -->
              <div class="flex flex-wrap items-center gap-2">
                <!-- Materia -->
                <span class="flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full"
                  style="background: var(--c-surface); color: var(--c-accent); border: 1px solid var(--c-card-border);">
                  <Tag :size="10" />
                  {{ task.subject?.name ?? 'Sin materia' }}
                </span>

                <!-- Tipo -->
                <span class="flex items-center gap-1 text-xs px-2.5 py-1 rounded-full"
                  style="background: var(--c-surface); color: var(--c-text-2); border: 1px solid var(--c-card-border);">
                  <component :is="typeIcons[task.type] ?? Search" :size="10" />
                  {{ typeLabels[task.type] ?? task.type }}
                </span>

                <!-- Estado -->
                <span class="text-xs px-2.5 py-1 rounded-full font-medium"
                  :style="{ background: statusColors[task.status] ?? 'var(--c-surface)', color: 'var(--c-text-2)' }">
                  {{ statusLabels[task.status] ?? task.status }}
                </span>
              </div>

              <!-- Fechas -->
              <div class="flex flex-wrap gap-4">
                <div class="flex items-center gap-1.5 text-xs" style="color: var(--c-text-3);">
                  <Calendar :size="12" />
                  <span>Asignada: <strong style="color: var(--c-text-2);">{{ formatDate(task.assignedDate) }}</strong></span>
                </div>
                <div class="flex items-center gap-1.5 text-xs" style="color: var(--c-text-3);">
                  <Calendar :size="12" />
                  <span>Entrega: <strong style="color: var(--c-text-2);">{{ formatDate(task.dueDate) }}</strong></span>
                </div>
              </div>

              <!-- Descripción -->
              <div v-if="task.description" class="rounded-xl p-3"
                style="background: var(--c-surface); border: 1px solid var(--c-card-border);">
                <div class="flex items-center gap-1.5 mb-1.5" style="color: var(--c-text-3);">
                  <AlignLeft :size="11" />
                  <span class="text-xs font-medium uppercase" style="letter-spacing: 0.05em;">Descripción</span>
                </div>
                <p class="text-sm leading-relaxed whitespace-pre-wrap" style="color: var(--c-text-2);">{{ task.description }}</p>
              </div>
            </div>

            <!-- ── Sin solución ───────────────────────────────── -->
            <div v-if="!task.solution"
              class="flex flex-col items-center justify-center py-16 gap-3"
              style="color: var(--c-text-3);">
              <FileText class="w-14 h-14 opacity-20" />
              <p class="text-sm font-semibold">Solución pendiente de generación</p>
              <p class="text-xs text-center max-w-xs opacity-70">
                La IA procesará esta tarea automáticamente. Recibirás un correo cuando esté lista.
              </p>
            </div>

            <!-- ── Con solución ──────────────────────────────── -->
            <div v-else class="flex flex-col">

              <!-- Barra de descarga -->
              <div class="flex items-center justify-between px-6 py-3 flex-wrap gap-3"
                style="background: var(--c-surface); border-bottom: 1px solid var(--c-separator);">
                <span class="text-xs" style="color: var(--c-text-3);">
                  Solución disponible · {{ formatDate(task.solution.generadoEn) }}
                </span>

                <div class="flex items-center gap-2 flex-wrap">
                  <!-- Nueva pestaña -->
                  <a v-if="pdfFullUrl" :href="pdfFullUrl" target="_blank" rel="noopener"
                    class="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg"
                    style="background: var(--c-badge); color: var(--c-text-2); border: 1px solid var(--c-separator);">
                    <ExternalLink class="w-3.5 h-3.5" /> Abrir
                  </a>

                  <!-- Descargar ZIP — solo CODE_SNIPPET -->
                  <a v-if="task.type === 'CODE_SNIPPET' && zipFullUrl"
                    :href="zipFullUrl" :download="`codigo-${task.id}.zip`"
                    class="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg font-medium"
                    style="background: rgba(234,179,8,0.15); color: #92400e; border: 1px solid rgba(234,179,8,0.35);">
                    <Archive class="w-3.5 h-3.5" /> Código (.zip)
                  </a>

                  <!-- ZIP no disponible aún (para code, avisamos si falta) -->
                  <span v-else-if="task.type === 'CODE_SNIPPET' && !zipFullUrl"
                    class="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg opacity-50"
                    style="background: var(--c-badge); color: var(--c-text-3); border: 1px solid var(--c-separator);">
                    <Archive class="w-3.5 h-3.5" /> Sin código ZIP
                  </span>

                  <!-- Descargar PDF -->
                  <a v-if="pdfFullUrl" :href="pdfFullUrl" :download="`solucion-${task.id}.pdf`"
                    class="flex items-center gap-1.5 text-xs px-3 py-2 rounded-lg font-medium"
                    style="background: var(--c-accent); color: var(--c-accent-text); box-shadow: 0 2px 8px var(--c-accent-shadow);">
                    <Download class="w-3.5 h-3.5" />
                    {{ task.type === 'CODE_SNIPPET' ? 'PDF Solución' : 'Descargar PDF' }}
                  </a>
                </div>
              </div>

              <!-- Visor de PDF -->
              <iframe v-if="pdfFullUrl"
                :src="pdfFullUrl"
                class="w-full"
                style="height: 600px; border: none;"
                title="Visor de solución" />
            </div>

          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-enter-active, .modal-leave-active { transition: opacity 0.2s ease; }
.modal-enter-from, .modal-leave-to { opacity: 0; }
</style>
