import {
  ArrowRight,
  BarChart3,
  Briefcase,
  Building2,
  CalendarCheck,
  Check,
  ChevronDown,
  GraduationCap,
  Kanban,
  ListChecks,
  LockKeyhole,
  MessagesSquare,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
  Zap,
} from "lucide-react";
import Link from "next/link";

import { LogoMark } from "@/components/brand/logo-mark";
import { ProductPreview } from "@/components/marketing/product-preview";
import { SiteHeader } from "@/components/marketing/site-header";
import { Button } from "@/components/ui/button";
import { salesHref } from "@/lib/site";

const heroProof = [
  "Multi-tenant por diseño",
  "Roles OWNER · ADMIN · MEMBER",
  "Auditoría de cambios críticos",
] as const;

const stats = [
  { value: "5", label: "etapas de pipeline", detail: "De nuevo a ganado" },
  { value: "3", label: "roles con límites", detail: "Permisos claros" },
  { value: "360°", label: "visión del prospecto", detail: "Historial y tareas" },
  { value: "100%", label: "aislado por organización", detail: "Sin fugas de datos" },
] as const;

const features = [
  {
    title: "Pipeline que habla claro",
    description:
      "Cinco etapas, una sola verdad. Arrastra, mueve y entiende qué necesita tu equipo para cerrar la semana.",
    icon: Kanban,
  },
  {
    title: "Prospectos con contexto",
    description:
      "Cada contacto con su empresa, origen, propietario, etiquetas e historial completo en una ficha accionable.",
    icon: Users,
  },
  {
    title: "Tareas que no se pierden",
    description:
      "Asigna, prioriza y vence tareas con recordatorios visuales. Lo urgente aparece antes de que sea tarde.",
    icon: ListChecks,
  },
  {
    title: "Actividad centralizada",
    description:
      "Llamadas, correos, reuniones y notas en un timeline que cualquiera del equipo puede retomar.",
    icon: MessagesSquare,
  },
  {
    title: "Reportes que deciden",
    description:
      "Pipeline abierto, tasa de cierre y rendimiento por etapa. Menos intuición, más evidencia.",
    icon: BarChart3,
  },
  {
    title: "Seguridad desde la base",
    description:
      "Cada consulta vive dentro de su organización. Roles, permisos y auditoría para operar tranquilo.",
    icon: ShieldCheck,
  },
] as const;

const securityCards = [
  {
    title: "Aislamiento por organización",
    description:
      "Cada prospecto, tarea y reporte se consulta con el tenant activo. Acceder a otro contexto devuelve 404.",
    icon: LockKeyhole,
  },
  {
    title: "Roles con límites reales",
    description:
      "OWNER, ADMIN y MEMBER con permisos distintos. El servidor siempre valida, no solo la interfaz.",
    icon: ShieldCheck,
  },
  {
    title: "Trazabilidad sin ruido",
    description:
      "Cambios críticos, accesos y acciones sensibles quedan registrados para revisión de OWNER y ADMIN.",
    icon: CalendarCheck,
  },
  {
    title: "Sesiones protegidas",
    description:
      "Cookies httpOnly, rotación de sesión y rate limiting en los flujos de acceso más expuestos.",
    icon: Zap,
  },
] as const;

const audiences = [
  {
    title: "Educadores y academias",
    description:
      "Ordena inscripciones, seguimientos y renovaciones sin mezclar prospectos entre programas.",
    icon: GraduationCap,
    bullets: ["Prospectos por programa", "Seguimiento de inscripción", "Tareas de renovación"],
  },
  {
    title: "Pymes en crecimiento",
    description:
      "Un solo lugar para que ventas, administración y dirección vean el mismo pipeline.",
    icon: Building2,
    bullets: ["Pipeline compartido", "Roles por área", "Reportes de cierre"],
  },
  {
    title: "Profesionales independientes",
    description:
      "Menos hojas de cálculo, más claridad. Tu operación comercial con estándar de empresa.",
    icon: Briefcase,
    bullets: ["Agenda comercial", "Historial de clientes", "Seguimiento simple"],
  },
] as const;

const plans = [
  {
    name: "Free",
    description: "Para empezar a ordenar tu pipeline sin fricción.",
    price: "Gratis",
    note: "Acceso anticipado",
    cta: "Solicitar acceso",
    featured: false,
    features: ["1 organización", "Prospectos y tareas", "Pipeline visual", "Panel completo"],
  },
  {
    name: "Pro",
    description: "Para equipos que necesitan velocidad y control.",
    price: "A medida",
    note: "Precios de lanzamiento",
    cta: "Solicitar demo",
    featured: true,
    features: [
      "Todo lo de Free",
      "Miembros y roles",
      "Reportes y actividad",
      "Soporte prioritario",
    ],
  },
  {
    name: "Enterprise",
    description: "Para operaciones con varias organizaciones y auditoría.",
    price: "A medida",
    note: "Facturación personalizada",
    cta: "Hablar con ventas",
    featured: false,
    features: [
      "Múltiples organizaciones",
      "Auditoría avanzada",
      "Acompañamiento dedicado",
      "Condiciones a medida",
    ],
  },
] as const;

const faqs = [
  {
    question: "¿Qué es NEXORA Flow?",
    answer:
      "Es un CRM SaaS multi-tenant para equipos que venden conocimiento: prospectos, pipeline, tareas, actividades y reportes en una sola plataforma, con aislamiento por organización.",
  },
  {
    question: "¿Puedo gestionar varias organizaciones?",
    answer:
      "Sí. Un mismo usuario puede pertenecer a varias organizaciones con roles distintos y cambiar de contexto sin mezclar datos. Cada organización mantiene su propio pipeline y equipo.",
  },
  {
    question: "¿Cómo se protegen los datos?",
    answer:
      "El acceso se resuelve siempre contra la organización activa y la membresía del usuario. Los recursos ajenos responden 404, los permisos se validan en servidor y las acciones críticas se auditan.",
  },
  {
    question: "¿Está disponible en español e inglés?",
    answer:
      "El producto se está construyendo bilingüe desde el inicio. La experiencia, los correos y las validaciones se preparan para español e inglés antes del lanzamiento.",
  },
  {
    question: "¿Necesito tarjeta para probarlo?",
    answer:
      "No. El acceso anticipado y el plan Free no requieren tarjeta. Para equipos que necesitan roles, reportes o varias organizaciones, coordinamos una demo.",
  },
  {
    question: "¿Puedo migrar mis prospectos actuales?",
    answer:
      "Estamos preparando la importación desde CSV. Cuéntanos cómo tienes tus datos hoy y lo incluimos en el plan de incorporación.",
  },
] as const;

export default function HomePage() {
  return (
    <main className="overflow-hidden">
      <SiteHeader />

      <section className="relative bg-ink text-white">
        <div aria-hidden className="bg-grid mask-fade-b absolute inset-0 opacity-50" />
        <div
          aria-hidden
          className="absolute -top-40 left-1/2 h-[560px] w-[860px] -translate-x-1/2 rounded-full bg-blue/20 blur-[130px]"
        />
        <div
          aria-hidden
          className="absolute -bottom-40 -left-24 h-96 w-96 rounded-full bg-teal/15 blur-[110px]"
        />

        <div className="relative mx-auto max-w-7xl px-4 pt-16 pb-24 sm:px-6 sm:pt-20 lg:px-8 lg:pt-24 lg:pb-32">
          <div className="grid items-center gap-14 lg:grid-cols-[1.02fr_0.98fr]">
            <div className="animate-fade-up">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] font-semibold tracking-[0.18em] text-white/70 uppercase">
                <span className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-teal" />
                Acceso anticipado · CRM multi-tenant
              </span>

              <h1 className="mt-6 max-w-2xl text-4xl leading-[1.05] font-black tracking-tight sm:text-5xl lg:text-6xl">
                Vende con orden.{" "}
                <span className="bg-gradient-to-r from-blue via-sky-300 to-teal bg-clip-text text-transparent">
                  Crece sin ruido.
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-base leading-7 text-white/65 sm:text-lg">
                Prospectos, pipeline, tareas y actividad en una sola vista. NEXORA Flow le da a tu
                equipo comercial la claridad de un CRM enterprise, sin la complejidad.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button asChild size="lg" className="bg-white text-ink hover:bg-white/90">
                  <a href={salesHref}>
                    Solicitar demo
                    <ArrowRight aria-hidden />
                  </a>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="secondary"
                  className="border-white/15 bg-white/5 text-white hover:bg-white/10"
                >
                  <Link href="#producto">Ver producto</Link>
                </Button>
              </div>

              <p className="mt-4 text-xs text-white/45">
                Sin tarjeta. Sin compromiso. Configurado para tu equipo.
              </p>

              <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 border-t border-white/10 pt-6">
                {heroProof.map((item) => (
                  <span key={item} className="flex items-center gap-2 text-xs text-white/55">
                    <Check className="h-3.5 w-3.5 text-teal" aria-hidden />
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="relative animate-fade-up [animation-delay:150ms]">
              <ProductPreview />
            </div>
          </div>
        </div>
      </section>

      <section className="relative z-10 mx-auto -mt-12 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-px overflow-hidden rounded-3xl border border-line bg-line shadow-card sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-white p-6">
              <p className="text-3xl font-black tracking-tight text-navy">{stat.value}</p>
              <p className="mt-1 text-sm font-semibold text-navy">{stat.label}</p>
              <p className="mt-1 text-xs text-muted">{stat.detail}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="producto" className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
        <div className="max-w-2xl">
          <p className="text-xs font-bold tracking-[0.24em] text-blue uppercase">Producto</p>
          <h2 className="mt-4 text-3xl font-black tracking-tight text-navy sm:text-4xl lg:text-5xl">
            Un CRM que se siente como una ventaja.
          </h2>
          <p className="mt-5 text-base leading-7 text-muted">
            Cada pantalla está diseñada para responder una pregunta: qué hago ahora para acercar el
            próximo cierre. Sin menús infinitos ni datos que nadie usa.
          </p>
        </div>

        <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <article className="group relative overflow-hidden rounded-3xl bg-ink p-7 text-white shadow-card md:col-span-2">
            <div
              aria-hidden
              className="absolute -top-24 -right-16 h-64 w-64 rounded-full bg-blue/25 blur-3xl transition-transform duration-500 group-hover:scale-110"
            />
            <div className="relative">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-blue">
                <Kanban className="h-5 w-5" aria-hidden />
              </span>
              <h3 className="mt-5 text-xl font-bold tracking-tight">Pipeline que habla claro</h3>
              <p className="mt-3 max-w-lg text-sm leading-6 text-white/60">
                Cinco etapas, una sola verdad. Arrastra, mueve y entiende qué necesita tu equipo
                para cerrar la semana.
              </p>

              <div className="mt-6 grid grid-cols-5 gap-2">
                {["Nuevo", "Contactado", "Interesado", "Ganado", "Perdido"].map((stage, index) => (
                  <div key={stage} className="rounded-xl bg-white/5 p-2 ring-1 ring-white/10">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          index === 3 ? "bg-teal" : index === 4 ? "bg-rose-400" : "bg-blue/70"
                        }`}
                      />
                      <span className="truncate text-[8px] font-semibold text-white/55">
                        {stage}
                      </span>
                    </div>
                    <div className="mt-2 space-y-1">
                      <span className="block h-1.5 w-full rounded-full bg-white/10" />
                      <span className="block h-1.5 w-2/3 rounded-full bg-white/10" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </article>

          {features.slice(1).map((feature) => (
            <article
              key={feature.title}
              className="group rounded-3xl border border-line bg-white p-7 shadow-soft transition-transform duration-300 hover:-translate-y-1"
            >
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-soft text-blue">
                <feature.icon className="h-5 w-5" aria-hidden />
              </span>
              <h3 className="mt-5 text-lg font-bold tracking-tight text-navy">{feature.title}</h3>
              <p className="mt-3 text-sm leading-6 text-muted">{feature.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="seguridad" className="relative overflow-hidden bg-ink py-24 text-white lg:py-32">
        <div aria-hidden className="bg-grid absolute inset-0 opacity-30" />
        <div
          aria-hidden
          className="absolute top-1/2 -right-24 h-96 w-96 -translate-y-1/2 rounded-full bg-teal/15 blur-[110px]"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
            <div>
              <p className="text-xs font-bold tracking-[0.24em] text-teal uppercase">Seguridad</p>
              <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">
                Tu información, aislada por diseño.
              </h2>
              <p className="mt-5 max-w-lg text-base leading-7 text-white/60">
                La multi-tenencia no es una capa añadida al final. Está en el modelo de datos, en
                las consultas y en cada validación de servidor.
              </p>
              <div className="mt-8 inline-flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white/65">
                <LockKeyhole className="h-4 w-4 text-teal" aria-hidden />
                Arquitectura multi-tenant desde la Fase 1
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {securityCards.map((card) => (
                <article
                  key={card.title}
                  className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur"
                >
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-teal">
                    <card.icon className="h-4 w-4" aria-hidden />
                  </span>
                  <h3 className="mt-4 text-sm font-bold">{card.title}</h3>
                  <p className="mt-2 text-xs leading-5 text-white/55">{card.description}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold tracking-[0.24em] text-blue uppercase">Para quién</p>
          <h2 className="mt-4 text-3xl font-black tracking-tight text-navy sm:text-4xl lg:text-5xl">
            Hecho para equipos que venden conocimiento.
          </h2>
          <p className="mt-5 text-base leading-7 text-muted">
            Si tu producto es una clase, una consultoría o un servicio, tu CRM debe entender ese
            ritmo. NEXORA Flow se adapta sin obligarte a un embudo genérico.
          </p>
        </div>

        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {audiences.map((audience) => (
            <article
              key={audience.title}
              className="rounded-3xl border border-line bg-white p-7 shadow-soft"
            >
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-mint-soft text-mint">
                <audience.icon className="h-5 w-5" aria-hidden />
              </span>
              <h3 className="mt-5 text-lg font-bold tracking-tight text-navy">{audience.title}</h3>
              <p className="mt-3 text-sm leading-6 text-muted">{audience.description}</p>
              <ul className="mt-5 space-y-2">
                {audience.bullets.map((bullet) => (
                  <li
                    key={bullet}
                    className="flex items-center gap-2 text-xs font-medium text-navy"
                  >
                    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-mint-soft text-mint">
                      <Check className="h-2.5 w-2.5" aria-hidden />
                    </span>
                    {bullet}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section id="planes" className="bg-surface py-24 lg:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold tracking-[0.24em] text-blue uppercase">Planes</p>
            <h2 className="mt-4 text-3xl font-black tracking-tight text-navy sm:text-4xl lg:text-5xl">
              Planes simples. Sin sorpresas.
            </h2>
            <p className="mt-5 text-base leading-7 text-muted">
              Empieza gratis y escala cuando tu equipo lo necesite. Los precios de lanzamiento se
              confirman contigo según usuarios y organizaciones.
            </p>
          </div>

          <div className="mt-12 grid gap-5 lg:grid-cols-3">
            {plans.map((plan) => (
              <article
                key={plan.name}
                className={
                  plan.featured
                    ? "relative rounded-3xl bg-ink p-7 text-white shadow-glow lg:-mt-4 lg:mb-4"
                    : "rounded-3xl border border-line bg-white p-7 shadow-soft"
                }
              >
                {plan.featured ? (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-blue px-3 py-1 text-[10px] font-bold tracking-[0.16em] text-white uppercase">
                    Recomendado
                  </span>
                ) : null}

                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-lg font-bold">{plan.name}</h3>
                  <Sparkles
                    className={plan.featured ? "h-4 w-4 text-teal" : "h-4 w-4 text-blue"}
                    aria-hidden
                  />
                </div>
                <p
                  className={
                    plan.featured ? "mt-3 text-sm text-white/55" : "mt-3 text-sm text-muted"
                  }
                >
                  {plan.description}
                </p>

                <div className="mt-6">
                  <p className="text-3xl font-black tracking-tight">{plan.price}</p>
                  <p
                    className={
                      plan.featured ? "mt-1 text-xs text-white/40" : "mt-1 text-xs text-muted"
                    }
                  >
                    {plan.note}
                  </p>
                </div>

                <ul className="mt-6 space-y-3">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-sm">
                      <span
                        className={
                          plan.featured
                            ? "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-teal/20 text-teal"
                            : "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-mint-soft text-mint"
                        }
                      >
                        <Check className="h-2.5 w-2.5" aria-hidden />
                      </span>
                      <span className={plan.featured ? "text-white/70" : "text-navy"}>
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>

                <Button
                  asChild
                  size="lg"
                  variant={plan.featured ? "primary" : "secondary"}
                  className="mt-8 w-full"
                >
                  <a href={salesHref}>{plan.cta}</a>
                </Button>
              </article>
            ))}
          </div>

          <p className="mt-8 text-center text-xs text-muted">
            ¿Necesitas algo distinto? Escríbenos y armamos una propuesta.
          </p>
        </div>
      </section>

      <section id="faq" className="mx-auto max-w-4xl px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
        <div className="text-center">
          <p className="text-xs font-bold tracking-[0.24em] text-blue uppercase">FAQ</p>
          <h2 className="mt-4 text-3xl font-black tracking-tight text-navy sm:text-4xl">
            Lo que suelen preguntarnos.
          </h2>
        </div>

        <div className="mt-10 divide-y divide-line overflow-hidden rounded-3xl border border-line bg-white shadow-soft">
          {faqs.map((faq) => (
            <details key={faq.question} className="group p-6">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-navy marker:content-none">
                {faq.question}
                <ChevronDown
                  className="h-4 w-4 shrink-0 text-muted transition-transform group-open:rotate-180"
                  aria-hidden
                />
              </summary>
              <p className="mt-3 text-sm leading-6 text-muted">{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2rem] bg-ink px-6 py-16 text-center text-white shadow-card sm:px-12">
          <div
            aria-hidden
            className="absolute -top-32 left-1/2 h-72 w-[560px] -translate-x-1/2 rounded-full bg-blue/25 blur-[90px]"
          />
          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[10px] font-semibold tracking-[0.18em] text-white/60 uppercase">
              <Target className="h-3 w-3 text-teal" aria-hidden />
              Tu próximo cierre empieza aquí
            </span>
            <h2 className="mx-auto mt-5 max-w-2xl text-3xl font-black tracking-tight sm:text-4xl">
              Tu equipo no necesita más herramientas. Necesita una sola vista.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-white/55">
              Cuéntanos cómo vende tu equipo hoy y te mostramos NEXORA Flow con tu operación.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Button asChild size="lg" className="bg-white text-ink hover:bg-white/90">
                <a href={salesHref}>
                  Solicitar demo
                  <ArrowRight aria-hidden />
                </a>
              </Button>
              <Button
                asChild
                size="lg"
                variant="secondary"
                className="border-white/15 bg-white/5 text-white hover:bg-white/10"
              >
                <Link href="#producto">Explorar producto</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-line bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
            <div>
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#080b20] shadow-lg shadow-blue/20">
                  <LogoMark className="h-8 w-8" />
                </span>
                <span className="text-sm font-bold tracking-[0.16em] text-navy uppercase">
                  NEXORA <span className="text-blue">Flow</span>
                </span>
              </div>
              <p className="mt-4 max-w-sm text-sm leading-6 text-muted">
                El CRM multi-tenant para equipos que venden con orden. Una plataforma de NEXORA
                Technologies.
              </p>
            </div>

            <div>
              <p className="text-xs font-bold tracking-[0.18em] text-navy uppercase">Producto</p>
              <nav className="mt-4 flex flex-col gap-3 text-sm text-muted" aria-label="Producto">
                <Link href="#producto" className="transition-colors hover:text-navy">
                  Funciones
                </Link>
                <Link href="#seguridad" className="transition-colors hover:text-navy">
                  Seguridad
                </Link>
                <Link href="#planes" className="transition-colors hover:text-navy">
                  Planes
                </Link>
                <Link href="#faq" className="transition-colors hover:text-navy">
                  FAQ
                </Link>
              </nav>
            </div>

            <div>
              <p className="text-xs font-bold tracking-[0.18em] text-navy uppercase">Contacto</p>
              <div className="mt-4 flex flex-col gap-3 text-sm text-muted">
                <a href={salesHref} className="transition-colors hover:text-navy">
                  Solicitar una demo
                </a>
                <span>NEXORA Technologies</span>
                <span>Producto en acceso anticipado</span>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-3 border-t border-line pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} NEXORA Technologies. Todos los derechos reservados.</p>
            <p>Diseñado para equipos comerciales que quieren claridad.</p>
          </div>
        </div>
      </footer>
    </main>
  );
}
