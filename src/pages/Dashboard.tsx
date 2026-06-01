import { useState } from "react";
import { MenuContainer, MenuItem } from "@/components/ui/fluid-menu";
import {
  Menu as MenuIcon,
  X,
  Home,
  BookOpen,
  User,
  Settings,
  Clock,
  LogOut,
  RefreshCw,
  FileText,
  Code2,
  Monitor,
  PenLine,
  Search,
} from "lucide-react";

type TaskStatus = "Pendiente" | "Entregada" | "Atrasada";
type TaskType = "Ensayo" | "Código" | "Presentación" | "Ejercicio" | "Investigación";
type FilterType = "Todas" | "Pendientes" | "Entregadas";

interface Task {
  id: string;
  subject: string;
  title: string;
  dueDate: string;
  status: TaskStatus;
  type: TaskType;
}

const tasks: Task[] = [
  { id: "TASK-001", subject: "Cálculo Diferencial", title: "Límites y Continuidad", dueDate: "2026-04-15", status: "Pendiente", type: "Ejercicio" },
  { id: "TASK-002", subject: "Programación II", title: "Implementar un árbol AVL", dueDate: "2026-04-02", status: "Atrasada", type: "Código" },
  { id: "TASK-003", subject: "Historia del Arte", title: "El Renacimiento italiano y sus principales exponentes", dueDate: "2026-04-20", status: "Pendiente", type: "Ensayo" },
  { id: "TASK-004", subject: "Inglés Técnico", title: "Technical Writing Assignment", dueDate: "2026-04-03", status: "Entregada", type: "Ensayo" },
  { id: "TASK-005", subject: "Estructuras de Datos", title: "Proyecto Final: Sistema de Rutas con Grafos", dueDate: "2026-04-30", status: "Pendiente", type: "Código" },
  { id: "TASK-006", subject: "Bases de Datos", title: "Normalización y Modelado ER", dueDate: "2026-04-01", status: "Entregada", type: "Presentación" },
  { id: "TASK-007", subject: "Redes de Computadoras", title: "Protocolo TCP/IP y Modelo OSI", dueDate: "2026-04-04", status: "Atrasada", type: "Investigación" },
  { id: "TASK-008", subject: "Álgebra Lineal", title: "Transformaciones Lineales y Eigenvalores", dueDate: "2026-04-18", status: "Pendiente", type: "Ejercicio" },
  { id: "TASK-009", subject: "Ingeniería de Software", title: "Diagrama UML de Clases", dueDate: "2026-04-25", status: "Pendiente", type: "Presentación" },
  { id: "TASK-010", subject: "Estadística", title: "Análisis de Regresión Lineal", dueDate: "2026-04-06", status: "Entregada", type: "Ejercicio" },
];

const statusConfig: Record<TaskStatus, { dot: string; text: string; bg: string }> = {
  Pendiente: { dot: "bg-yellow-400", text: "text-yellow-300", bg: "bg-yellow-400/10" },
  Entregada: { dot: "bg-green-400", text: "text-green-300", bg: "bg-green-400/10" },
  Atrasada:  { dot: "bg-red-400",   text: "text-red-300",   bg: "bg-red-400/10"   },
};

const typeConfig: Record<TaskType, { icon: React.ReactNode; label: string }> = {
  Ensayo:        { icon: <FileText size={12} />,  label: "Ensayo" },
  Código:        { icon: <Code2 size={12} />,     label: "Código" },
  Presentación:  { icon: <Monitor size={12} />,   label: "Presentación" },
  Ejercicio:     { icon: <PenLine size={12} />,   label: "Ejercicio" },
  Investigación: { icon: <Search size={12} />,    label: "Investigación" },
};

function formatDate(dateStr: string) {
  const date = new Date(dateStr + "T00:00:00");
  return date.toLocaleDateString("es-MX", { day: "2-digit", month: "short", year: "numeric" });
}

interface DashboardProps {
  onLogout: () => void;
}

export default function Dashboard({ onLogout }: DashboardProps) {
  const [filter, setFilter] = useState<FilterType>("Todas");
  const [syncing, setSyncing] = useState(false);

  const filteredTasks = tasks.filter((t) => {
    if (filter === "Pendientes") return t.status === "Pendiente" || t.status === "Atrasada";
    if (filter === "Entregadas") return t.status === "Entregada";
    return true;
  });

  const handleSync = () => {
    setSyncing(true);
    setTimeout(() => setSyncing(false), 1200);
  };

  const filters: FilterType[] = ["Todas", "Pendientes", "Entregadas"];

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#2c2c2c" }}>
      {/* Fluid menu — fixed top-left */}
      <div className="fixed top-5 left-5 z-50">
        <MenuContainer>
          <MenuItem
            icon={
              <div className="relative w-6 h-6">
                <div className="absolute inset-0 transition-all duration-300 ease-in-out origin-center opacity-100 scale-100 rotate-0 [div[data-expanded=true]_&]:opacity-0 [div[data-expanded=true]_&]:scale-0 [div[data-expanded=true]_&]:rotate-180">
                  <MenuIcon size={24} strokeWidth={1.5} />
                </div>
                <div className="absolute inset-0 transition-all duration-300 ease-in-out origin-center opacity-0 scale-0 -rotate-180 [div[data-expanded=true]_&]:opacity-100 [div[data-expanded=true]_&]:scale-100 [div[data-expanded=true]_&]:rotate-0">
                  <X size={24} strokeWidth={1.5} />
                </div>
              </div>
            }
          />
          <MenuItem icon={<Home size={24} strokeWidth={1.5} />} />
          <MenuItem icon={<BookOpen size={24} strokeWidth={1.5} />} />
          <MenuItem icon={<User size={24} strokeWidth={1.5} />} />
          <MenuItem icon={<Settings size={24} strokeWidth={1.5} />} />
        </MenuContainer>
      </div>

      {/* Main content */}
      <div className="pl-24 pr-8 pt-6 pb-12 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight" style={{ color: "#f5f5f5" }}>
              Mis Tareas
            </h1>
            <p className="text-sm mt-0.5" style={{ color: "#b3b3b3" }}>
              {tasks.length} tareas en total &middot; {tasks.filter((t) => t.status === "Pendiente").length} pendientes
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Sync indicator */}
            <button
              onClick={handleSync}
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-md transition-colors"
              style={{ color: "#b3b3b3", backgroundColor: "#404040" }}
            >
              <RefreshCw size={12} className={syncing ? "animate-spin" : ""} />
              {syncing ? "Sincronizando..." : "Sincronizado"}
            </button>

            {/* Logout */}
            <button
              onClick={onLogout}
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-md transition-colors hover:opacity-80"
              style={{ color: "#f5f5f5", backgroundColor: "#404040" }}
            >
              <LogOut size={12} />
              Salir
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-6 mb-8 border-b pb-3" style={{ borderColor: "#5a5a5a" }}>
          {filters.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className="text-sm font-medium pb-3 -mb-3 transition-colors relative"
              style={{
                color: filter === f ? "#f5f5f5" : "#b3b3b3",
              }}
            >
              {f}
              {filter === f && (
                <span
                  className="absolute bottom-0 left-0 right-0 h-[2px] rounded-full"
                  style={{ backgroundColor: "#6C3FF5" }}
                />
              )}
            </button>
          ))}
          <span className="ml-auto text-xs" style={{ color: "#b3b3b3" }}>
            {filteredTasks.length} resultado{filteredTasks.length !== 1 ? "s" : ""}
          </span>
        </div>

        {/* Task grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredTasks.map((task) => {
            const status = statusConfig[task.status];
            const type = typeConfig[task.type];
            return (
              <div
                key={task.id}
                className="rounded-xl p-4 flex flex-col gap-3 cursor-default transition-all duration-200 hover:scale-[0.98]"
                style={{
                  backgroundColor: "#525252",
                  border: "1px solid #5a5a5a",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLDivElement).style.backgroundColor = "#5c5c5c";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLDivElement).style.backgroundColor = "#525252";
                }}
              >
                {/* Subject */}
                <span className="text-xs font-medium uppercase tracking-wider" style={{ color: "#b3b3b3" }}>
                  {task.subject}
                </span>

                {/* Title */}
                <h3 className="text-sm font-semibold leading-snug" style={{ color: "#f5f5f5" }}>
                  {task.title}
                </h3>

                {/* Badges */}
                <div className="flex flex-wrap gap-2">
                  {/* Status badge */}
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs px-2 py-0.5 rounded-md font-medium ${status.bg} ${status.text}`}
                    style={{ backgroundColor: "#404040" }}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
                    {task.status}
                  </span>

                  {/* Type badge */}
                  <span
                    className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-md"
                    style={{ backgroundColor: "#404040", color: "#b3b3b3" }}
                  >
                    {type.icon}
                    {type.label}
                  </span>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between mt-auto pt-2" style={{ borderTop: "1px solid #5a5a5a" }}>
                  <span className="flex items-center gap-1 text-xs" style={{ color: "#b3b3b3" }}>
                    <Clock size={11} />
                    {formatDate(task.dueDate)}
                  </span>
                  <span className="text-xs font-mono" style={{ color: "#5a5a5a" }}>
                    {task.id}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
