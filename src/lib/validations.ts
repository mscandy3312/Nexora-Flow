import { z } from "zod";

import { assignableRoles } from "@/lib/permissions";

const optionalString = (max: number) =>
  z.preprocess(
    (value) => (typeof value === "string" && value.trim() === "" ? null : value),
    z.string().trim().max(max).nullable(),
  );

const optionalEmail = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? null : value),
  z.string().trim().email("Ingresa un correo válido").max(200).nullable(),
);

const optionalDate = z.preprocess(
  (value) => (value === "" || value === null || value === undefined ? null : value),
  z.coerce.date().nullable(),
);

const optionalOwner = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? null : value),
  z.string().min(1).nullable(),
);

export const leadStatusValues = [
  "NEW",
  "CONTACTED",
  "QUALIFIED",
  "PROPOSAL",
  "NEGOTIATION",
  "WON",
  "LOST",
] as const;

export const leadInputSchema = z.object({
  firstName: z.string().trim().min(1, "El nombre es obligatorio").max(80),
  lastName: optionalString(80),
  email: optionalEmail,
  phone: optionalString(50),
  company: optionalString(120),
  jobTitle: optionalString(120),
  source: optionalString(80),
  status: z.enum(leadStatusValues).default("NEW"),
  ownerId: optionalOwner,
  estimatedValue: z.preprocess(
    (value) => (value === "" || value === null || value === undefined ? null : value),
    z.coerce.number().min(0).max(999_999_999).nullable(),
  ),
  currency: z.string().trim().min(3).max(3).default("USD"),
  tags: z.preprocess(
    (value) =>
      typeof value === "string"
        ? value
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean)
            .slice(0, 12)
        : [],
    z.array(z.string().max(30)).max(12),
  ),
  nextFollowUpAt: optionalDate,
});

export const leadUpdateSchema = leadInputSchema.extend({
  id: z.string().min(1),
  lostReason: optionalString(300),
});

export const taskStatusValues = ["TODO", "IN_PROGRESS", "DONE", "CANCELLED"] as const;
export const taskPriorityValues = ["LOW", "MEDIUM", "HIGH", "URGENT"] as const;

export const taskInputSchema = z.object({
  title: z.string().trim().min(1, "El título es obligatorio").max(160),
  description: optionalString(1000),
  status: z.enum(taskStatusValues).default("TODO"),
  priority: z.enum(taskPriorityValues).default("MEDIUM"),
  dueDate: optionalDate,
  leadId: optionalOwner,
  assigneeId: optionalOwner,
});

export const taskUpdateSchema = taskInputSchema.extend({
  id: z.string().min(1),
});

export const activityTypeValues = [
  "NOTE",
  "CALL",
  "EMAIL",
  "MEETING",
  "FOLLOW_UP",
  "STATUS_CHANGE",
  "TASK_COMPLETED",
  "OTHER",
] as const;

export const activityInputSchema = z.object({
  type: z.enum(activityTypeValues).default("NOTE"),
  subject: z.string().trim().min(1, "El asunto es obligatorio").max(160),
  content: optionalString(2000),
  leadId: z.string().min(1),
});

export const noteInputSchema = z.object({
  content: z.string().trim().min(1, "La nota no puede estar vacía").max(3000),
  leadId: z.string().min(1),
});

export const inviteSchema = z.object({
  email: z.string().trim().email("Ingresa un correo válido").max(200),
  role: z.enum(assignableRoles as [string, ...string[]]),
});

export const organizationSetupSchema = z.object({
  name: z.string().trim().min(2, "El nombre es obligatorio").max(100),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(60)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Usa minúsculas, números y guiones")
    .optional()
    .or(z.literal("")),
  timezone: z.string().trim().min(1).max(80).default("America/Mexico_City"),
  locale: z.enum(["es", "en"]).default("es"),
});

export const organizationSettingsSchema = z.object({
  name: z.string().trim().min(2, "El nombre es obligatorio").max(100),
  timezone: z.string().trim().min(1).max(80),
  locale: z.enum(["es", "en"]),
  currency: z.string().trim().length(3),
  dateFormat: z.enum(["dd/MM/yyyy", "MM/dd/yyyy", "yyyy-MM-dd"]),
  notificationEmail: z.preprocess((value) => value === "on" || value === "true", z.boolean()),
  notificationInApp: z.preprocess((value) => value === "on" || value === "true", z.boolean()),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2, "El nombre es obligatorio").max(100),
  locale: z.enum(["es", "en"]),
  theme: z.enum(["light", "dark", "system"]),
  emailNotifications: z.preprocess((value) => value === "on" || value === "true", z.boolean()),
  inAppNotifications: z.preprocess((value) => value === "on" || value === "true", z.boolean()),
  taskReminders: z.preprocess((value) => value === "on" || value === "true", z.boolean()),
});

export const memberRoleSchema = z.object({
  membershipId: z.string().min(1),
  role: z.enum(assignableRoles as [string, ...string[]]),
});

export const csvImportSchema = z.object({
  csv: z.string().trim().min(1, "Pega el contenido CSV").max(500_000),
});

export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}
