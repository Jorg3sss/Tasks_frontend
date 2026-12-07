# Tasks — Frontend

Aplicación web en **Nuxt 3 (Vue)** para organizar las tareas escolares: el estudiante conecta su calendario de Moodle, ve sus tareas por materia y estado, y descarga una guía de apoyo en PDF generada con IA.

> Backend y API: [Tasks_backend](https://github.com/Jorg3sss/Tasks_backend)

<!-- Agrega aquí una captura de pantalla: ![Dashboard](docs/screenshot.png) -->

## Funcionalidades

- **Inicio de sesión y registro** con JWT y middleware que protege las rutas privadas.
- **Dashboard de tareas** con filtros por materia, tipo y estado (pendiente, entregada, vencida, completada).
- **Sincronización con Moodle** con un botón para volver a descargar el calendario `.ics`.
- **Gestión de materias** con vista de detalle por materia.
- **Visor de guías** generadas con IA y descarga en PDF.
- **Perfil y configuración**, incluida la portada personalizada para los documentos.
- **Tema claro y oscuro** guardado en cookies.

## Tecnologías

**Nuxt 3** · **Vue 3 (Composition API)** · **TypeScript** · **Tailwind CSS** · **Lucide Icons** · **Docker**

## Organización

| Carpeta | Contenido |
|---|---|
| `pages/` | `index` (login), `dashboard`, `subjects`, `profile`, `settings` |
| `composables/` | Lógica reutilizable: `useAuth`, `useTasks`, `useCover`, `useTheme` |
| `middleware/` | `auth.ts`: redirige al login si no hay sesión |
| `components/` | `SolutionViewer` y componentes de la pantalla de login |

El detalle de cada composable y su comunicación con el backend está en [`Agents.md`](Agents.md).

## Cómo correrlo

```bash
npm install
```

Define la URL del backend:

```env
API_BASE_URL=http://localhost:3001/api
```

```bash
npm run dev       # http://localhost:3000
npm run build     # compilación para producción
```

Con Docker:

```bash
docker build -t tasks-frontend .
docker run -p 3000:3000 -e API_BASE_URL=http://localhost:3001/api tasks-frontend
```
