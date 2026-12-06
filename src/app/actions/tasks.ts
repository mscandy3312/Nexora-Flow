"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { recordAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { requireTenant } from "@/lib/session";
import type { ActionResult } from "@/lib/action-result";
import { taskInputSchema, taskUpdateSchema } from "@/lib/validations";

function revalidateTaskPaths(leadId?: string | null) {
  revalidatePath("/tasks");
  revalidatePath("/dashboard");
  revalidatePath("/reports");

  if (leadId) {
    revalidatePath(`/leads/${leadId}`);
  }
}

function safeReturnTo(formData: FormData, fallback = "/tasks"): string {
  const value = String(formData.get("returnTo") ?? "");
  return value.startsWith("/") && !value.startsWith("//") ? value : fallback;
}

async function relationBelongsToOrganization(
  organizationId: string,
  leadId: string | null,
  assigneeId: string | null,
): Promise<boolean> {
  if (leadId) {
    const lead = await prisma.lead.findFirst({
      where: { id: leadId, organizationId },
      select: { id: true },
    });

    if (!lead) {
      return false;
    }
  }

  if (assigneeId) {
    const membership = await prisma.membership.findFirst({
      where: { organizationId, userId: assigneeId, isActive: true },
      select: { id: true },
    });

    if (!membership) {
      return false;
    }
  }

  return true;
}

export async function createTask(
  _previous: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  const context = await requireTenant();

  if (!can(context.membership.role, "tasks:create")) {
    return { error: "No tienes permiso para crear tareas." };
  }

  const parsed = taskInputSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    status: formData.get("status") || "TODO",
    priority: formData.get("priority") || "MEDIUM",
    dueDate: formData.get("dueDate"),
    leadId: formData.get("leadId"),
    assigneeId: formData.get("assigneeId"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa los datos de la tarea." };
  }

  if (
    !(await relationBelongsToOrganization(
      context.organization.id,
      parsed.data.leadId,
      parsed.data.assigneeId,
    ))
  ) {
    return { error: "El prospecto o responsable no pertenece a esta organización." };
  }

  const reminderAt = parsed.data.dueDate
    ? new Date(parsed.data.dueDate.getTime() - 24 * 60 * 60 * 1000)
    : null;

  try {
    await prisma.$transaction(async (tx) => {
      const task = await tx.task.create({
        data: {
          organizationId: context.organization.id,
          title: parsed.data.title,
          description: parsed.data.description,
          status: parsed.data.status,
          priority: parsed.data.priority,
          dueDate: parsed.data.dueDate,
          reminderAt,
          leadId: parsed.data.leadId,
          assigneeId: parsed.data.assigneeId,
          createdById: context.user.id,
          completedAt: parsed.data.status === "DONE" ? new Date() : null,
        },
      });

      if (task.assigneeId && task.assigneeId !== context.user.id) {
        await tx.notification.create({
          data: {
            organizationId: context.organization.id,
            userId: task.assigneeId,
            type: "TASK_ASSIGNED",
            title: "Nueva tarea asignada",
            body: task.title,
            href: "/tasks",
          },
        });
      }
    });

    await recordAudit({
      organizationId: context.organization.id,
      actorId: context.user.id,
      actorName: context.user.name,
      action: "TASK_CREATED",
      module: "tasks",
      entityType: "TASK",
      metadata: { title: parsed.data.title, priority: parsed.data.priority },
    });
  } catch {
    return { error: "No pudimos crear la tarea. Intenta de nuevo." };
  }

  revalidateTaskPaths(parsed.data.leadId);
  redirect(safeReturnTo(formData));
}

export async function updateTask(
  _previous: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  const context = await requireTenant();

  if (!can(context.membership.role, "tasks:update")) {
    return { error: "No tienes permiso para editar tareas." };
  }

  const parsed = taskUpdateSchema.safeParse({
    id: formData.get("id"),
    title: formData.get("title"),
    description: formData.get("description"),
    status: formData.get("status") || "TODO",
    priority: formData.get("priority") || "MEDIUM",
    dueDate: formData.get("dueDate"),
    leadId: formData.get("leadId"),
    assigneeId: formData.get("assigneeId"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa los datos de la tarea." };
  }

  if (
    !(await relationBelongsToOrganization(
      context.organization.id,
      parsed.data.leadId,
      parsed.data.assigneeId,
    ))
  ) {
    return { error: "El prospecto o responsable no pertenece a esta organización." };
  }

  const task = await prisma.task.findFirst({
    where: { id: parsed.data.id, organizationId: context.organization.id },
  });

  if (!task) {
    return { error: "La tarea no existe en esta organización." };
  }

  const reminderAt = parsed.data.dueDate
    ? new Date(parsed.data.dueDate.getTime() - 24 * 60 * 60 * 1000)
    : null;
  const completedAt =
    parsed.data.status === "DONE" ? task.completedAt ?? new Date() : null;

  try {
    await prisma.$transaction(async (tx) => {
      const updated = await tx.task.update({
        where: { id: task.id },
        data: {
          title: parsed.data.title,
          description: parsed.data.description,
          status: parsed.data.status,
          priority: parsed.data.priority,
          dueDate: parsed.data.dueDate,
          reminderAt,
          leadId: parsed.data.leadId,
          assigneeId: parsed.data.assigneeId,
          completedAt,
        },
      });

      if (task.assigneeId !== updated.assigneeId && updated.assigneeId && updated.assigneeId !== context.user.id) {
        await tx.notification.create({
          data: {
            organizationId: context.organization.id,
            userId: updated.assigneeId,
            type: "TASK_ASSIGNED",
            title: "Tarea asignada",
            body: updated.title,
            href: "/tasks",
          },
        });
      }
    });

    await recordAudit({
      organizationId: context.organization.id,
      actorId: context.user.id,
      actorName: context.user.name,
      action: "TASK_UPDATED",
      module: "tasks",
      entityType: "TASK",
      entityId: task.id,
      metadata: { title: parsed.data.title, status: parsed.data.status },
    });
  } catch {
    return { error: "No pudimos actualizar la tarea. Intenta de nuevo." };
  }

  revalidateTaskPaths(parsed.data.leadId);
  redirect(safeReturnTo(formData));
}

export async function toggleTask(formData: FormData): Promise<void> {
  const context = await requireTenant();

  if (!can(context.membership.role, "tasks:update")) {
    return;
  }

  const task = await prisma.task.findFirst({
    where: { id: String(formData.get("id") ?? ""), organizationId: context.organization.id },
  });

  if (!task) {
    return;
  }

  const nextStatus = task.status === "DONE" ? "TODO" : "DONE";
  const completedAt = nextStatus === "DONE" ? new Date() : null;

  await prisma.$transaction(async (tx) => {
    await tx.task.update({
      where: { id: task.id },
      data: { status: nextStatus, completedAt },
    });

    if (nextStatus === "DONE" && task.leadId) {
      await tx.activity.create({
        data: {
          organizationId: context.organization.id,
          type: "TASK_COMPLETED",
          subject: "Tarea completada",
          content: task.title,
          leadId: task.leadId,
          userId: context.user.id,
          actorName: context.user.name,
        },
      });
    }
  });

  await recordAudit({
    organizationId: context.organization.id,
    actorId: context.user.id,
    actorName: context.user.name,
    action: nextStatus === "DONE" ? "TASK_COMPLETED" : "TASK_REOPENED",
    module: "tasks",
    entityType: "TASK",
    entityId: task.id,
    metadata: { title: task.title },
  });

  revalidateTaskPaths(task.leadId);
}

export async function deleteTask(formData: FormData): Promise<void> {
  const context = await requireTenant();

  if (!can(context.membership.role, "tasks:delete")) {
    return;
  }

  const task = await prisma.task.findFirst({
    where: { id: String(formData.get("id") ?? ""), organizationId: context.organization.id },
  });

  if (!task) {
    return;
  }

  await prisma.task.delete({ where: { id: task.id } });

  await recordAudit({
    organizationId: context.organization.id,
    actorId: context.user.id,
    actorName: context.user.name,
    action: "TASK_DELETED",
    module: "tasks",
    entityType: "TASK",
    entityId: task.id,
    metadata: { title: task.title },
  });

  revalidateTaskPaths(task.leadId);
  redirect(safeReturnTo(formData));
}
