"use server";

import { revalidatePath } from "next/cache";

import type { LeadStatus } from "@/generated/prisma/enums";
import { recordAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { requireTenant } from "@/lib/session";
import type { ActionResult } from "@/lib/action-result";
import { leadStatusValues } from "@/lib/validations";

export async function moveOpportunity(formData: FormData): Promise<ActionResult> {
  const context = await requireTenant();

  if (!can(context.membership.role, "pipeline:update")) {
    return { error: "No tienes permiso para mover oportunidades." };
  }

  const opportunityId = String(formData.get("opportunityId") ?? "");
  const stageId = String(formData.get("stageId") ?? "");

  const opportunity = await prisma.opportunity.findFirst({
    where: { id: opportunityId, organizationId: context.organization.id },
    include: { stage: true, lead: { select: { id: true, status: true } } },
  });

  if (!opportunity) {
    return { error: "La oportunidad no existe en esta organización." };
  }

  const targetStage = await prisma.pipelineStage.findFirst({
    where: { id: stageId, pipelineId: opportunity.pipelineId },
  });

  if (!targetStage) {
    return { error: "La etapa no pertenece al pipeline de esta oportunidad." };
  }

  if (targetStage.id === opportunity.stageId) {
    return { success: "Sin cambios." };
  }

  const now = new Date();
  const status = targetStage.isWon ? "WON" : targetStage.isLost ? "LOST" : "OPEN";
  const wonAt = targetStage.isWon ? now : null;
  const lostAt = targetStage.isLost ? now : null;
  const leadStatus = leadStatusValues.includes(targetStage.key as LeadStatus)
    ? (targetStage.key as LeadStatus)
    : null;

  try {
    await prisma.$transaction(async (tx) => {
      await tx.opportunity.update({
        where: { id: opportunity.id },
        data: {
          stageId: targetStage.id,
          probability: targetStage.probability,
          status,
          wonAt,
          lostAt,
          lostReason: targetStage.isLost ? opportunity.lostReason : null,
        },
      });

      if (opportunity.lead && leadStatus) {
        await tx.lead.update({
          where: { id: opportunity.lead.id },
          data: {
            status: leadStatus,
            wonAt: targetStage.isWon ? now : null,
            lostAt: targetStage.isLost ? now : null,
            lostReason: targetStage.isLost ? opportunity.lostReason : null,
          },
        });

        await tx.activity.create({
          data: {
            organizationId: context.organization.id,
            type: "STATUS_CHANGE",
            subject: "Oportunidad movida",
            content: `${opportunity.title} pasó de ${opportunity.stage.name} a ${targetStage.name}.`,
            leadId: opportunity.lead.id,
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
      action: "OPPORTUNITY_MOVED",
      module: "pipeline",
      entityType: "OPPORTUNITY",
      entityId: opportunity.id,
      metadata: {
        from: opportunity.stage.name,
        to: targetStage.name,
      },
    });
  } catch {
    return { error: "No pudimos mover la oportunidad. Intenta de nuevo." };
  }

  revalidatePath("/pipeline");
  revalidatePath("/dashboard");
  revalidatePath("/reports");

  if (opportunity.lead) {
    revalidatePath(`/leads/${opportunity.lead.id}`);
  }

  return { success: "Oportunidad actualizada." };
}
