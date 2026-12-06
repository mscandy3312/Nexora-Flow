import type { LeadStatus, Prisma } from "@/generated/prisma/client";

import { createDefaultPipeline, defaultStageDefinitions } from "@/lib/pipeline";

type SyncInput = {
  organizationId: string;
  leadId: string;
  ownerId: string | null;
  status: LeadStatus;
  value: Prisma.Decimal | string | number | null;
  title: string;
  currency: string;
  expectedCloseAt: Date | null;
  lostReason: string | null;
};

export async function syncOpportunityForLead(
  tx: Prisma.TransactionClient,
  input: SyncInput,
): Promise<void> {
  let pipeline = await tx.pipeline.findFirst({
    where: { organizationId: input.organizationId, isDefault: true },
    include: { stages: true },
  });

  if (!pipeline) {
    await createDefaultPipeline(tx, input.organizationId);
    pipeline = await tx.pipeline.findFirst({
      where: { organizationId: input.organizationId, isDefault: true },
      include: { stages: true },
    });
  }

  if (!pipeline) {
    throw new Error("No default pipeline available");
  }

  const stage =
    pipeline.stages.find((candidate) => candidate.key === input.status) ??
    pipeline.stages.find((candidate) => candidate.key === "NEW") ??
    pipeline.stages[0];

  if (!stage) {
    throw new Error("Default pipeline has no stages");
  }

  const opportunityStatus =
    input.status === "WON" ? "WON" : input.status === "LOST" ? "LOST" : "OPEN";
  const now = new Date();
  const wonAt = input.status === "WON" ? now : null;
  const lostAt = input.status === "LOST" ? now : null;
  const probability =
    defaultStageDefinitions.find((definition) => definition.key === input.status)?.probability ??
    stage.probability;

  const existing = await tx.opportunity.findFirst({
    where: {
      organizationId: input.organizationId,
      leadId: input.leadId,
    },
    select: { id: true },
  });

  const data = {
    organizationId: input.organizationId,
    leadId: input.leadId,
    pipelineId: pipeline.id,
    stageId: stage.id,
    ownerId: input.ownerId,
    title: input.title,
    value: input.value ?? 0,
    currency: input.currency,
    probability,
    status: opportunityStatus,
    expectedCloseAt: input.expectedCloseAt,
    wonAt,
    lostAt,
    lostReason: input.lostReason,
  } as const;

  if (existing) {
    await tx.opportunity.update({ where: { id: existing.id }, data });
    return;
  }

  await tx.opportunity.create({ data });
}
