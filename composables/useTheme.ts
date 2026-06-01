import { computed } from 'vue'

export const useTheme = () => {
  const theme = useCookie<'dark' | 'light'>('theme', {
    default: () => 'dark',
    maxAge: 365 * 24 * 3600,
    sameSite: 'lax',
  })

  const isDark = computed(() => theme.value === 'dark')

  const toggle = () => {
    theme.value = isDark.value ? 'light' : 'dark'
    if (process.client) {
      document.documentElement.classList.toggle('dark', theme.value === 'dark')
    }
  }

  return { theme, isDark, toggle }
}
