"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/db";
import { requireTenant } from "@/lib/session";

function revalidateNotifications() {
  revalidatePath("/notifications");
  revalidatePath("/", "layout");
}

export async function markNotificationRead(formData: FormData): Promise<void> {
  const context = await requireTenant();

  await prisma.notification.updateMany({
    where: {
      id: String(formData.get("id") ?? ""),
      organizationId: context.organization.id,
      userId: context.user.id,
    },
    data: { readAt: new Date() },
  });

  revalidateNotifications();
}

export async function markAllNotificationsRead(): Promise<void> {
  const context = await requireTenant();

  await prisma.notification.updateMany({
    where: {
      organizationId: context.organization.id,
      userId: context.user.id,
      readAt: null,
    },
    data: { readAt: new Date() },
  });

  revalidateNotifications();
}

export async function deleteNotification(formData: FormData): Promise<void> {
  const context = await requireTenant();

  await prisma.notification.deleteMany({
    where: {
      id: String(formData.get("id") ?? ""),
      organizationId: context.organization.id,
      userId: context.user.id,
    },
  });

  revalidateNotifications();
}
