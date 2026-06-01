export interface AuthUser {
  id: string
  nombres: string
  apellidoPaterno: string
  apellidoMaterno: string
  semestre: string
  licenciatura: string
  correo: string
  calendarUrl: string | null
}

interface AuthResponse {
  accessToken: string
  user: AuthUser
}

export const useAuth = () => {
  const config  = useRuntimeConfig()
  const apiBase = config.public.apiBase as string

  const user  = useState<AuthUser | null>('auth_user', () => null)
  const token = useCookie<string | null>('auth_token', {
    maxAge:   60 * 60 * 8,
    sameSite: 'lax',
  })

  function authHeaders() {
    return { Authorization: `Bearer ${token.value}` }
  }

  function saveSession(data: AuthResponse) {
    token.value = data.accessToken
    user.value  = data.user
  }

  function extractErrorMessage(err: unknown): string {
    const e   = err as { data?: { message?: string | string[] } }
    const msg = e?.data?.message
    if (Array.isArray(msg)) return msg.join(' · ')
    return msg || 'Ocurrió un error inesperado.'
  }

  async function login(correo: string, password: string): Promise<void> {
    const data = await $fetch<AuthResponse>(`${apiBase}/auth/signin`, {
      method: 'POST',
      body:   { correo, password },
    })
    saveSession(data)
    await navigateTo('/dashboard')
  }

  async function register(payload: {
    nombres: string
    apellidoPaterno: string
    apellidoMaterno: string
    semestre: string
    licenciatura: string
    correo: string
    password: string
  }): Promise<void> {
    const data = await $fetch<AuthResponse>(`${apiBase}/auth/signup`, {
      method: 'POST',
      body:   payload,
    })
    saveSession(data)
    await navigateTo('/dashboard')
  }

  function logout() {
    token.value = null
    user.value  = null
    navigateTo('/')
  }

  function setCalendarUrl(url: string) {
    if (user.value) user.value = { ...user.value, calendarUrl: url }
  }

  async function updateCalendarUrl(calendarUrl: string): Promise<{ ok: boolean; error?: string }> {
    try {
      const result = await $fetch<{ calendarUrl: string }>(`${apiBase}/calendar/register`, {
        method:  'POST',
        body:    { calendarUrl },
        headers: authHeaders(),
      })
      if (user.value) {
        user.value = { ...user.value, calendarUrl: result.calendarUrl }
      }
      return { ok: true }
    } catch (err) {
      return { ok: false, error: extractErrorMessage(err) }
    }
  }

  async function updateProfile(dto: {
    nombres?: string
    apellidoPaterno?: string
    apellidoMaterno?: string
    semestre?: string
    licenciatura?: string
  }): Promise<{ ok: boolean; error?: string }> {
    try {
      const updated = await $fetch<AuthUser>(`${apiBase}/users/profile`, {
        method:  'PATCH',
        body:    dto,
        headers: authHeaders(),
      })
      if (user.value) {
        user.value = {
          ...user.value,
          nombres:         updated.nombres,
          apellidoPaterno: updated.apellidoPaterno,
          apellidoMaterno: updated.apellidoMaterno,
          semestre:        updated.semestre,
          licenciatura:    updated.licenciatura,
        }
      }
      return { ok: true }
    } catch (err) {
      return { ok: false, error: extractErrorMessage(err) }
    }
  }

  function isAuthenticated(): boolean {
    return !!token.value
  }

  return {
    user, token,
    login, register, logout,
    isAuthenticated, extractErrorMessage,
    setCalendarUrl, updateCalendarUrl, updateProfile,
  }
}
