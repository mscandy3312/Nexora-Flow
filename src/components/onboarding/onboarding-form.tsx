"use client";

import { useActionState, useState } from "react";

import { createOrganization } from "@/app/actions/organizations";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { SubmitButton } from "@/components/ui/submit-button";
import { slugify } from "@/lib/validations";

const timezones = [
  "America/Mexico_City",
  "America/Bogota",
  "America/Lima",
  "America/Santiago",
  "America/Argentina/Buenos_Aires",
  "America/Madrid",
  "America/New_York",
  "UTC",
] as const;

export function OnboardingForm() {
  const [state, formAction] = useActionState(createOrganization, {});
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);

  return (
    <div>
      <h2 className="text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">
        Datos de la organización
      </h2>
      <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
        Puedes cambiar estos datos después desde configuración.
      </p>

      <form action={formAction} className="mt-7 space-y-5">
        <div className="space-y-2">
          <Label htmlFor="name">Nombre de la organización</Label>
          <Input
            id="name"
            name="name"
            required
            minLength={2}
            maxLength={100}
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              if (!slugTouched) {
                setSlug(slugify(event.target.value));
              }
            }}
            placeholder="Academia Aurora"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="slug">Identificador público</Label>
          <div className="flex items-center rounded-xl border border-slate-200 bg-white shadow-sm focus-within:border-blue focus-within:ring-2 focus-within:ring-blue/20 dark:border-slate-700 dark:bg-slate-900">
            <span className="pl-3 text-sm text-slate-400">nexora.app/</span>
            <input
              id="slug"
              name="slug"
              value={slug}
              onChange={(event) => {
                setSlugTouched(true);
                setSlug(slugify(event.target.value));
              }}
              placeholder="academia-aurora"
              className="h-10 min-w-0 flex-1 bg-transparent px-1 pr-3 text-sm text-slate-950 outline-none dark:text-slate-100"
            />
          </div>
          <p className="text-xs text-slate-400">
            Solo minúsculas, números y guiones. Se ajustará automáticamente si ya existe.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="timezone">Zona horaria</Label>
            <Select id="timezone" name="timezone" defaultValue="America/Mexico_City">
              {timezones.map((timezone) => (
                <option key={timezone} value={timezone}>
                  {timezone.replaceAll("_", " ")}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="locale">Idioma</Label>
            <Select id="locale" name="locale" defaultValue="es">
              <option value="es">Español</option>
              <option value="en">English</option>
            </Select>
          </div>
        </div>

        {state.error ? (
          <p
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
          >
            {state.error}
          </p>
        ) : null}

        <SubmitButton size="lg" className="w-full" pendingText="Creando espacio…">
          Crear organización y entrar
        </SubmitButton>
      </form>
    </div>
  );
}
