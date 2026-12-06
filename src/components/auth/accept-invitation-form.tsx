"use client";

import { useActionState } from "react";

import { acceptInvitation } from "@/app/actions/team";
import { SubmitButton } from "@/components/ui/submit-button";

export function AcceptInvitationForm({ token }: { token: string }) {
  const [state, formAction] = useActionState(acceptInvitation, {});

  return (
    <form action={formAction} className="mt-6 space-y-4">
      <input type="hidden" name="token" value={token} />
      {state.error ? (
        <p
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
        >
          {state.error}
        </p>
      ) : null}
      <SubmitButton size="lg" className="w-full" pendingText="Aceptando…">
        Aceptar invitación
      </SubmitButton>
    </form>
  );
}
