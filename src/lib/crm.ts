import type {
  LeadStatus,
  TaskPriority,
  TaskStatus,
} from "@/generated/prisma/enums";

export const leadStatusMeta: Record<
  LeadStatus,
  { label: string; className: string; tone: string }
> = {
  NEW: {
    label: "Nuevo",
    className: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200",
    tone: "#64748b",
  },
  CONTACTED: {
    label: "Contactado",
    className: "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300",
    tone: "#1f8bfa",
  },
  QUALIFIED: {
    label: "Calificado",
    className: "bg-cyan-50 text-cyan-700 dark:bg-cyan-950/60 dark:text-cyan-300",
    tone: "#0ea5e9",
  },
  PROPOSAL: {
    label: "Propuesta",
    className: "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
    tone: "#f59e0b",
  },
  NEGOTIATION: {
    label: "Negociación",
    className: "bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300",
    tone: "#8b5cf6",
  },
  WON: {
    label: "Ganado",
    className: "bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300",
    tone: "#14b8a6",
  },
  LOST: {
    label: "Perdido",
    className: "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300",
    tone: "#f43f5e",
  },
};

export const leadStatusOrder: readonly LeadStatus[] = [
  "NEW",
  "CONTACTED",
  "QUALIFIED",
  "PROPOSAL",
  "NEGOTIATION",
  "WON",
  "LOST",
];

export const taskStatusMeta: Record<TaskStatus, { label: string; className: string }> = {
  TODO: {
    label: "Pendiente",
    className: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200",
  },
  IN_PROGRESS: {
    label: "En progreso",
    className: "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300",
  },
  DONE: {
    label: "Completada",
    className: "bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300",
  },
  CANCELLED: {
    label: "Cancelada",
    className: "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300",
  },
};

export const taskPriorityMeta: Record<
  TaskPriority,
  { label: string; className: string; rank: number }
> = {
  LOW: {
    label: "Baja",
    className: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
    rank: 1,
  },
  MEDIUM: {
    label: "Media",
    className: "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300",
    rank: 2,
  },
  HIGH: {
    label: "Alta",
    className: "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
    rank: 3,
  },
  URGENT: {
    label: "Urgente",
    className: "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300",
    rank: 4,
  },
};

export const sourceOptions = [
  "Web",
  "LinkedIn",
  "Instagram",
  "Facebook",
  "Google",
  "Referido",
  "Evento",
  "Outbound",
  "Otro",
] as const;

export const activityTypeLabels = {
  NOTE: "Nota",
  CALL: "Llamada",
  EMAIL: "Correo",
  MEETING: "Reunión",
  FOLLOW_UP: "Seguimiento",
  STATUS_CHANGE: "Cambio de estado",
  TASK_COMPLETED: "Tarea completada",
  OTHER: "Otro",
} as const;
