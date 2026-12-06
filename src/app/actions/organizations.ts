"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { recordAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { createDefaultPipeline } from "@/lib/pipeline";
import type { ActionResult } from "@/lib/action-result";
import { can } from "@/lib/permissions";
import { getAuthSession, requireTenant } from "@/lib/session";
import { organizationSettingsSchema, organizationSetupSchema, slugify } from "@/lib/validations";

async function uniqueSlug(base: string): Promise<string> {
  const root = slugify(base) || "workspace";
  let candidate = root;
  let suffix = 2;

  while (await prisma.organization.findUnique({ where: { slug: candidate }, select: { id: true } })) {
    candidate = `${root}-${suffix}`;
    suffix += 1;
  }

  return candidate;
}

export async function createOrganization(
  _previous: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  const current = await getAuthSession();

  if (!current) {
    redirect("/login");
  }

  const existing = await prisma.membership.count({
    where: { userId: current.user.id, isActive: true },
  });

  if (existing > 0) {
    redirect("/dashboard");
  }

  const parsed = organizationSetupSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    timezone: formData.get("timezone"),
    locale: formData.get("locale"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa los datos de la organización." };
  }

  const slug = await uniqueSlug(parsed.data.slug || parsed.data.name);

  try {
    const organization = await prisma.$transaction(async (tx) => {
      const created = await tx.organization.create({
        data: {
          name: parsed.data.name,
          slug,
          locale: parsed.data.locale,
          timezone: parsed.data.timezone,
        },
      });

      await tx.organizationSettings.create({
        data: {
          organizationId: created.id,
          locale: parsed.data.locale,
          timezone: parsed.data.timezone,
        },
      });

      await tx.subscription.create({
        data: {
          organizationId: created.id,
          plan: "FREE",
          status: "ACTIVE",
          seats: 1,
        },
      });

      await tx.membership.create({
        data: {
          organizationId: created.id,
          userId: current.user.id,
          role: "OWNER",
        },
      });

      await createDefaultPipeline(tx, created.id);

      await tx.notification.create({
        data: {
          organizationId: created.id,
          userId: current.user.id,
          type: "SYSTEM",
          title: "Tu espacio está listo",
          body: "Invita a tu equipo y registra tu primer prospecto.",
          href: "/team",
        },
      });

      return created;
    });

    await prisma.session.update({
      where: { id: current.session.id },
      data: { activeOrganizationId: organization.id },
    });

    await recordAudit({
      organizationId: organization.id,
      actorId: current.user.id,
      actorName: current.user.name,
      action: "ORGANIZATION_CREATED",
      module: "organization",
      entityType: "ORGANIZATION",
      entityId: organization.id,
      metadata: { name: organization.name, slug: organization.slug },
    });
  } catch {
    return { error: "No pudimos crear la organización. Intenta de nuevo." };
  }

  revalidatePath("/", "layout");
  redirect("/dashboard?welcome=1");
}

export async function switchOrganization(organizationId: string): Promise<void> {
  const current = await getAuthSession();

  if (!current) {
    redirect("/login");
  }

  const membership = await prisma.membership.findFirst({
    where: {
      userId: current.user.id,
      organizationId,
      isActive: true,
    },
    select: { id: true },
  });

  if (!membership) {
    return;
  }

  await prisma.session.update({
    where: { id: current.session.id },
    data: { activeOrganizationId: organizationId },
  });

  revalidatePath("/", "layout");
}

export async function updateOrganizationSettings(
  _previous: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  const context = await requireTenant();

  if (!can(context.membership.role, "settings:update")) {
    return { error: "No tienes permiso para cambiar la configuración." };
  }

  const parsed = organizationSettingsSchema.safeParse({
    name: formData.get("name"),
    timezone: formData.get("timezone"),
    locale: formData.get("locale"),
    currency: formData.get("currency"),
    dateFormat: formData.get("dateFormat"),
    notificationEmail: formData.get("notificationEmail"),
    notificationInApp: formData.get("notificationInApp"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa la configuración." };
  }

  await prisma.$transaction([
    prisma.organization.update({
      where: { id: context.organization.id },
      data: {
        name: parsed.data.name,
        locale: parsed.data.locale,
        timezone: parsed.data.timezone,
      },
    }),
    prisma.organizationSettings.upsert({
      where: { organizationId: context.organization.id },
      create: {
        organizationId: context.organization.id,
        currency: parsed.data.currency.toUpperCase(),
        timezone: parsed.data.timezone,
        locale: parsed.data.locale,
        dateFormat: parsed.data.dateFormat,
        notificationEmail: parsed.data.notificationEmail,
        notificationInApp: parsed.data.notificationInApp,
      },
      update: {
        currency: parsed.data.currency.toUpperCase(),
        timezone: parsed.data.timezone,
        locale: parsed.data.locale,
        dateFormat: parsed.data.dateFormat,
        notificationEmail: parsed.data.notificationEmail,
        notificationInApp: parsed.data.notificationInApp,
      },
    }),
  ]);

  await recordAudit({
    organizationId: context.organization.id,
    actorId: context.user.id,
    actorName: context.user.name,
    action: "ORGANIZATION_SETTINGS_UPDATED",
    module: "settings",
    entityType: "ORGANIZATION",
    entityId: context.organization.id,
    metadata: { name: parsed.data.name },
  });

  revalidatePath("/", "layout");
  return { success: "Configuración guardada." };
}
