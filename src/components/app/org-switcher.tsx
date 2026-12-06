"use client";

import { Building2, Check, ChevronsUpDown } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { switchOrganization } from "@/app/actions/organizations";
import { cn } from "@/lib/utils";

type OrganizationOption = {
  id: string;
  name: string;
  role: string;
};

export function OrgSwitcher({
  currentOrganizationId,
  organizations,
}: {
  currentOrganizationId: string;
  organizations: OrganizationOption[];
}) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const current = organizations.find((org) => org.id === currentOrganizationId);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-left shadow-sm transition hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
        aria-expanded={open}
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-soft text-brand dark:bg-blue-950">
          <Building2 className="h-4 w-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-xs font-semibold text-slate-950 dark:text-slate-50">
            {current?.name ?? "Organización"}
          </span>
          <span className="block truncate text-[11px] text-slate-500 dark:text-slate-400">
            {current?.role ?? ""}
          </span>
        </span>
        <ChevronsUpDown className="h-4 w-4 shrink-0 text-slate-400" />
      </button>

      {open ? (
        <div className="absolute z-30 mt-2 w-full overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-800 dark:bg-slate-900">
          {organizations.map((org) => (
            <button
              key={org.id}
              type="button"
              disabled={pending}
              onClick={() => {
                setOpen(false);
                startTransition(async () => {
                  await switchOrganization(org.id);
                  router.refresh();
                });
              }}
              className={cn(
                "flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition hover:bg-slate-100 dark:hover:bg-slate-800",
                org.id === currentOrganizationId
                  ? "font-semibold text-slate-950 dark:text-white"
                  : "text-slate-600 dark:text-slate-300",
              )}
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-slate-100 text-[11px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {org.name.slice(0, 1).toUpperCase()}
              </span>
              <span className="min-w-0 flex-1 truncate">{org.name}</span>
              {org.id === currentOrganizationId ? (
                <Check className="h-4 w-4 text-teal" />
              ) : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
