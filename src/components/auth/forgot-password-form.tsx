"use client";

import { ArrowLeft, Loader2, Mail } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);

    const { error: resetError } = await authClient.requestPasswordReset({
      email: email.trim().toLowerCase(),
      redirectTo: `${window.location.origin}/reset-password`,
    });

    if (resetError) {
      setError(resetError.message ?? "No pudimos procesar la solicitud.");
      setPending(false);
      return;
    }

    setSent(true);
    setPending(false);
  }

  return (
    <>
      <Link
        href="/login"
        className="mb-8 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" /> Volver a iniciar sesión
      </Link>

      <h1 className="text-3xl font-semibold tracking-tight text-slate-950 dark:text-white">
        Recupera tu acceso
      </h1>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
        Te enviaremos un enlace seguro para crear una nueva contraseña.
      </p>

      {sent ? (
        <div className="mt-8 rounded-2xl border border-teal-200 bg-teal-50 p-5 dark:border-teal-900/60 dark:bg-teal-950/30">
          <p className="font-semibold text-teal-800 dark:text-teal-300">Revisa tu correo</p>
          <p className="mt-1.5 text-sm leading-relaxed text-teal-700/80 dark:text-teal-300/80">
            Si existe una cuenta con ese correo, recibirás un enlace en los próximos minutos. En
            desarrollo, el enlace aparece en la consola del servidor.
          </p>
        </div>
      ) : (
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

          {error ? (
            <p
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
            >
              {error}
            </p>
          ) : null}

          <Button type="submit" size="lg" className="w-full" disabled={pending}>
            {pending ? <Loader2 className="animate-spin" /> : <Mail />}
            {pending ? "Enviando…" : "Enviar enlace de recuperación"}
          </Button>
        </form>
      )}
    </>
  );
}
