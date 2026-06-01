export default defineNuxtConfig({
  devtools: { enabled: false },
  modules: ['@nuxtjs/tailwindcss'],
  css: ['~/assets/css/main.css'],

  runtimeConfig: {
    public: {
      // Cambia el puerto si tu backend corre en otro
      apiBase: process.env.API_BASE_URL || 'http://165.245.148.89:3001/api',
    },
  },
})
