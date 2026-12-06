"use client";

import { Eye, EyeOff, Loader2, LogIn } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";

const demoAccounts = [
  { label: "Owner", email: "owner@nexora.dev" },
  { label: "Admin", email: "admin@nexora.dev" },
  { label: "Ventas", email: "sales@nexora.dev" },
  { label: "Solo lectura", email: "viewer@nexora.dev" },
] as const;

export function LoginForm({ next }: { next: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("owner@nexora.dev");
  const [password, setPassword] = useState("NexoraDemo123!");
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);

    const { error: signInError } = await authClient.signIn.email({
      email: email.trim().toLowerCase(),
      password,
    });

    if (signInError) {
      setError(signInError.message ?? "Correo o contraseña incorrectos.");
      setPending(false);
      return;
    }

    router.push(next);
    router.refresh();
  }

  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight text-slate-950 dark:text-white">
        Bienvenido de nuevo
      </h1>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
        Entra para continuar con tu pipeline y tus prospectos.
      </p>

      <form onSubmit={onSubmit} className="mt-8 space-y-5">
        <div className="space-y-2">
          <Label htmlFor="email">Correo electrónico</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="tu@empresa.com"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="password">Contraseña</Label>
            <Link
              href="/forgot-password"
              className="text-xs font-semibold text-brand hover:text-brand-strong"
            >
              ¿La olvidaste?
            </Link>
          </div>
          <div className="relative">
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Tu contraseña"
              className="pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {error ? (
          <p
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
          >
            {error}
          </p>
        ) : null}

        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending ? <Loader2 className="animate-spin" /> : <LogIn />}
          {pending ? "Entrando…" : "Entrar a NEXORA Flow"}
        </Button>
      </form>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
        <p className="text-[10px] font-bold tracking-[0.16em] text-slate-400 uppercase">
          Acceso demo · contraseña NexoraDemo123!
        </p>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {demoAccounts.map((account) => (
            <button
              key={account.email}
              type="button"
              onClick={() => {
                setEmail(account.email);
                setPassword("NexoraDemo123!");
                setError(null);
              }}
              className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition hover:border-blue/40 hover:text-brand dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            >
              {account.label}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-8 text-center text-sm text-slate-500 dark:text-slate-400">
        ¿Aún no tienes cuenta?{" "}
        <Link href="/register" className="font-semibold text-brand hover:text-brand-strong">
          Crear una organización
        </Link>
      </p>
    </>
  );
}
