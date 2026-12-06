"use server";

import { randomUUID } from "node:crypto";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { recordAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { emailLayout, sendEmail } from "@/lib/email";
import { getEnv } from "@/lib/env";
import { can, canAssignRole, canManageMember } from "@/lib/permissions";
import { getAuthSession, requireTenant } from "@/lib/session";
import type { ActionResult } from "@/lib/action-result";
import { inviteSchema, memberRoleSchema } from "@/lib/validations";

function revalidateTeam() {
  revalidatePath("/team");
  revalidatePath("/settings");
  revalidatePath("/dashboard");
}

export async function inviteMember(
  _previous: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  const context = await requireTenant();

  if (!can(context.membership.role, "invitations:manage")) {
    return { error: "No tienes permiso para invitar miembros." };
  }

  const parsed = inviteSchema.safeParse({
    email: formData.get("email"),
    role: formData.get("role") || "SALES_REP",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa la invitación." };
  }

  const role = parsed.data.role as "ADMIN" | "MANAGER" | "SALES_REP" | "VIEWER";

  if (!canAssignRole(context.membership.role, role)) {
    return { error: "No puedes invitar con ese rol." };
  }

  const existingUser = await prisma.user.findUnique({
    where: { email: parsed.data.email.toLowerCase() },
    select: { id: true },
  });

  if (existingUser) {
    const existingMembership = await prisma.membership.findUnique({
      where: {
        userId_organizationId: {
          userId: existingUser.id,
          organizationId: context.organization.id,
        },
      },
      select: { isActive: true },
    });

    if (existingMembership?.isActive) {
      return { error: "Esa persona ya pertenece a la organización." };
    }
  }

  const pending = await prisma.invitation.findFirst({
    where: {
      organizationId: context.organization.id,
      email: parsed.data.email.toLowerCase(),
      acceptedAt: null,
      revokedAt: null,
      expiresAt: { gt: new Date() },
    },
    select: { id: true },
  });

  if (pending) {
    return { error: "Ya existe una invitación pendiente para ese correo." };
  }

  const token = randomUUID();

  try {
    await prisma.invitation.create({
      data: {
        organizationId: context.organization.id,
        email: parsed.data.email.toLowerCase(),
        role,
        token,
        invitedById: context.user.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    const url = `${getEnv().NEXT_PUBLIC_APP_URL}/invite/${token}`;

    await sendEmail({
      to: parsed.data.email,
      subject: `Te invitaron a ${context.organization.name} en NEXORA Flow`,
      text: `Acepta la invitación aquí: ${url}`,
      html: emailLayout({
        title: `Únete a ${context.organization.name}`,
        intro: `${context.user.name} te invitó a colaborar en NEXORA Flow con el rol ${role}.`,
        actionLabel: "Aceptar invitación",
        actionUrl: url,
      }),
    });

    await recordAudit({
      organizationId: context.organization.id,
      actorId: context.user.id,
      actorName: context.user.name,
      action: "INVITATION_SENT",
      module: "team",
      entityType: "INVITATION",
      metadata: { email: parsed.data.email, role },
    });
  } catch {
    return { error: "No pudimos enviar la invitación. Intenta de nuevo." };
  }

  revalidateTeam();
  return { success: "Invitación enviada." };
}

export async function revokeInvitation(formData: FormData): Promise<void> {
  const context = await requireTenant();

  if (!can(context.membership.role, "invitations:manage")) {
    return;
  }

  const invitation = await prisma.invitation.findFirst({
    where: {
      id: String(formData.get("id") ?? ""),
      organizationId: context.organization.id,
      acceptedAt: null,
      revokedAt: null,
    },
  });

  if (!invitation) {
    return;
  }

  await prisma.invitation.update({
    where: { id: invitation.id },
    data: { revokedAt: new Date() },
  });

  await recordAudit({
    organizationId: context.organization.id,
    actorId: context.user.id,
    actorName: context.user.name,
    action: "INVITATION_REVOKED",
    module: "team",
    entityType: "INVITATION",
    entityId: invitation.id,
    metadata: { email: invitation.email },
  });

  revalidateTeam();
}

export async function updateMemberRole(
  _previous: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  const context = await requireTenant();

  if (!can(context.membership.role, "members:manage")) {
    return { error: "No tienes permiso para cambiar roles." };
  }

  const parsed = memberRoleSchema.safeParse({
    membershipId: formData.get("membershipId"),
    role: formData.get("role"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Rol inválido." };
  }

  const role = parsed.data.role as "ADMIN" | "MANAGER" | "SALES_REP" | "VIEWER";
  const membership = await prisma.membership.findFirst({
    where: { id: parsed.data.membershipId, organizationId: context.organization.id },
    include: { user: { select: { name: true } } },
  });

  if (!membership) {
    return { error: "El miembro no existe en esta organización." };
  }

  if (membership.userId === context.user.id) {
    return { error: "No puedes cambiar tu propio rol." };
  }

  if (!canManageMember(context.membership.role, membership.role)) {
    return { error: "No puedes gestionar a ese miembro." };
  }

  if (!canAssignRole(context.membership.role, role)) {
    return { error: "No puedes asignar ese rol." };
  }

  await prisma.membership.update({ where: { id: membership.id }, data: { role } });

  await recordAudit({
    organizationId: context.organization.id,
    actorId: context.user.id,
    actorName: context.user.name,
    action: "MEMBER_ROLE_UPDATED",
    module: "team",
    entityType: "MEMBERSHIP",
    entityId: membership.id,
    metadata: { member: membership.user.name, before: membership.role, after: role },
  });

  revalidateTeam();
  return { success: "Rol actualizado." };
}

export async function deactivateMember(formData: FormData): Promise<void> {
  const context = await requireTenant();

  if (!can(context.membership.role, "members:manage")) {
    return;
  }

  const membership = await prisma.membership.findFirst({
    where: {
      id: String(formData.get("id") ?? ""),
      organizationId: context.organization.id,
    },
    include: { user: { select: { name: true } } },
  });

  if (!membership || membership.userId === context.user.id) {
    return;
  }

  if (!canManageMember(context.membership.role, membership.role)) {
    return;
  }

  await prisma.membership.update({
    where: { id: membership.id },
    data: { isActive: false, deactivatedAt: new Date() },
  });

  await recordAudit({
    organizationId: context.organization.id,
    actorId: context.user.id,
    actorName: context.user.name,
    action: "MEMBER_DEACTIVATED",
    module: "team",
    entityType: "MEMBERSHIP",
    entityId: membership.id,
    metadata: { member: membership.user.name },
  });

  revalidateTeam();
}

export async function acceptInvitation(
  _previous: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  const token = String(formData.get("token") ?? "");
  const current = await getAuthSession();

  if (!current) {
    return { error: "Inicia sesión para aceptar la invitación." };
  }

  const invitation = await prisma.invitation.findUnique({
    where: { token },
    include: { organization: true },
  });

  if (
    !invitation ||
    invitation.acceptedAt ||
    invitation.revokedAt ||
    invitation.expiresAt < new Date()
  ) {
    return { error: "La invitación no es válida o ya expiró." };
  }

  const user = current.user;

  if (user.email.toLowerCase() !== invitation.email.toLowerCase()) {
    return { error: "Esta invitación fue enviada a otro correo." };
  }

  await prisma.$transaction(async (tx) => {
    const membership = await tx.membership.upsert({
      where: {
        userId_organizationId: {
          userId: user.id,
          organizationId: invitation.organizationId,
        },
      },
      create: {
        userId: user.id,
        organizationId: invitation.organizationId,
        role: invitation.role,
        isActive: true,
      },
      update: {
        role: invitation.role,
        isActive: true,
        deactivatedAt: null,
      },
    });

    await tx.invitation.update({
      where: { id: invitation.id },
      data: { acceptedAt: new Date(), acceptedById: user.id },
    });

    await tx.session.update({
      where: { id: current.session.id },
      data: { activeOrganizationId: invitation.organizationId },
    });

    await tx.notification.create({
      data: {
        organizationId: invitation.organizationId,
        userId: user.id,
        type: "INVITATION",
        title: "Invitación aceptada",
        body: `Ahora formas parte de ${invitation.organization.name}.`,
        href: "/dashboard",
      },
    });

    const seatCount = await tx.membership.count({
      where: { organizationId: invitation.organizationId, isActive: true },
    });

    await tx.subscription.updateMany({
      where: { organizationId: invitation.organizationId },
      data: { seats: seatCount },
    });

    await tx.auditLog.create({
      data: {
        organizationId: invitation.organizationId,
        actorId: user.id,
        actorName: user.name,
        action: "INVITATION_ACCEPTED",
        module: "team",
        entityType: "INVITATION",
        entityId: invitation.id,
        metadata: { role: membership.role },
      },
    });
  });

  revalidatePath("/", "layout");
  redirect("/dashboard?joined=1");
}
