"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/session";
import type { ActionResult } from "@/lib/action-result";
import { profileSchema } from "@/lib/validations";

export async function updateProfile(
  _previous: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  const current = await requireSession();

  const parsed = profileSchema.safeParse({
    name: formData.get("name"),
    locale: formData.get("locale"),
    theme: formData.get("theme"),
    emailNotifications: formData.get("emailNotifications"),
    inAppNotifications: formData.get("inAppNotifications"),
    taskReminders: formData.get("taskReminders"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa tu perfil." };
  }

  await prisma.$transaction([
    prisma.user.update({
      where: { id: current.user.id },
      data: {
        name: parsed.data.name,
        locale: parsed.data.locale,
      },
    }),
    prisma.userPreference.upsert({
      where: { userId: current.user.id },
      create: {
        userId: current.user.id,
        theme: parsed.data.theme,
        emailNotifications: parsed.data.emailNotifications,
        inAppNotifications: parsed.data.inAppNotifications,
        taskReminders: parsed.data.taskReminders,
      },
      update: {
        theme: parsed.data.theme,
        emailNotifications: parsed.data.emailNotifications,
        inAppNotifications: parsed.data.inAppNotifications,
        taskReminders: parsed.data.taskReminders,
      },
    }),
  ]);

  revalidatePath("/", "layout");
  return { success: "Perfil actualizado." };
}

export async function saveThemePreference(theme: string): Promise<void> {
  const current = await requireSession();
  const parsed = z.enum(["light", "dark", "system"]).safeParse(theme);

  if (!parsed.success) {
    return;
  }

  await prisma.userPreference.upsert({
    where: { userId: current.user.id },
    create: { userId: current.user.id, theme: parsed.data },
    update: { theme: parsed.data },
  });
}
