"use client";

import { ArrowLeft, CheckCircle2, Loader2, LockKeyhole } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";

export function ResetPasswordForm({ token }: { token: string }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (password !== confirm) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setPending(true);
    setError(null);

    const { error: resetError } = await authClient.resetPassword({
      newPassword: password,
      token,
    });

    if (resetError) {
      setError(resetError.message ?? "El enlace no es válido o expiró.");
      setPending(false);
      return;
    }

    setDone(true);
    setPending(false);
  }

  if (!token) {
    return (
      <>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-950 dark:text-white">
          Enlace inválido
        </h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Este enlace no contiene un token válido.
        </p>
        <Button asChild className="mt-6" size="lg">
          <Link href="/forgot-password">Solicitar un nuevo enlace</Link>
        </Button>
      </>
    );
  }

  if (done) {
    return (
      <div className="rounded-2xl border border-teal-200 bg-teal-50 p-6 text-center dark:border-teal-900/60 dark:bg-teal-950/30">
        <CheckCircle2 className="mx-auto h-10 w-10 text-teal" />
        <h1 className="mt-4 text-2xl font-semibold text-slate-950 dark:text-white">
          Contraseña actualizada
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          Ya puedes iniciar sesión con tu nueva contraseña.
        </p>
        <Button asChild className="mt-6 w-full" size="lg">
          <Link href="/login">Iniciar sesión</Link>
        </Button>
      </div>
    );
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
        Crea una nueva contraseña
      </h1>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
        Elige una contraseña que no uses en otros servicios.
      </p>

      <form onSubmit={onSubmit} className="mt-8 space-y-5">
        <div className="space-y-2">
          <Label htmlFor="password">Nueva contraseña</Label>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="confirm">Confirmar contraseña</Label>
          <Input
            id="confirm"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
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
          {pending ? <Loader2 className="animate-spin" /> : <LockKeyhole />}
          {pending ? "Guardando…" : "Guardar nueva contraseña"}
        </Button>
      </form>
    </>
  );
}
