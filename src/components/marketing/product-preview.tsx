import {
  BarChart3,
  Bell,
  CalendarCheck,
  Kanban,
  LayoutDashboard,
  ListChecks,
  MessagesSquare,
  Search,
  Settings,
  Target,
  TrendingUp,
  Users,
} from "lucide-react";

import { LogoMark } from "@/components/brand/logo-mark";

const navItems = [
  { label: "Dashboard", icon: LayoutDashboard, active: true },
  { label: "Prospectos", icon: Users, active: false },
  { label: "Pipeline", icon: Kanban, active: false },
  { label: "Tareas", icon: ListChecks, active: false },
  { label: "Actividades", icon: MessagesSquare, active: false },
  { label: "Reportes", icon: BarChart3, active: false },
] as const;

const metrics = [
  {
    label: "Pipeline abierto",
    value: "$51.400",
    change: "+12,4%",
    icon: TrendingUp,
    tone: "text-emerald-600 bg-emerald-50",
  },
  {
    label: "Tasa de cierre",
    value: "28,6%",
    change: "+3,1%",
    icon: Target,
    tone: "text-blue bg-brand-soft",
  },
  {
    label: "Tareas para hoy",
    value: "7",
    change: "2 vencidas",
    icon: CalendarCheck,
    tone: "text-amber-600 bg-amber-50",
  },
] as const;

const columns = [
  {
    title: "Nuevo",
    dot: "bg-slate-400",
    count: 2,
    cards: [
      { name: "María González", company: "Estudio Norte", amount: "$4.800", tag: "Web" },
      { name: "Colegio San José", company: "Educación", amount: "$12.000", tag: "Inbound" },
    ],
  },
  {
    title: "Contactado",
    dot: "bg-blue",
    count: 2,
    cards: [
      { name: "Carlos Ruiz", company: "Academia Delta", amount: "$2.400", tag: "Demo" },
      { name: "Laura Méndez", company: "Instituto Aurora", amount: "$8.600", tag: "Referido" },
    ],
  },
  {
    title: "Interesado",
    dot: "bg-teal",
    count: 2,
    cards: [
      { name: "Andrés Silva", company: "Pyme Lab", amount: "$6.200", tag: "Propuesta" },
      { name: "Valentina Ríos", company: "Consultora V", amount: "$15.000", tag: "Prioridad" },
    ],
  },
] as const;

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0] ?? "")
    .slice(0, 2)
    .join("");
}

export function ProductPreview() {
  return (
    <div
      className="relative"
      role="img"
      aria-label="Vista previa del dashboard de NEXORA Flow con métricas, pipeline de ventas y tareas."
    >
      <div
        aria-hidden
        className="absolute -inset-6 rounded-[2.5rem] bg-gradient-to-br from-blue/30 via-teal/10 to-transparent blur-2xl"
      />
      <div
        aria-hidden
        className="relative rounded-[2rem] border border-white/10 bg-white/5 p-2 shadow-glow"
      >
        <div className="overflow-hidden rounded-[1.5rem] bg-[#f4f7fb] ring-1 ring-black/5">
          <div className="flex items-center gap-2 border-b border-line bg-white px-4 py-2.5">
            <div className="flex gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            </div>
            <div className="mx-auto flex h-6 w-full max-w-[240px] items-center justify-center gap-2 rounded-md bg-surface text-[9px] font-semibold tracking-wide text-slate">
              <span className="h-1.5 w-1.5 rounded-full bg-teal" />
              app.nexoratechnologies.com
            </div>
            <span className="rounded-full bg-teal/10 px-2 py-1 text-[8px] font-bold tracking-[0.16em] text-teal uppercase">
              Demo
            </span>
          </div>

          <div className="flex min-h-[420px]">
            <aside className="hidden w-[150px] shrink-0 flex-col bg-ink p-3 lg:flex">
              <div className="flex items-center gap-2 px-2 py-1">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#080b20]">
                  <LogoMark className="h-5 w-5" />
                </span>
                <span className="text-[10px] font-bold tracking-[0.12em] text-white uppercase">
                  NEXORA <span className="text-blue">Flow</span>
                </span>
              </div>

              <nav className="mt-6 space-y-1">
                {navItems.map((item) => (
                  <div
                    key={item.label}
                    className={
                      item.active
                        ? "flex items-center gap-2 rounded-lg bg-white/10 px-2.5 py-2 text-[10px] font-semibold text-white"
                        : "flex items-center gap-2 rounded-lg px-2.5 py-2 text-[10px] font-medium text-white/50"
                    }
                  >
                    <item.icon className="h-3.5 w-3.5" aria-hidden />
                    {item.label}
                  </div>
                ))}
              </nav>

              <div className="mt-auto space-y-1 border-t border-white/10 pt-3">
                <div className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-[10px] font-medium text-white/50">
                  <Settings className="h-3.5 w-3.5" aria-hidden />
                  Configuración
                </div>
                <div className="flex items-center gap-2 rounded-xl bg-white/5 p-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-blue to-teal text-[9px] font-bold text-white">
                    AT
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[10px] font-semibold text-white">
                      Andrea Torres
                    </span>
                    <span className="block text-[8px] text-white/40">OWNER</span>
                  </span>
                </div>
              </div>
            </aside>

            <div className="min-w-0 flex-1 p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2 rounded-lg bg-white px-2.5 py-2 text-[10px] text-slate shadow-sm ring-1 ring-line">
                  <Search className="h-3.5 w-3.5 shrink-0" aria-hidden />
                  <span className="truncate">Buscar prospectos, tareas...</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="hidden items-center gap-1.5 rounded-lg bg-white px-2.5 py-2 text-[9px] font-semibold text-navy shadow-sm ring-1 ring-line sm:flex">
                    <span className="h-1.5 w-1.5 rounded-full bg-teal" />
                    NEXORA Demo
                  </span>
                  <span className="relative flex h-7 w-7 items-center justify-center rounded-lg bg-white text-slate shadow-sm ring-1 ring-line">
                    <Bell className="h-3.5 w-3.5" aria-hidden />
                    <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-rose-500" />
                  </span>
                </div>
              </div>

              <div className="mt-4 flex items-end justify-between gap-3">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.16em] text-slate uppercase">
                    Pipeline
                  </p>
                  <h3 className="mt-1 text-lg font-bold tracking-tight text-navy">
                    Tu semana comercial
                  </h3>
                </div>
                <span className="rounded-lg bg-ink px-2.5 py-1.5 text-[9px] font-semibold text-white">
                  + Nuevo prospecto
                </span>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2">
                {metrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-xl bg-white p-2.5 shadow-sm ring-1 ring-line"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="truncate text-[8px] font-semibold text-slate">
                        {metric.label}
                      </span>
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md ${metric.tone}`}
                      >
                        <metric.icon className="h-3 w-3" aria-hidden />
                      </span>
                    </div>
                    <p className="mt-2 text-sm font-bold tracking-tight text-navy">
                      {metric.value}
                    </p>
                    <p className="mt-0.5 text-[8px] font-medium text-emerald-600">
                      {metric.change}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {columns.map((column) => (
                  <div
                    key={column.title}
                    className="rounded-xl bg-white/70 p-2 ring-1 ring-line/80"
                  >
                    <div className="flex items-center justify-between gap-1 px-1">
                      <span className="flex items-center gap-1.5 text-[9px] font-bold text-navy">
                        <span className={`h-1.5 w-1.5 rounded-full ${column.dot}`} />
                        {column.title}
                      </span>
                      <span className="text-[8px] font-semibold text-slate">{column.count}</span>
                    </div>
                    <div className="mt-2 space-y-1.5">
                      {column.cards.map((card) => (
                        <div
                          key={card.name}
                          className="rounded-lg bg-white p-2 shadow-sm ring-1 ring-line/80"
                        >
                          <div className="flex items-center gap-1.5">
                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-soft text-[7px] font-bold text-blue">
                              {initials(card.name)}
                            </span>
                            <span className="truncate text-[8px] font-semibold text-navy">
                              {card.name}
                            </span>
                          </div>
                          <p className="mt-1 truncate text-[7px] text-slate">{card.company}</p>
                          <div className="mt-1.5 flex items-center justify-between gap-1">
                            <span className="text-[8px] font-bold text-navy">{card.amount}</span>
                            <span className="rounded bg-surface px-1 py-0.5 text-[6px] font-semibold text-slate">
                              {card.tag}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div
        aria-hidden
        className="absolute -bottom-5 -left-4 hidden animate-float rounded-2xl border border-line bg-white p-3 shadow-card lg:block"
      >
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-mint-soft text-mint">
            <TrendingUp className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[10px] font-semibold text-slate">Pipeline este mes</p>
            <p className="text-sm font-bold text-navy">+24,8%</p>
          </div>
        </div>
      </div>

      <div
        aria-hidden
        className="absolute -top-4 -right-3 hidden animate-float-slow rounded-2xl border border-line bg-white p-3 shadow-card lg:block"
      >
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-soft text-blue">
            <CalendarCheck className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[10px] font-semibold text-slate">Próxima tarea</p>
            <p className="text-xs font-bold text-navy">Llamar a Laura · 10:30</p>
          </div>
        </div>
      </div>
    </div>
  );
}
