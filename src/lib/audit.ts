import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { headers } from "next/headers";

import { prisma } from "@/lib/db";

export type AuditInput = {
  organizationId: string;
  actorId: string;
  actorName: string;
  action: string;
  module: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Prisma.InputJsonValue;
};

export async function recordAudit(input: AuditInput): Promise<void> {
  const requestHeaders = await headers();

  await prisma.auditLog.create({
    data: {
      organizationId: input.organizationId,
      actorId: input.actorId,
      actorName: input.actorName,
      action: input.action,
      module: input.module,
      entityType: input.entityType,
      entityId: input.entityId ?? null,
      metadata: input.metadata,
      ipAddress:
        requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ??
        requestHeaders.get("x-real-ip"),
      userAgent: requestHeaders.get("user-agent"),
    },
  });
}
