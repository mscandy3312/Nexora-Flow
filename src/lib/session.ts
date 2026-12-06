import "server-only";

import type { Membership, Organization, OrganizationSettings, Session, Subscription, User } from "@/generated/prisma/client";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { can, type Permission } from "@/lib/permissions";

export type AuthSession = {
  session: Session & { activeOrganizationId?: string | null };
  user: User;
};

export type TenantContext = {
  session: Session;
  user: User;
  membership: Membership;
  organization: Organization & {
    settings: OrganizationSettings | null;
    subscription: Subscription | null;
  };
};

export const getAuthSession = cache(async (): Promise<AuthSession | null> => {
  const result = await auth.api.getSession({
    headers: await headers(),
  });

  if (!result) {
    return null;
  }

  return {
    session: result.session as Session & { activeOrganizationId?: string | null },
    user: result.user as User,
  };
});

export const getTenantContext = cache(async (): Promise<TenantContext | null> => {
  const current = await getAuthSession();

  if (!current) {
    return null;
  }

  const memberships = await prisma.membership.findMany({
    where: {
      userId: current.user.id,
      isActive: true,
    },
    include: {
      organization: {
        include: {
          settings: true,
          subscription: true,
        },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  const activeOrganizationId = current.session.activeOrganizationId ?? null;
  const activeMembership =
    memberships.find((membership) => membership.organizationId === activeOrganizationId) ??
    memberships[0];

  if (!activeMembership) {
    return null;
  }

  if (activeOrganizationId !== activeMembership.organizationId) {
    await prisma.session.update({
      where: { id: current.session.id },
      data: { activeOrganizationId: activeMembership.organizationId },
    });
  }

  return {
    session: current.session,
    user: current.user,
    membership: activeMembership,
    organization: activeMembership.organization,
  };
});

export async function requireSession(): Promise<AuthSession> {
  const current = await getAuthSession();

  if (!current) {
    redirect("/login");
  }

  return current;
}

export async function requireTenant(): Promise<TenantContext> {
  const current = await getAuthSession();

  if (!current) {
    redirect("/login");
  }

  const context = await getTenantContext();

  if (!context) {
    redirect("/onboarding");
  }

  return context;
}

export async function requirePermission(permission: Permission): Promise<TenantContext> {
  const context = await requireTenant();

  if (!can(context.membership.role, permission)) {
    notFound();
  }

  return context;
}

export function canInContext(context: TenantContext, permission: Permission): boolean {
  return can(context.membership.role, permission);
}
