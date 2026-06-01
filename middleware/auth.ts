import type { AuthUser } from '~/composables/useAuth'

/**
 * Middleware que protege rutas que requieren sesión activa.
 * - Sin token → login
 * - Token presente pero user state vacío → rehidrata desde /users/me
 * - Token inválido/expirado → limpia cookie y redirige a login
 */
export default defineNuxtRouteMiddleware(async () => {
  const token  = useCookie<string | null>('auth_token')
  const user   = useState<AuthUser | null>('auth_user', () => null)
  const config = useRuntimeConfig()

  if (!token.value) {
    return navigateTo('/')
  }

  // Token existe pero user se perdió (recarga de página) → rehidratar
  if (!user.value) {
    try {
      const data = await $fetch<AuthUser>(`${config.public.apiBase}/users/me`, {
        headers: { Authorization: `Bearer ${token.value}` },
      })
      user.value = data
    } catch {
      // Token expirado o inválido
      token.value = null
      return navigateTo('/')
    }
  }
})
