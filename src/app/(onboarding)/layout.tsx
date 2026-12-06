import { ArrowLeft, Building2, CheckCircle2, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { getAuthSession } from "@/lib/session";
import { LogoMark } from "@/components/brand/logo-mark";

export default async function OnboardingLayout({ children }: { children: ReactNode }) {
  const current = await getAuthSession();

  if (!current) {
    redirect("/login?next=/onboarding");
  }

  return (
    <div className="min-h-screen bg-surface dark:bg-slate-950">
      <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#080b20]">
              <LogoMark className="h-8 w-8" />
            </span>
            <span className="text-sm font-bold tracking-[0.14em] uppercase">
              NEXORA <span className="text-brand">Flow</span>
            </span>
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Cambiar de cuenta
          </Link>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:py-16">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="inline-flex items-center gap-2 rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand-strong dark:bg-blue-950 dark:text-blue-300">
            <Building2 className="h-3.5 w-3.5" />
            Paso 1 de 1
          </div>
          <h1 className="mt-5 text-4xl leading-tight font-semibold tracking-tight text-slate-950 dark:text-white">
            Configura el espacio de tu equipo.
          </h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-slate-500 dark:text-slate-400">
            Cada organización tiene sus propios prospectos, pipeline, tareas y auditoría. Nadie de
            fuera puede ver tus datos.
          </p>

          <ul className="mt-8 space-y-3.5 text-sm text-slate-600 dark:text-slate-300">
            {[
              "Serás el propietario de la organización.",
              "Creamos un pipeline de ventas listo para usar.",
              "Podrás invitar a tu equipo después.",
              "Configura moneda, zona horaria e idioma.",
            ].map((item) => (
              <li key={item} className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal" />
                {item}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
            <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              El acceso se valida en servidor en cada consulta. Los recursos de otra organización
              responden como inexistentes.
            </p>
          </div>
        </aside>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
          {children}
        </section>
      </main>
    </div>
  );
}
