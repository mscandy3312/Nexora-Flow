"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { recordAudit } from "@/lib/audit";
import { parseCsv } from "@/lib/csv";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { syncOpportunityForLead } from "@/lib/opportunities";
import { requireTenant } from "@/lib/session";
import type { ActionResult } from "@/lib/action-result";
import { leadInputSchema, leadUpdateSchema } from "@/lib/validations";

function revalidateLeadPaths(leadId?: string) {
  revalidatePath("/leads");
  revalidatePath("/pipeline");
  revalidatePath("/dashboard");
  revalidatePath("/reports");
  revalidatePath("/tasks");

  if (leadId) {
    revalidatePath(`/leads/${leadId}`);
  }
}

async function ownerBelongsToOrganization(
  organizationId: string,
  ownerId: string | null,
): Promise<boolean> {
  if (!ownerId) {
    return true;
  }

  const membership = await prisma.membership.findFirst({
    where: {
      organizationId,
      userId: ownerId,
      isActive: true,
    },
    select: { id: true },
  });

  return Boolean(membership);
}

export async function createLead(
  _previous: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  const context = await requireTenant();

  if (!can(context.membership.role, "leads:create")) {
    return { error: "No tienes permiso para crear prospectos." };
  }

  const parsed = leadInputSchema.safeParse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    company: formData.get("company"),
    jobTitle: formData.get("jobTitle"),
    source: formData.get("source"),
    status: formData.get("status") || "NEW",
    ownerId: formData.get("ownerId"),
    estimatedValue: formData.get("estimatedValue"),
    currency: context.organization.settings?.currency ?? "USD",
    tags: formData.get("tags"),
    nextFollowUpAt: formData.get("nextFollowUpAt"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa los datos del prospecto." };
  }

  if (!(await ownerBelongsToOrganization(context.organization.id, parsed.data.ownerId))) {
    return { error: "El responsable seleccionado no pertenece a esta organización." };
  }

  const now = new Date();
  const status = parsed.data.status;
  const wonAt = status === "WON" ? now : null;
  const lostAt = status === "LOST" ? now : null;
  const fullName = [parsed.data.firstName, parsed.data.lastName].filter(Boolean).join(" ");
  const title = parsed.data.company ? `${parsed.data.company} · ${fullName}` : fullName;

  let createdId = "";

  try {
    const lead = await prisma.$transaction(async (tx) => {
      const created = await tx.lead.create({
        data: {
          organizationId: context.organization.id,
          firstName: parsed.data.firstName,
          lastName: parsed.data.lastName,
          email: parsed.data.email,
          phone: parsed.data.phone,
          company: parsed.data.company,
          jobTitle: parsed.data.jobTitle,
          source: parsed.data.source,
          status,
          ownerId: parsed.data.ownerId,
          createdById: context.user.id,
          estimatedValue: parsed.data.estimatedValue,
          currency: parsed.data.currency.toUpperCase(),
          tags: parsed.data.tags,
          nextFollowUpAt: parsed.data.nextFollowUpAt,
          wonAt,
          lostAt,
        },
      });

      await syncOpportunityForLead(tx, {
        organizationId: context.organization.id,
        leadId: created.id,
        ownerId: created.ownerId,
        status: created.status,
        value: created.estimatedValue,
        title,
        currency: created.currency,
        expectedCloseAt: created.nextFollowUpAt,
        lostReason: created.lostReason,
      });

      await tx.activity.create({
        data: {
          organizationId: context.organization.id,
          type: "STATUS_CHANGE",
          subject: "Prospecto creado",
          content: `Se registró ${fullName}.`,
          leadId: created.id,
          userId: context.user.id,
          actorName: context.user.name,
        },
      });

      if (created.ownerId && created.ownerId !== context.user.id) {
        await tx.notification.create({
          data: {
            organizationId: context.organization.id,
            userId: created.ownerId,
            type: "LEAD_ASSIGNED",
            title: "Nuevo prospecto asignado",
            body: `${fullName} fue asignado a tu cartera.`,
            href: `/leads/${created.id}`,
          },
        });
      }

      return created;
    });

    createdId = lead.id;

    await recordAudit({
      organizationId: context.organization.id,
      actorId: context.user.id,
      actorName: context.user.name,
      action: "LEAD_CREATED",
      module: "leads",
      entityType: "LEAD",
      entityId: lead.id,
      metadata: { name: fullName, company: lead.company, status: lead.status },
    });
  } catch {
    return { error: "No pudimos crear el prospecto. Intenta de nuevo." };
  }

  revalidateLeadPaths(createdId);
  redirect(`/leads/${createdId}`);
}

export async function updateLead(
  _previous: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  const context = await requireTenant();

  if (!can(context.membership.role, "leads:update")) {
    return { error: "No tienes permiso para editar prospectos." };
  }

  const parsed = leadUpdateSchema.safeParse({
    id: formData.get("id"),
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    company: formData.get("company"),
    jobTitle: formData.get("jobTitle"),
    source: formData.get("source"),
    status: formData.get("status") || "NEW",
    ownerId: formData.get("ownerId"),
    estimatedValue: formData.get("estimatedValue"),
    currency: context.organization.settings?.currency ?? "USD",
    tags: formData.get("tags"),
    nextFollowUpAt: formData.get("nextFollowUpAt"),
    lostReason: formData.get("lostReason"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa los datos del prospecto." };
  }

  if (!(await ownerBelongsToOrganization(context.organization.id, parsed.data.ownerId))) {
    return { error: "El responsable seleccionado no pertenece a esta organización." };
  }

  const lead = await prisma.lead.findFirst({
    where: { id: parsed.data.id, organizationId: context.organization.id },
  });

  if (!lead) {
    return { error: "El prospecto no existe en esta organización." };
  }

  const now = new Date();
  const status = parsed.data.status;
  const wonAt = status === "WON" ? lead.wonAt ?? now : null;
  const lostAt = status === "LOST" ? lead.lostAt ?? now : null;
  const fullName = [parsed.data.firstName, parsed.data.lastName].filter(Boolean).join(" ");
  const title = parsed.data.company ? `${parsed.data.company} · ${fullName}` : fullName;

  try {
    await prisma.$transaction(async (tx) => {
      const updated = await tx.lead.update({
        where: { id: lead.id },
        data: {
          firstName: parsed.data.firstName,
          lastName: parsed.data.lastName,
          email: parsed.data.email,
          phone: parsed.data.phone,
          company: parsed.data.company,
          jobTitle: parsed.data.jobTitle,
          source: parsed.data.source,
          status,
          ownerId: parsed.data.ownerId,
          estimatedValue: parsed.data.estimatedValue,
          currency: parsed.data.currency.toUpperCase(),
          tags: parsed.data.tags,
          nextFollowUpAt: parsed.data.nextFollowUpAt,
          lostReason: status === "LOST" ? parsed.data.lostReason : null,
          wonAt,
          lostAt,
        },
      });

      await syncOpportunityForLead(tx, {
        organizationId: context.organization.id,
        leadId: updated.id,
        ownerId: updated.ownerId,
        status: updated.status,
        value: updated.estimatedValue,
        title,
        currency: updated.currency,
        expectedCloseAt: updated.nextFollowUpAt,
        lostReason: updated.lostReason,
      });

      if (lead.status !== updated.status) {
        await tx.activity.create({
          data: {
            organizationId: context.organization.id,
            type: "STATUS_CHANGE",
            subject: "Cambio de estado",
            content: `El prospecto pasó de ${lead.status} a ${updated.status}.`,
            leadId: updated.id,
            userId: context.user.id,
            actorName: context.user.name,
          },
        });
      }

      if (lead.ownerId !== updated.ownerId && updated.ownerId && updated.ownerId !== context.user.id) {
        await tx.notification.create({
          data: {
            organizationId: context.organization.id,
            userId: updated.ownerId,
            type: "LEAD_ASSIGNED",
            title: "Prospecto asignado",
            body: `${fullName} fue asignado a tu cartera.`,
            href: `/leads/${updated.id}`,
          },
        });
      }
    });

    await recordAudit({
      organizationId: context.organization.id,
      actorId: context.user.id,
      actorName: context.user.name,
      action: "LEAD_UPDATED",
      module: "leads",
      entityType: "LEAD",
      entityId: lead.id,
      metadata: {
        name: fullName,
        beforeStatus: lead.status,
        afterStatus: status,
        ownerChanged: lead.ownerId !== parsed.data.ownerId,
      },
    });
  } catch {
    return { error: "No pudimos actualizar el prospecto. Intenta de nuevo." };
  }

  revalidateLeadPaths(lead.id);
  redirect(`/leads/${lead.id}`);
}

export async function deleteLead(formData: FormData): Promise<void> {
  const context = await requireTenant();

  if (!can(context.membership.role, "leads:delete")) {
    return;
  }

  const leadId = String(formData.get("id") ?? "");
  const lead = await prisma.lead.findFirst({
    where: { id: leadId, organizationId: context.organization.id },
    select: { id: true, firstName: true, lastName: true, company: true },
  });

  if (!lead) {
    return;
  }

  await prisma.lead.delete({ where: { id: lead.id } });

  await recordAudit({
    organizationId: context.organization.id,
    actorId: context.user.id,
    actorName: context.user.name,
    action: "LEAD_DELETED",
    module: "leads",
    entityType: "LEAD",
    entityId: lead.id,
    metadata: {
      name: [lead.firstName, lead.lastName].filter(Boolean).join(" "),
      company: lead.company,
    },
  });

  revalidateLeadPaths(lead.id);
  redirect("/leads");
}

export async function importLeads(
  _previous: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  const context = await requireTenant();

  if (!can(context.membership.role, "leads:create")) {
    return { error: "No tienes permiso para importar prospectos." };
  }

  const csv = String(formData.get("csv") ?? "").trim();

  if (!csv) {
    return { error: "Pega el contenido CSV para importar." };
  }

  const rows = parseCsv(csv);
  const headerRow = rows[0];

  if (!headerRow || rows.length < 2) {
    return { error: "El CSV necesita una fila de encabezados y al menos una fila de datos." };
  }

  const headers = headerRow.map((header) => header.toLowerCase().replace(/\s+/g, ""));
  const firstNameIndex = headers.indexOf("firstname");
  const emailIndex = headers.indexOf("email");

  if (firstNameIndex === -1 || emailIndex === -1) {
    return { error: "El CSV debe incluir las columnas firstName y email." };
  }

  const memberships = await prisma.membership.findMany({
    where: { organizationId: context.organization.id, isActive: true },
    include: { user: { select: { id: true, email: true } } },
  });
  const ownerByEmail = new Map(
    memberships.map((membership) => [membership.user.email.toLowerCase(), membership.user.id]),
  );
  const ownerIds = new Set(memberships.map((membership) => membership.user.id));

  const rowsToCreate: {
    firstName: string;
    lastName: string | null;
    email: string | null;
    phone: string | null;
    company: string | null;
    jobTitle: string | null;
    source: string | null;
    status: "NEW" | "CONTACTED" | "QUALIFIED" | "PROPOSAL" | "NEGOTIATION" | "WON" | "LOST";
    ownerId: string | null;
    estimatedValue: number | null;
    tags: string[];
    nextFollowUpAt: Date | null;
    currency: string;
  }[] = [];

  for (let index = 1; index < rows.length; index += 1) {
    const row = rows[index];

    if (!row) {
      continue;
    }

    const get = (name: string) => {
      const position = headers.indexOf(name);
      return position === -1 ? "" : (row[position] ?? "").trim();
    };

    const parsed = leadInputSchema.safeParse({
      firstName: get("firstname"),
      lastName: get("lastname"),
      email: get("email"),
      phone: get("phone"),
      company: get("company"),
      jobTitle: get("jobtitle"),
      source: get("source"),
      status: get("status").toUpperCase() || "NEW",
      ownerId: ownerByEmail.get(get("owneremail").toLowerCase()) ?? null,
      estimatedValue: get("estimatedvalue") || null,
      currency: get("currency") || context.organization.settings?.currency || "USD",
      tags: get("tags"),
      nextFollowUpAt: get("nextfollowupat") || null,
    });

    if (!parsed.success) {
      return {
        error: `Fila ${index + 1}: ${parsed.error.issues[0]?.message ?? "datos inválidos"}`,
      };
    }

    if (parsed.data.ownerId && !ownerIds.has(parsed.data.ownerId)) {
      return { error: `Fila ${index + 1}: el responsable no pertenece a la organización.` };
    }

    rowsToCreate.push(parsed.data);
  }

  let createdCount = 0;

  try {
    await prisma.$transaction(async (tx) => {
      for (const row of rowsToCreate) {
        const now = new Date();
        const wonAt = row.status === "WON" ? now : null;
        const lostAt = row.status === "LOST" ? now : null;
        const fullName = [row.firstName, row.lastName].filter(Boolean).join(" ");
        const title = row.company ? `${row.company} · ${fullName}` : fullName;

        const created = await tx.lead.create({
          data: {
            organizationId: context.organization.id,
            firstName: row.firstName,
            lastName: row.lastName,
            email: row.email,
            phone: row.phone,
            company: row.company,
            jobTitle: row.jobTitle,
            source: row.source,
            status: row.status,
            ownerId: row.ownerId,
            createdById: context.user.id,
            estimatedValue: row.estimatedValue,
            currency: row.currency.toUpperCase(),
            tags: row.tags,
            nextFollowUpAt: row.nextFollowUpAt,
            wonAt,
            lostAt,
          },
        });

        await syncOpportunityForLead(tx, {
          organizationId: context.organization.id,
          leadId: created.id,
          ownerId: created.ownerId,
          status: created.status,
          value: created.estimatedValue,
          title,
          currency: created.currency,
          expectedCloseAt: created.nextFollowUpAt,
          lostReason: null,
        });

        await tx.activity.create({
          data: {
            organizationId: context.organization.id,
            type: "STATUS_CHANGE",
            subject: "Prospecto importado",
            content: `Se importó ${fullName} desde CSV.`,
            leadId: created.id,
            userId: context.user.id,
            actorName: context.user.name,
          },
        });

        createdCount += 1;
      }
    });

    await recordAudit({
      organizationId: context.organization.id,
      actorId: context.user.id,
      actorName: context.user.name,
      action: "LEADS_IMPORTED",
      module: "leads",
      entityType: "LEAD",
      metadata: { count: createdCount },
    });
  } catch {
    return { error: "No pudimos importar el CSV completo. Revisa los datos e intenta de nuevo." };
  }

  revalidateLeadPaths();
  redirect(`/leads?imported=${createdCount}`);
}
