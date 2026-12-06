import { ArrowLeft, CheckCircle2, ShieldCheck, Sparkles } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { getAuthSession, getTenantContext } from "@/lib/session";
import { LogoMark } from "@/components/brand/logo-mark";

export default async function AuthLayout({ children }: { children: ReactNode }) {
  const current = await getAuthSession();

  if (current) {
    const context = await getTenantContext();
    redirect(context ? "/dashboard" : "/onboarding");
  }

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-[1.05fr_0.95fr] dark:bg-slate-950">
      <aside className="relative hidden overflow-hidden bg-ink p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div aria-hidden className="bg-grid absolute inset-0 opacity-40" />
        <div
          aria-hidden
          className="absolute -top-28 -left-28 h-96 w-96 rounded-full bg-blue/25 blur-[120px]"
        />
        <div
          aria-hidden
          className="absolute -right-24 -bottom-24 h-96 w-96 rounded-full bg-teal/20 blur-[120px]"
        />

        <div className="relative">
          <Link href="/" className="inline-flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#080b20] shadow-lg shadow-blue/30">
              <LogoMark className="h-9 w-9" />
            </span>
            <span className="text-sm font-bold tracking-[0.16em] uppercase">
              NEXORA <span className="text-blue">Flow</span>
            </span>
          </Link>

          <h1 className="mt-16 max-w-md text-4xl leading-tight font-semibold tracking-tight xl:text-5xl">
            Todo tu proceso comercial, en un solo lugar.
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-white/60">
            Prospectos, pipeline, tareas y reportes con aislamiento por organización. Diseñado para
            equipos que venden conocimiento.
          </p>

          <ul className="mt-10 space-y-4 text-sm text-white/75">
            {[
              "Multi-tenant real, no un filtro de interfaz.",
              "Roles con permisos validados en servidor.",
              "Auditoría de acciones críticas.",
              "Importación y exportación CSV.",
            ].map((item) => (
              <li key={item} className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.14em] text-teal uppercase">
            <ShieldCheck className="h-4 w-4" />
            Seguridad por diseño
          </div>
          <p className="mt-2 text-sm leading-relaxed text-white/60">
            Cada consulta se resuelve contra tu organización activa. Los recursos de otro tenant no
            son visibles ni manipulables.
          </p>
        </div>
      </aside>

      <main className="flex min-h-screen flex-col">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 lg:hidden dark:border-slate-800">
          <Link href="/" className="inline-flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#080b20]">
              <LogoMark className="h-7 w-7" />
            </span>
            <span className="text-xs font-bold tracking-[0.14em] uppercase">NEXORA Flow</span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Volver
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8">
          <div className="w-full max-w-md">
            <div className="mb-8 hidden items-center gap-2 text-xs font-semibold tracking-[0.14em] text-brand uppercase lg:flex">
              <Sparkles className="h-4 w-4" />
              Acceso seguro
            </div>
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
