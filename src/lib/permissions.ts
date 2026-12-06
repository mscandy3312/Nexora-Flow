import type { Role } from "@/generated/prisma/enums";

export type Permission =
  | "organization:update"
  | "members:read"
  | "members:manage"
  | "invitations:manage"
  | "leads:read"
  | "leads:create"
  | "leads:update"
  | "leads:delete"
  | "pipeline:read"
  | "pipeline:update"
  | "tasks:read"
  | "tasks:create"
  | "tasks:update"
  | "tasks:delete"
  | "reports:read"
  | "audit:read"
  | "settings:update";

const permissionsByRole: Record<Role, readonly Permission[]> = {
  OWNER: [
    "organization:update",
    "members:read",
    "members:manage",
    "invitations:manage",
    "leads:read",
    "leads:create",
    "leads:update",
    "leads:delete",
    "pipeline:read",
    "pipeline:update",
    "tasks:read",
    "tasks:create",
    "tasks:update",
    "tasks:delete",
    "reports:read",
    "audit:read",
    "settings:update",
  ],
  ADMIN: [
    "organization:update",
    "members:read",
    "members:manage",
    "invitations:manage",
    "leads:read",
    "leads:create",
    "leads:update",
    "leads:delete",
    "pipeline:read",
    "pipeline:update",
    "tasks:read",
    "tasks:create",
    "tasks:update",
    "tasks:delete",
    "reports:read",
    "audit:read",
    "settings:update",
  ],
  MANAGER: [
    "members:read",
    "leads:read",
    "leads:create",
    "leads:update",
    "leads:delete",
    "pipeline:read",
    "pipeline:update",
    "tasks:read",
    "tasks:create",
    "tasks:update",
    "tasks:delete",
    "reports:read",
  ],
  SALES_REP: [
    "members:read",
    "leads:read",
    "leads:create",
    "leads:update",
    "pipeline:read",
    "pipeline:update",
    "tasks:read",
    "tasks:create",
    "tasks:update",
    "reports:read",
  ],
  VIEWER: ["members:read", "leads:read", "pipeline:read", "tasks:read", "reports:read"],
};

export const roleLabels: Record<Role, string> = {
  OWNER: "Propietario",
  ADMIN: "Administrador",
  MANAGER: "Manager",
  SALES_REP: "Ventas",
  VIEWER: "Solo lectura",
};

export const roleDescriptions: Record<Role, string> = {
  OWNER: "Control total de la organización, equipo y facturación.",
  ADMIN: "Gestiona equipo, configuración, datos y auditoría.",
  MANAGER: "Dirige el pipeline y el trabajo del equipo comercial.",
  SALES_REP: "Gestiona sus prospectos, oportunidades y tareas.",
  VIEWER: "Consulta información sin modificar datos.",
};

export const assignableRoles: readonly Role[] = ["ADMIN", "MANAGER", "SALES_REP", "VIEWER"];

export function can(role: Role, permission: Permission): boolean {
  return permissionsByRole[role].includes(permission);
}

export function canManageMember(actorRole: Role, targetRole: Role): boolean {
  if (actorRole === "OWNER") {
    return targetRole !== "OWNER";
  }

  if (actorRole === "ADMIN") {
    return targetRole !== "OWNER" && targetRole !== "ADMIN";
  }

  return false;
}

export function canAssignRole(actorRole: Role, targetRole: Role): boolean {
  if (actorRole === "OWNER") {
    return assignableRoles.includes(targetRole);
  }

  if (actorRole === "ADMIN") {
    return targetRole !== "ADMIN" && assignableRoles.includes(targetRole);
  }

  return false;
}
