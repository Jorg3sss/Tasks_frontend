export interface CoverPage {
  id: string
  pdfUrl: string
  isCustom: boolean
  userId: string
  createdAt: string
}

export const useCover = () => {
  const config  = useRuntimeConfig()
  const apiBase = config.public.apiBase as string
  const { token } = useAuth()

  const cover    = useState<CoverPage | null>('cover_page', () => null)
  const loading  = ref(false)
  const error    = ref<string | null>(null)

  function authHeaders() {
    return { Authorization: `Bearer ${token.value}` }
  }

  async function fetchCover(): Promise<void> {
    try {
      const result = await $fetch<CoverPage | null>(`${apiBase}/covers`, {
        headers: authHeaders(),
      })
      cover.value = result
    } catch {
      cover.value = null
    }
  }

  async function uploadCover(file: File): Promise<{ ok: boolean; error?: string }> {
    loading.value = true
    error.value   = null
    try {
      const formData = new FormData()
      formData.append('file', file)

      const result = await $fetch<CoverPage>(`${apiBase}/covers/upload`, {
        method: 'POST',
        body: formData,
        headers: { Authorization: `Bearer ${token.value}` },
      })
      cover.value = result
      return { ok: true }
    } catch (err: any) {
      const msg = err?.data?.message
      const errorMsg = Array.isArray(msg) ? msg.join(' · ') : (msg || 'Error al subir la portada.')
      error.value = errorMsg
      return { ok: false, error: errorMsg }
    } finally {
      loading.value = false
    }
  }

  async function generateCover(): Promise<{ ok: boolean; error?: string }> {
    loading.value = true
    error.value   = null
    try {
      const result = await $fetch<CoverPage>(`${apiBase}/covers/generate`, {
        method: 'POST',
        headers: authHeaders(),
      })
      cover.value = result
      return { ok: true }
    } catch (err: any) {
      const msg = err?.data?.message
      const errorMsg = Array.isArray(msg) ? msg.join(' · ') : (msg || 'Error al generar la portada.')
      error.value = errorMsg
      return { ok: false, error: errorMsg }
    } finally {
      loading.value = false
    }
  }

  async function deleteCover(): Promise<{ ok: boolean; error?: string }> {
    try {
      await $fetch(`${apiBase}/covers`, {
        method: 'DELETE',
        headers: authHeaders(),
      })
      cover.value = null
      return { ok: true }
    } catch (err: any) {
      return { ok: false, error: 'Error al eliminar la portada.' }
    }
  }

  return {
    cover, loading, error,
    fetchCover, uploadCover, generateCover, deleteCover,
  }
}
