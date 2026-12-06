"use server";

import { revalidatePath } from "next/cache";

import { recordAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { requireTenant } from "@/lib/session";
import type { ActionResult } from "@/lib/action-result";
import { activityInputSchema, noteInputSchema } from "@/lib/validations";

function revalidateLead(leadId: string) {
  revalidatePath(`/leads/${leadId}`);
  revalidatePath("/dashboard");
  revalidatePath("/reports");
}

export async function addActivity(
  _previous: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  const context = await requireTenant();

  if (!can(context.membership.role, "leads:update")) {
    return { error: "No tienes permiso para registrar actividad." };
  }

  const parsed = activityInputSchema.safeParse({
    type: formData.get("type") || "NOTE",
    subject: formData.get("subject"),
    content: formData.get("content"),
    leadId: formData.get("leadId"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa la actividad." };
  }

  const lead = await prisma.lead.findFirst({
    where: { id: parsed.data.leadId, organizationId: context.organization.id },
    select: { id: true, lastContactedAt: true },
  });

  if (!lead) {
    return { error: "El prospecto no existe en esta organización." };
  }

  try {
    await prisma.$transaction([
      prisma.activity.create({
        data: {
          organizationId: context.organization.id,
          type: parsed.data.type,
          subject: parsed.data.subject,
          content: parsed.data.content,
          leadId: lead.id,
          userId: context.user.id,
          actorName: context.user.name,
        },
      }),
      prisma.lead.update({
        where: { id: lead.id },
        data:
          parsed.data.type === "CALL" || parsed.data.type === "EMAIL" || parsed.data.type === "MEETING"
            ? { lastContactedAt: new Date() }
            : {},
      }),
    ]);

    await recordAudit({
      organizationId: context.organization.id,
      actorId: context.user.id,
      actorName: context.user.name,
      action: "ACTIVITY_CREATED",
      module: "leads",
      entityType: "LEAD",
      entityId: lead.id,
      metadata: { type: parsed.data.type, subject: parsed.data.subject },
    });
  } catch {
    return { error: "No pudimos registrar la actividad. Intenta de nuevo." };
  }

  revalidateLead(lead.id);
  return { success: "Actividad registrada." };
}

export async function addNote(
  _previous: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  const context = await requireTenant();

  if (!can(context.membership.role, "leads:update")) {
    return { error: "No tienes permiso para agregar notas." };
  }

  const parsed = noteInputSchema.safeParse({
    content: formData.get("content"),
    leadId: formData.get("leadId"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa la nota." };
  }

  const lead = await prisma.lead.findFirst({
    where: { id: parsed.data.leadId, organizationId: context.organization.id },
    select: { id: true },
  });

  if (!lead) {
    return { error: "El prospecto no existe en esta organización." };
  }

  try {
    await prisma.note.create({
      data: {
        organizationId: context.organization.id,
        leadId: lead.id,
        authorId: context.user.id,
        content: parsed.data.content,
      },
    });

    await recordAudit({
      organizationId: context.organization.id,
      actorId: context.user.id,
      actorName: context.user.name,
      action: "NOTE_CREATED",
      module: "leads",
      entityType: "LEAD",
      entityId: lead.id,
    });
  } catch {
    return { error: "No pudimos guardar la nota. Intenta de nuevo." };
  }

  revalidateLead(lead.id);
  return { success: "Nota guardada." };
}

export async function deleteNote(formData: FormData): Promise<void> {
  const context = await requireTenant();

  if (!can(context.membership.role, "leads:update")) {
    return;
  }

  const note = await prisma.note.findFirst({
    where: {
      id: String(formData.get("id") ?? ""),
      organizationId: context.organization.id,
    },
  });

  if (!note) {
    return;
  }

  const canDelete =
    note.authorId === context.user.id ||
    context.membership.role === "OWNER" ||
    context.membership.role === "ADMIN" ||
    context.membership.role === "MANAGER";

  if (!canDelete) {
    return;
  }

  await prisma.note.delete({ where: { id: note.id } });

  await recordAudit({
    organizationId: context.organization.id,
    actorId: context.user.id,
    actorName: context.user.name,
    action: "NOTE_DELETED",
    module: "leads",
    entityType: "LEAD",
    entityId: note.leadId,
  });

  revalidateLead(note.leadId);
}
