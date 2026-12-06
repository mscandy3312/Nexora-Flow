import type { Prisma } from "@/generated/prisma/client";

export const defaultStageDefinitions = [
  { key: "NEW", name: "Nuevo", order: 1, probability: 10, color: "#64748b", isWon: false, isLost: false },
  { key: "CONTACTED", name: "Contactado", order: 2, probability: 25, color: "#1f8bfa", isWon: false, isLost: false },
  { key: "QUALIFIED", name: "Calificado", order: 3, probability: 40, color: "#0ea5e9", isWon: false, isLost: false },
  { key: "PROPOSAL", name: "Propuesta", order: 4, probability: 60, color: "#f59e0b", isWon: false, isLost: false },
  { key: "NEGOTIATION", name: "Negociación", order: 5, probability: 80, color: "#8b5cf6", isWon: false, isLost: false },
  { key: "WON", name: "Ganado", order: 6, probability: 100, color: "#14b8a6", isWon: true, isLost: false },
  { key: "LOST", name: "Perdido", order: 7, probability: 0, color: "#f43f5e", isWon: false, isLost: true },
] as const;

export type DefaultStageKey = (typeof defaultStageDefinitions)[number]["key"];

export function stageKeyForLeadStatus(status: string): DefaultStageKey {
  return defaultStageDefinitions.some((stage) => stage.key === status)
    ? (status as DefaultStageKey)
    : "NEW";
}

export async function createDefaultPipeline(
  tx: Prisma.TransactionClient,
  organizationId: string,
): Promise<{ pipelineId: string; stageIds: Record<DefaultStageKey, string> }> {
  const pipeline = await tx.pipeline.create({
    data: {
      organizationId,
      name: "Ventas",
      isDefault: true,
    },
  });

  const stageIds = {} as Record<DefaultStageKey, string>;

  for (const stage of defaultStageDefinitions) {
    const created = await tx.pipelineStage.create({
      data: {
        pipelineId: pipeline.id,
        ...stage,
      },
    });
    stageIds[stage.key] = created.id;
  }

  return { pipelineId: pipeline.id, stageIds };
}
