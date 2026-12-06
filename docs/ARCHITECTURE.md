# NEXORA Flow — Arquitectura, seguridad y plan de implementación

**Producto:** NEXORA Flow — CRM SaaS multi-tenant para educadores, pymes y profesionales independientes.
**Marca:** NEXORA Technologies.
**Documento:** Fase 1. Propuesta sujeta a aprobación. No implementa código.
**Documentos relacionados:** `docs/PHASE-1-AUDIT.md`.

---

## 1. Visión y principios

NEXORA Flow centraliza prospectos, pipeline comercial, tareas, actividades y reportes por organización, con una experiencia premium, rápida y bilingüe (español/inglés).

Principios no negociables:

1. **Aislamiento multi-tenant estricto.** Ninguna consulta o mutación puede cruzar organizaciones.
2. **El servidor es la única autoridad.** El cliente nunca decide su organización, rol ni permisos.
3. **Sin funcionalidad falsa.** Todo control está implementado o deshabilitado con explicación; no hay botones decorativos.
4. **Todo pasa por validación.** Zod en cliente y servidor; el servidor revalida siempre.
5. **Trazabilidad.** Operaciones sensibles generan auditoría sin secretos ni PII innecesaria.
6. **Internacionalización real.** Toda la UI y los correos existen en `es` y `en`.
7. **Calidad verificable.** Tests ejecutados, no declarados. Gate por fase.
8. **Seguridad por defecto.** Menor privilegio, 404 en recursos ajenos, rate limiting, sesiones seguras.

---

## 2. Stack y decisiones

| Área        | Decisión                                                                   |
| ----------- | -------------------------------------------------------------------------- |
| Framework   | Next.js 16.5.0 (App Router, RSC, Server Actions)                           |
| UI          | React 19.3.1, TypeScript 5.9.3, Tailwind CSS 4.3.5                         |
| Datos       | PostgreSQL + Prisma ORM 7.10.1 con `@prisma/adapter-pg`                    |
| Auth        | Better Auth 1.7.29 (identidad/sesiones) + dominio propio de organizaciones |
| Validación  | Zod 4.6.7, React Hook Form 7.92.0                                          |
| i18n        | next-intl 4.16.3, locales `es`/`en`                                        |
| Componentes | Radix UI + CVA + tailwind-merge + Lucide + Sonner                          |
| Pipeline    | dnd-kit (drag-and-drop accesible)                                          |
| Reportes    | Recharts + agregaciones SQL                                                |
| Email       | Resend en producción; provider consola en desarrollo                       |
| Tests       | Vitest 5 + Testing Library + Playwright 1.65 + Testcontainers PostgreSQL   |
| Calidad     | ESLint 9.39.5 + eslint-config-next 16.5.0 + Prettier 3.10.2                |
| Runtime     | Node.js 22.x (entorno actual 22.19.0)                                      |
| Paquetes    | npm con versiones exactas y lockfile                                       |
| Deploy      | Vercel + PostgreSQL administrado (recomendado Neon) + GitHub               |

### 2.1 Por qué Better Auth y no el plugin de organizaciones

Better Auth se usa **solo** para identidad: registro, login, sesión, verificación de email, recuperación de contraseña, rate limiting y CSRF. Organizaciones, membresías y roles se implementan en el dominio propio para:

- Mantener exactamente los modelos `Organization`, `Membership`, `Role` y reglas solicitadas.
- Evitar tablas `member` con roles en minúsculas y semántica del plugin.
- Controlar el rol `OWNER` único, la transferencia de propiedad y la auditoría.
- Reducir acoplamiento a una API joven.

### 2.2 Por qué Server Actions y no una API REST pública

El MVP es una aplicación web interna por tenant. Las mutaciones usan Server Actions (mismo origen, CSRF integrado por Next, tipadas de extremo a extremo). Las lecturas usan Server Components y servicios de datos. Solo existen dos route handlers:

- `src/app/api/auth/[...all]/route.ts` — Better Auth.
- `src/app/api/health/route.ts` — salud del servicio (sin secretos).

Una API pública versionada queda fuera del MVP; si se requiere, se diseñará con tokens, scopes, rate limiting y auditoría propios.

---

## 3. Arquitectura de sistema

```text
Navegador
  │  HTTPS, cookies httpOnly
  ▼
Next.js en Vercel
  ├─ proxy.ts (locale + chequeo optimista de cookie; NO autorización real)
  ├─ RSC / layouts (lecturas autenticadas)
  ├─ Server Actions (mutaciones)
  ├─ Route handlers (/api/auth/*, /api/health)
  └─ Servicios de dominio (server-only)
        ├─ requireTenant() → TenantContext
        ├─ requirePermission()
        ├─ Prisma Client 7 + adapter-pg
        └─ Audit
  ▼
PostgreSQL administrado (Neon/Supabase)
  ├─ Runtime: conexión pooled
  └─ Migraciones: conexión directa
```

Capas:

| Capa           | Responsabilidad                                                             | No puede                      |
| -------------- | --------------------------------------------------------------------------- | ----------------------------- |
| `app/`         | Rutas, layouts, RSC, metadata, loading/error                                | Acceder a Prisma directamente |
| `features/*`   | Componentes de dominio, formularios, Server Actions, esquemas Zod           | Saltarse servicios o permisos |
| `services/*`   | Reglas de negocio, consultas/mutaciones con `organizationId`, transacciones | Depender de React/Next UI     |
| `lib/*`        | Auth, DB, tenant, permisos, auditoría, env, email, errores, utilidades      | Contener UI                   |
| `components/*` | UI reutilizable sin lógica de dominio                                       | Importar servicios            |

Regla: **los componentes no importan Prisma**. Los servicios son la única puerta a la base de datos.

---

## 4. Estructura de carpetas propuesta

```text
.
├─ docs/
├─ messages/
│  ├─ es.json
│  └─ en.json
├─ prisma/
│  ├─ schema.prisma
│  ├─ migrations/
│  └─ seed.ts
├─ public/
├─ src/
│  ├─ app/
│  │  ├─ [locale]/
│  │  │  ├─ (auth)/
│  │  │  │  ├─ login/page.tsx
│  │  │  │  ├─ register/page.tsx
│  │  │  │  ├─ forgot-password/page.tsx
│  │  │  │  ├─ reset-password/page.tsx
│  │  │  │  └─ verify-email/page.tsx
│  │  │  ├─ (onboarding)/onboarding/page.tsx
│  │  │  ├─ (app)/
│  │  │  │  ├─ layout.tsx
│  │  │  │  ├─ dashboard/page.tsx
│  │  │  │  ├─ leads/
│  │  │  │  │  ├─ page.tsx
│  │  │  │  │  ├─ new/page.tsx
│  │  │  │  │  └─ [leadId]/page.tsx
│  │  │  │  ├─ pipeline/page.tsx
│  │  │  │  ├─ tasks/page.tsx
│  │  │  │  ├─ activities/page.tsx
│  │  │  │  ├─ reports/page.tsx
│  │  │  │  └─ settings/
│  │  │  │     ├─ profile/page.tsx
│  │  │  │     ├─ organization/page.tsx
│  │  │  │     ├─ members/page.tsx
│  │  │  │     ├─ security/page.tsx
│  │  │  │     ├─ subscription/page.tsx
│  │  │  │     └─ audit/page.tsx
│  │  │  ├─ layout.tsx
│  │  │  ├─ loading.tsx
│  │  │  ├─ error.tsx
│  │  │  └─ not-found.tsx
│  │  ├─ api/
│  │  │  ├─ auth/[...all]/route.ts
│  │  │  └─ health/route.ts
│  │  └─ globals.css
│  ├─ components/
│  │  ├─ ui/
│  │  ├─ layout/
│  │  ├─ forms/
│  │  ├─ data-table/
│  │  └─ feedback/
│  ├─ features/
│  │  ├─ auth/
│  │  ├─ organizations/
│  │  ├─ dashboard/
│  │  ├─ leads/
│  │  ├─ pipeline/
│  │  ├─ tasks/
│  │  ├─ activities/
│  │  ├─ reports/
│  │  └─ settings/
│  ├─ lib/
│  │  ├─ auth.ts
│  │  ├─ auth-client.ts
│  │  ├─ db.ts
│  │  ├─ env.ts
│  │  ├─ tenant.ts
│  │  ├─ permissions.ts
│  │  ├─ audit.ts
│  │  ├─ errors.ts
│  │  ├─ rate-limit.ts
│  │  ├─ utils.ts
│  │  └─ email/
│  ├─ services/
│  │  ├─ organizations.ts
│  │  ├─ memberships.ts
│  │  ├─ leads.ts
│  │  ├─ tasks.ts
│  │  ├─ activities.ts
│  │  ├─ reports.ts
│  │  └─ audit.ts
│  ├─ i18n/
│  │  ├─ routing.ts
│  │  ├─ request.ts
│  │  └─ navigation.ts
│  └─ generated/prisma/        # generado; no editar ni versionar
├─ tests/
│  ├─ unit/
│  ├─ integration/
│  ├─ e2e/
│  ├─ security/
│  └─ fixtures/
├─ proxy.ts
├─ next.config.ts
├─ prisma7.config.ts
├─ tsconfig.json
├─ eslint.config.mjs
├─ vitest.config.ts
├─ playwright.config.ts
├─ .env.example
├─ .nvmrc
└─ package.json
```

Cada `features/*` contiene: `components/`, `actions.ts`, `schemas.ts`, `types.ts`. Los servicios viven fuera de `features` para que acciones y RSC compartan reglas sin duplicarlas.

---

## 5. Multi-tenancy y modelo de seguridad

### 5.1 Regla de oro

**El cliente nunca envía `organizationId` como autoridad.** La organización activa se resuelve en el servidor desde la sesión y se valida contra `Membership`.

Única excepción controlada: la acción de **cambiar de organización**, que recibe un `organizationId`, valida membresía y actualiza la sesión. No se acepta `organizationId` en esquemas de creación/edición de prospectos, tareas, actividades ni reportes.

### 5.2 Organización activa

- Campo adicional `activeOrganizationId` en `Session` (preferido) o, si la integración lo impide, cookie httpOnly firmada; en ambos casos se valida contra `Membership`.
- Tras login: si el usuario tiene una sola organización, se activa; si tiene varias, se muestra selector; si no tiene, onboarding.
- Cambiar de organización actualiza la sesión, invalida cachés de UI y redirige al dashboard.
- Si la membresía desaparece, la siguiente petición limpia la organización activa y redirige.

### 5.3 `TenantContext`

```ts
type TenantContext = {
  userId: string;
  organizationId: string;
  membershipId: string;
  role: "OWNER" | "ADMIN" | "MEMBER";
};
```

Flujo obligatorio en toda operación autenticada:

1. `auth.api.getSession({ headers })` → sesión válida.
2. Verificar email verificado.
3. Resolver `activeOrganizationId` y validar `Membership` (`userId + organizationId`).
4. Construir `TenantContext`.
5. `requirePermission(ctx.role, permission)`.
6. Validar entrada con Zod.
7. Ejecutar servicio con `ctx` y `where` que incluya `organizationId`.
8. Auditar dentro de la transacción cuando aplique.
9. `revalidatePath`/`revalidateTag` con alcance de organización.

### 5.4 Consultas y mutaciones

- Lectura por ID: `findFirst({ where: { id, organizationId } })`. Nunca `findUnique({ id })` para entidades de tenant.
- Actualización/borrado: `updateMany`/`deleteMany` con `{ id, organizationId }`; verificar `count === 1`.
- Listados: `where: { organizationId, ...filtros }`.
- Agregaciones/reportes: `where: { organizationId, ...rango }`.
- Recursos ajenos: responder **404**, no 403, para no filtrar existencia.
- Relaciones: validar que `ownerId`, `assigneeId` y `leadId` pertenezcan a la misma organización antes de guardar.
- `organizationId` nunca se toma de `FormData`, JSON del cliente ni search params.

### 5.5 Amenazas y controles

| Amenaza                 | Control                                                                           |
| ----------------------- | --------------------------------------------------------------------------------- |
| IDOR / acceso cruzado   | Contexto de tenant, `where` compuesto, 404, tests de seguridad.                   |
| Escalada de privilegios | Matriz de permisos, guardas de rol, no modificar OWNER, no eliminar último OWNER. |
| Server Action sin auth  | Cada action ejecuta `requireTenant` + `requirePermission` + Zod.                  |
| CSRF                    | Server Actions de Next, cookies SameSite, origin checks de Better Auth.           |
| Session fixation        | Cookies httpOnly/secure, rotación/revocación de sesión.                           |
| Fuerza bruta            | Rate limiting en login, registro, reset y verificación.                           |
| Enumeración de usuarios | Respuestas genéricas en login/forgot; no revelar existencia.                      |
| Open redirect           | `callbackUrl` solo relativo o allowlist de dominios.                              |
| XSS                     | Escape de React; prohibido `dangerouslySetInnerHTML`; CSP.                        |
| Inyección SQL           | Prisma parametrizado; SQL crudo solo con `Prisma.sql` y revisión.                 |
| Fuga de secretos        | `server-only`, `.env` ignorado, `.env.example` sin valores reales.                |
| Fuerza bruta de tokens  | Tokens de un solo uso, expiración corta, hash en DB si aplica.                    |
| Abuso de exportaciones  | Permiso, rate limit, auditoría, límite de filas.                                  |
| Conexiones agotadas     | Pooled URL en runtime, pool size conservador, direct URL en migraciones.          |

### 5.6 Cabeceras y hardening

- CSP con nonce en producción (evaluar compatibilidad con Next 16 en Fase 4).
- `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options: DENY` o CSP `frame-ancestors 'none'`.
- Cookies de sesión `httpOnly`, `secure`, `sameSite=lax`, dominio correcto.
- `trustedOrigins` de Better Auth limitado a `app.nexoratechnologies.com` y localhost de desarrollo.
- Sin `console.log` de sesiones/tokens en producción.
- Dependencias auditadas (`npm audit`) en CI.

### 5.7 RLS de PostgreSQL

No se implementa Row Level Security en el MVP: agrega complejidad con Prisma y connection pooling. El aislamiento se garantiza en la capa de servicios con `TenantContext` y pruebas de integración exhaustivas. RLS queda como endurecimiento futuro para clientes enterprise.

---

## 6. Roles

| Rol      | Descripción                                                                                                  |
| -------- | ------------------------------------------------------------------------------------------------------------ |
| `OWNER`  | Propietario de la organización. Único por organización. Control total, incluida eliminación y transferencia. |
| `ADMIN`  | Administra operación y miembros (excepto owners). No puede eliminar la organización ni transferir propiedad. |
| `MEMBER` | Opera prospectos, tareas y actividades según la matriz. Sin permisos administrativos.                        |

Un usuario puede pertenecer a varias organizaciones con roles distintos. La UI muestra el rol en la organización activa.

---

## 7. Matriz de permisos propuesta

Leyenda: ✅ permitido, ❌ denegado, ◐ limitado.

| Capacidad                      | OWNER | ADMIN |         MEMBER          |
| ------------------------------ | :---: | :---: | :---------------------: |
| Ver organización               |  ✅   |  ✅   |           ✅            |
| Editar organización            |  ✅   |  ✅   |           ❌            |
| Eliminar organización          |  ✅   |  ❌   |           ❌            |
| Transferir propiedad           |  ✅   |  ❌   |           ❌            |
| Ver miembros                   |  ✅   |  ✅   |           ✅            |
| Gestionar roles (ADMIN/MEMBER) |  ✅   |  ✅   |           ❌            |
| Asignar/quitar OWNER           |  ✅   |  ❌   |           ❌            |
| Eliminar miembros (no owner)   |  ✅   |  ✅   |           ❌            |
| Ver prospectos                 |  ✅   |  ✅   |           ✅            |
| Crear prospectos               |  ✅   |  ✅   |           ✅            |
| Editar prospectos              |  ✅   |  ✅   | ◐ propios o sin asignar |
| Asignar prospectos             |  ✅   |  ✅   |    ◐ solo a sí mismo    |
| Eliminar prospectos            |  ✅   |  ✅   |           ❌            |
| Cambiar estado del pipeline    |  ✅   |  ✅   | ◐ propios o sin asignar |
| Ver tareas                     |  ✅   |  ✅   |           ✅            |
| Crear tareas                   |  ✅   |  ✅   |           ✅            |
| Editar tareas                  |  ✅   |  ✅   |  ◐ propias o asignadas  |
| Asignar tareas                 |  ✅   |  ✅   |    ◐ solo a sí mismo    |
| Eliminar tareas                |  ✅   |  ✅   |        ◐ propias        |
| Ver actividades                |  ✅   |  ✅   |           ✅            |
| Crear actividades              |  ✅   |  ✅   |           ✅            |
| Eliminar actividades           |  ✅   |  ✅   |        ◐ propias        |
| Ver reportes                   |  ✅   |  ✅   |           ✅            |
| Exportar CSV                   |  ✅   |  ✅   |           ✅            |
| Ver auditoría                  |  ✅   |  ✅   |           ❌            |
| Ver suscripción                |  ✅   |  ✅   |           ❌            |
| Gestionar suscripción (futuro) |  ✅   |  ❌   |           ❌            |

Reglas adicionales:

- No puede existir más de un `OWNER` por organización (índice único parcial en DB + validación transaccional).
- No se puede eliminar ni degradar al último `OWNER`.
- Un `ADMIN` no puede modificar a un `OWNER` ni ascenderse a `OWNER`.
- Transferencia de propiedad: transacción que degrada al owner actual y asciende al nuevo; auditoría obligatoria.
- El usuario no puede eliminarse a sí mismo si es el último owner.

**Esta matriz requiere aprobación.** Ajustes posibles: permitir que `MEMBER` edite cualquier prospecto de la organización.

---

## 8. Modelo de datos

### 8.1 Convenciones

- IDs `String @id @default(cuid())` para dominio; Better Auth genera los suyos.
- `createdAt`/`updatedAt` en todas las tablas de dominio.
- Nombres de tabla en `snake_case` con `@@map`.
- Enums de Prisma para estados y roles.
- Borrado físico en MVP con auditoría previa; sin soft delete generalizado.
- `Subscription` existe como preparación; **no se implementa facturación**.
- Better Auth CLI genera `User`, `Session`, `Account`, `Verification` (y `RateLimit` si se habilita). Se revisan y extienden; no se escriben a mano a ciegas.

### 8.2 Enums

```prisma
enum Role {
  OWNER
  ADMIN
  MEMBER
}

enum LeadStatus {
  NEW
  CONTACTED
  INTERESTED
  WON
  LOST
}

enum TaskStatus {
  TODO
  IN_PROGRESS
  DONE
  CANCELLED
}

enum TaskPriority {
  LOW
  MEDIUM
  HIGH
  URGENT
}

enum ActivityType {
  NOTE
  CALL
  EMAIL
  MEETING
  STATUS_CHANGE
  TASK_COMPLETED
}

enum SubscriptionPlan {
  FREE
  PRO
  TEAM
  ENTERPRISE
}

enum SubscriptionStatus {
  ACTIVE
  TRIALING
  PAST_DUE
  CANCELED
}
```

`locale` se guarda como `String` validado por Zod (`es`/`en`) para no acoplar el esquema de Better Auth a enums.

### 8.3 Esquema propuesto (resumen)

```prisma
model User {
  id            String   @id
  name          String
  email         String   @unique
  emailVerified Boolean  @default(false)
  image         String?
  locale        String   @default("es")
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  sessions      Session[]
  accounts      Account[]
  memberships   Membership[]
  ownedLeads    Lead[]     @relation("LeadOwner")
  assignedTasks Task[]     @relation("TaskAssignee")
  createdTasks  Task[]     @relation("TaskCreator")
  activities    Activity[]
  auditLogs     AuditLog[]

  @@map("user")
}

model Session {
  id                   String   @id
  expiresAt            DateTime
  token                String   @unique
  createdAt            DateTime @default(now())
  updatedAt            DateTime @updatedAt
  ipAddress            String?
  userAgent            String?
  userId               String
  activeOrganizationId String?

  user               User          @relation(fields: [userId], references: [id], onDelete: Cascade)
  activeOrganization Organization? @relation("ActiveOrganizationSessions", fields: [activeOrganizationId], references: [id], onDelete: SetNull)

  @@index([userId])
  @@map("session")
}

model Account {
  id                    String    @id
  accountId             String
  providerId            String
  userId                String
  accessToken           String?
  refreshToken          String?
  idToken               String?
  accessTokenExpiresAt  DateTime?
  refreshTokenExpiresAt DateTime?
  scope                 String?
  password              String?
  createdAt             DateTime  @default(now())
  updatedAt             DateTime  @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@map("account")
}

model Verification {
  id         String   @id
  identifier String
  value      String
  expiresAt  DateTime
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt

  @@index([identifier])
  @@map("verification")
}

model Organization {
  id        String   @id @default(cuid())
  name      String
  slug      String   @unique
  logo      String?
  locale    String   @default("es")
  timezone  String   @default("UTC")
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  memberships    Membership[]
  leads          Lead[]
  tasks          Task[]
  activities     Activity[]
  subscription   Subscription?
  auditLogs      AuditLog[]
  activeSessions Session[]     @relation("ActiveOrganizationSessions")

  @@map("organization")
}

model Membership {
  id             String   @id @default(cuid())
  userId         String
  organizationId String
  role           Role     @default(MEMBER)
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  user         User         @relation(fields: [userId], references: [id], onDelete: Cascade)
  organization Organization @relation(fields: [organizationId], references: [id], onDelete: Cascade)

  @@unique([userId, organizationId])
  @@index([organizationId, role])
  @@index([userId])
  @@map("membership")
}

model Lead {
  id             String     @id @default(cuid())
  organizationId String
  firstName      String
  lastName       String?
  email          String?
  phone          String?
  company        String?
  jobTitle       String?
  source         String?
  status         LeadStatus @default(NEW)
  ownerId        String?
  estimatedValue Decimal?   @db.Decimal(12, 2)
  currency       String     @default("USD")
  tags           String[]   @default([])
  lostReason     String?
  wonAt          DateTime?
  lostAt         DateTime?
  createdAt      DateTime   @default(now())
  updatedAt      DateTime   @updatedAt

  organization Organization @relation(fields: [organizationId], references: [id], onDelete: Cascade)
  owner        User?        @relation("LeadOwner", fields: [ownerId], references: [id], onDelete: SetNull)
  tasks        Task[]
  activities   Activity[]

  @@index([organizationId, status])
  @@index([organizationId, createdAt])
  @@index([organizationId, ownerId])
  @@index([organizationId, email])
  @@index([organizationId, company])
  @@map("lead")
}

model Task {
  id             String       @id @default(cuid())
  organizationId String
  title          String
  description    String?
  status         TaskStatus   @default(TODO)
  priority       TaskPriority @default(MEDIUM)
  dueDate        DateTime?
  completedAt    DateTime?
  assigneeId     String?
  leadId         String?
  createdById    String?
  createdAt      DateTime     @default(now())
  updatedAt      DateTime     @updatedAt

  organization Organization @relation(fields: [organizationId], references: [id], onDelete: Cascade)
  assignee     User?        @relation("TaskAssignee", fields: [assigneeId], references: [id], onDelete: SetNull)
  createdBy    User?        @relation("TaskCreator", fields: [createdById], references: [id], onDelete: SetNull)
  lead         Lead?        @relation(fields: [leadId], references: [id], onDelete: SetNull)

  @@index([organizationId, status])
  @@index([organizationId, dueDate])
  @@index([organizationId, assigneeId])
  @@index([organizationId, leadId])
  @@map("task")
}

model Activity {
  id             String       @id @default(cuid())
  organizationId String
  type           ActivityType
  subject        String
  content        String?
  leadId         String?
  userId         String?
  actorName      String?
  createdAt      DateTime     @default(now())

  organization Organization @relation(fields: [organizationId], references: [id], onDelete: Cascade)
  lead         Lead?        @relation(fields: [leadId], references: [id], onDelete: SetNull)
  user         User?        @relation(fields: [userId], references: [id], onDelete: SetNull)

  @@index([organizationId, createdAt])
  @@index([organizationId, leadId])
  @@index([organizationId, userId])
  @@map("activity")
}

model Subscription {
  id                     String             @id @default(cuid())
  organizationId         String             @unique
  plan                   SubscriptionPlan   @default(FREE)
  status                 SubscriptionStatus @default(ACTIVE)
  seats                  Int                @default(1)
  currentPeriodEnd       DateTime?
  providerCustomerId     String?
  providerSubscriptionId String?
  createdAt              DateTime           @default(now())
  updatedAt              DateTime           @updatedAt

  organization Organization @relation(fields: [organizationId], references: [id], onDelete: Cascade)

  @@map("subscription")
}

model AuditLog {
  id             String   @id @default(cuid())
  organizationId String?
  actorId        String?
  action         String
  entityType     String
  entityId       String?
  metadata       Json?
  ipAddress      String?
  userAgent      String?
  createdAt      DateTime @default(now())

  organization Organization? @relation(fields: [organizationId], references: [id], onDelete: SetNull)
  actor        User?         @relation(fields: [actorId], references: [id], onDelete: SetNull)

  @@index([organizationId, createdAt])
  @@index([actorId, createdAt])
  @@index([entityType, entityId])
  @@map("audit_log")
}
```

Notas:

- `User.locale` y `Session.activeOrganizationId` se generan/ajustan con Better Auth CLI (`npx auth@1.7.29 generate`); nombres validados contra el esquema generado.
- `RateLimit` se incluye desde el inicio para el rate limiting en base de datos de Better Auth.
- Añadir en migración SQL un índice único parcial:

```sql
CREATE UNIQUE INDEX one_owner_per_org
ON "membership" ("organizationId")
WHERE role = 'OWNER';
```

- `Subscription` se crea en la misma transacción que la organización (`FREE`, `ACTIVE`, 1 asiento).
- `Activity.actorName` conserva contexto si el usuario es eliminado.
- `AuditLog.organizationId` usa `SetNull` para conservar auditoría tras borrar una organización; `metadata` incluye un snapshot mínimo (nombre de organización, email de actor si aplica) sin secretos.

### 8.4 Índices y rendimiento

- Todos los listados y reportes filtran por `organizationId`; los índices compuestos empiezan por esa columna.
- Búsqueda de prospectos: `ILIKE` con debounce y límite; si el volumen lo exige, evaluar `pg_trgm` y índice GIN en Fase 10.
- Tareas vencidas: índice `(organizationId, status, dueDate)`.
- Actividades recientes: índice `(organizationId, createdAt)`.
- Evitar `include` profundos; seleccionar campos necesarios.
- Paginación server-side, máximo 100 por página, default 25.

### 8.5 Borrado y cascadas

| Entidad      | Comportamiento                                                                                                                                                     |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Organización | Borrado físico con confirmación por nombre; cascada a membresías, prospectos, tareas, actividades, suscripción; auditoría se conserva con `organizationId = NULL`. |
| Prospecto    | Borrado físico; tareas y actividades quedan con `leadId = NULL`; auditoría previa.                                                                                 |
| Tarea        | Borrado físico; auditoría previa.                                                                                                                                  |
| Actividad    | Borrado físico; auditoría previa.                                                                                                                                  |
| Usuario      | No se expone eliminación de cuenta en MVP. Si se añade, bloquear si es último owner.                                                                               |

---

## 9. Autenticación y ciclo de sesión

### 9.1 Configuración

- Better Auth con Prisma adapter, `baseURL` desde `BETTER_AUTH_URL`, secret desde `BETTER_AUTH_SECRET` (mínimo 32 caracteres).
- Email/password habilitado; proveedores sociales fuera del MVP.
- Verificación de email obligatoria antes de acceder a la app.
- Contraseña: mínimo 12, máximo 128; sin reglas de composición arbitrarias; comparar contra lista de contraseñas comunes en Fase 4 si el costo es razonable.
- Rate limiting en base de datos para login, registro, forgot/reset y reenvío de verificación.
- `trustedOrigins` limitado a producción y localhost.
- Cookies httpOnly/secure/SameSite=Lax; duración 7 días con renovación.
- Sesiones revocables; cambio/restablecimiento de contraseña revoca sesiones.

### 9.2 Flujos

| Flujo                  | Comportamiento                                                                                                       |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Registro               | Nombre, email, contraseña, locale. Crea usuario no verificado. Envía email localizado. No crea organización todavía. |
| Verificación           | Token de un solo uso, 24 h. Marca `emailVerified`. Redirige a onboarding o login.                                    |
| Login                  | Credenciales; error genérico; email no verificado ofrece reenvío; rate limit; auditoría.                             |
| Onboarding             | Crea primera organización + membresía OWNER + suscripción FREE en una transacción.                                   |
| Cambio de organización | Valida membresía, actualiza `activeOrganizationId`, invalida cachés, redirige.                                       |
| Logout                 | Revoca sesión actual; limpia cookies; auditoría.                                                                     |
| Forgot password        | Respuesta genérica siempre; email con token 1 h si existe; rate limit.                                               |
| Reset password         | Token válido y no usado; nueva contraseña; revoca sesiones; auditoría.                                               |
| Sesiones               | Listar y revocar sesiones propias en Configuración → Seguridad (MVP si el tiempo lo permite).                        |

### 9.3 Emails

- Provider abstracto: `ConsoleEmailProvider` (dev/test) y `ResendEmailProvider` (prod).
- Plantillas localizadas `es`/`en`: verificación, reset, bienvenida.
- Remitente verificado con SPF/DKIM/DMARC.
- En tests, provider de captura en memoria para extraer tokens; nunca enviar correos reales.
- Sin tokens ni enlaces sensibles en logs.

### 9.4 Auditoría de autenticación

Eventos: `AUTH_LOGIN_SUCCESS`, `AUTH_LOGIN_FAILED`, `AUTH_LOGOUT`, `AUTH_EMAIL_VERIFIED`, `AUTH_PASSWORD_RESET_REQUESTED`, `AUTH_PASSWORD_RESET_COMPLETED`. Los fallos de login no almacenan la contraseña; solo email normalizado/hash y motivo genérico.

---

## 10. Internacionalización

- Locales: `es` (default) y `en`.
- Prefijo siempre: `/es/...`, `/en/...`; `/` redirige a `/es`.
- `next-intl` con `src/i18n/routing.ts`, `request.ts`, `navigation.ts`.
- `proxy.ts` maneja locale y cookie; no sustituye la autorización del servidor.
- Persistencia: cookie `NEXT_LOCALE` + `User.locale`; el cambio de idioma actualiza ambos.
- Mensajes namespaced: `common`, `auth`, `nav`, `dashboard`, `leads`, `pipeline`, `tasks`, `activities`, `reports`, `settings`, `errors`, `validation`, `emails`.
- Fechas, números y moneda con `Intl`/next-intl; zona horaria de la organización.
- Validaciones: Zod devuelve códigos estables; la UI los traduce. No concatenar mensajes.
- Emails localizados según `User.locale`.
- Test de paridad de claves `es`/`en` en CI.
- Sin texto hardcodeado en componentes.

---

## 11. UI/UX

### 11.1 Identidad visual

Paleta:

| Token     | Valor     | Uso                                        |
| --------- | --------- | ------------------------------------------ |
| `navy`    | `#101A30` | Sidebar, superficies oscuras, texto fuerte |
| `blue`    | `#1F8BFA` | Acción primaria, foco, enlaces             |
| `teal`    | `#14B8A6` | Éxito, acentos, métricas positivas         |
| `surface` | `#F4F7FB` | Fondo de app                               |
| `slate`   | `#64748B` | Texto secundario, bordes                   |

- Tailwind v4 con `@theme` y variables CSS.
- Estilo premium/futurista: sidebar navy, tarjetas limpias, bordes suaves, sombras sutiles, microanimaciones respetuosas de `prefers-reduced-motion`.
- Contraste AA; foco visible; sin depender solo del color.
- Modo oscuro queda fuera del MVP (opcional futuro).

### 11.2 Layout

- Sidebar con: Dashboard, Prospectos, Pipeline, Tareas, Actividades, Reportes, Configuración.
- Selector de organización, selector de idioma, menú de usuario.
- Topbar con breadcrumbs, búsqueda global (MVP: búsqueda de prospectos) y acciones contextuales.
- Responsive: sidebar colapsable; drawer en móvil; tablas con vista de tarjetas; kanban con scroll horizontal o columnas apiladas.
- Atajos de teclado documentados; navegación completa por teclado.

### 11.3 Páginas y funcionalidad

| Módulo        | MVP                                                                                                                                                                      |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Auth          | Login, registro, verificación, forgot/reset, logout.                                                                                                                     |
| Onboarding    | Crear primera organización; nombre y slug automático editable.                                                                                                           |
| Dashboard     | KPIs, leads por estado, evolución, tareas próximas/vencidas, actividad reciente, empty state.                                                                            |
| Prospectos    | Tabla con búsqueda, filtros (estado, propietario, fuente, etiquetas, fecha), orden, paginación; crear, ver, editar, eliminar (según rol); detalle con timeline y tareas. |
| Pipeline      | Kanban con `NEW`, `CONTACTED`, `INTERESTED`, `WON`, `LOST`; drag-and-drop + menú "Mover a" accesible; motivo de pérdida; actividad y auditoría al cambiar estado.        |
| Tareas        | Lista/kanban simple, filtros, crear, editar, completar, eliminar, asignar, vencimientos; tareas vinculadas a prospecto.                                                  |
| Actividades   | Timeline global y por prospecto; nota, llamada, email, reunión; filtros; eliminar propias según rol.                                                                     |
| Reportes      | KPIs y gráficas por rango de fechas y propietario; export CSV con alcance de organización.                                                                               |
| Configuración | Perfil, organización, miembros y roles, seguridad/sesiones, suscripción (solo lectura), auditoría (OWNER/ADMIN).                                                         |

### 11.4 Estados obligatorios

- **Loading:** skeletons por página/tabla; botones con spinner y `disabled`.
- **Error:** error boundary con reintento; errores de formulario por campo y globales.
- **Empty:** ilustración/icono, explicación y CTA.
- **Confirmación:** eliminar organización (escribir nombre), eliminar prospecto/tarea/actividad, cambiar rol, quitar miembro.
- **Éxito:** toast y actualización de datos; optimistic UI con rollback en pipeline/tareas.
- **Permisos:** acciones no permitidas ocultas o deshabilitadas con tooltip explicativo; el servidor igualmente deniega.
- **Responsive:** probado en 360 px, 768 px, 1024 px y 1440 px.

### 11.5 Componentes base

Button, IconButton, Input, Textarea, Select, Checkbox, Switch, RadioGroup, FormField, Dialog, AlertDialog, DropdownMenu, Popover, Tooltip, Tabs, Avatar, Badge, Card, Separator, Skeleton, Table/DataTable, Pagination, EmptyState, ErrorState, Toast, PageHeader, StatCard, KanbanBoard, ActivityTimeline, DatePicker (input nativo), SearchInput, OrgSwitcher, LocaleSwitcher.

Accesibilidad: Radix, labels asociados, `aria-live` para toasts/errores, foco atrapado en modales, contraste AA, `prefers-reduced-motion`, alternativa al drag-and-drop.

---

## 12. Server Actions, validación y errores

### 12.1 Contrato

Toda mutación:

```ts
type ActionResult<T = void> =
  | { ok: true; data?: T }
  | { ok: false; code: AppErrorCode; messageKey: string; fieldErrors?: Record<string, string[]> };
```

Códigos estables: `UNAUTHENTICATED`, `FORBIDDEN`, `NOT_FOUND`, `VALIDATION_ERROR`, `CONFLICT`, `RATE_LIMITED`, `INTERNAL`.

### 12.2 Reglas

- `"use server"` solo en `actions.ts`.
- Orden: sesión → email verificado → tenant → permiso → Zod → regla de negocio → transacción → auditoría → revalidación.
- No aceptar `organizationId` en el input (excepto cambio de organización).
- No confiar en IDs de relaciones sin validar pertenencia a la organización.
- Los formularios usan RHF + Zod en cliente y el **mismo esquema** en servidor.
- Errores de servidor se registran con ID de correlación; al cliente solo código/mensaje seguro.
- `revalidatePath` tras mutaciones; si se usan tags, incluir `organizationId`.
- No cachear datos de tenant en cachés globales sin clave de organización.
- Páginas autenticadas dinámicas (usan cookies/sesión); evitar full route cache con datos de tenant.

### 12.3 Transacciones críticas

- Crear organización + membresía OWNER + suscripción FREE + auditoría.
- Cambiar estado de prospecto + actividad `STATUS_CHANGE` + auditoría.
- Cambiar rol + auditoría; transferir propiedad; quitar miembro.
- Eliminar organización + auditoría final.
- Completar tarea + actividad `TASK_COMPLETED` + auditoría.

Si la auditoría es obligatoria para la operación, va en la misma transacción. Los eventos de auth pueden ser best-effort con logging.

---

## 13. Auditoría

`AuditLog` es append-only por convención de servicio (sin update/delete expuestos). Campos: actor, organización, acción, entidad, metadata JSON, IP, user agent, fecha.

Acciones:

- Auth: login success/failed, logout, verificación, reset solicitado/completado.
- Organización: creada, actualizada, eliminada, transferida.
- Miembros: rol cambiado, miembro eliminado.
- Prospectos: creado, actualizado, eliminado, estado cambiado.
- Tareas: creada, actualizada, completada, eliminada.
- Actividades: creada, eliminada.
- Configuración: actualizada.

Metadata: diff mínimo `before`/`after` con campos relevantes; nunca contraseñas, tokens, secretos ni contenido completo de notas si contiene datos sensibles innecesarios. IP y user agent se almacenan para acciones de seguridad; documentar retención.

UI de auditoría: solo OWNER/ADMIN, paginada, filtros por acción/actor/fecha, sin edición.

---

## 14. Reportes

Métricas MVP:

- Total de prospectos; nuevos en el período.
- Prospectos por estado y valor estimado por estado.
- Tasa de conversión (`WON / (WON + LOST)` o `WON / total`, definir y mostrar fórmula).
- Valor ganado, ticket promedio, pipeline abierto.
- Tareas vencidas, completadas y pendientes.
- Actividades por tipo y por semana.
- Ranking por propietario (respetando visibilidad del rol).

Filtros: rango de fechas (zona horaria de la organización), propietario, estado, fuente. Export CSV con los mismos filtros y límite; auditado.

Implementación: agregaciones SQL (`groupBy`, `count`, `sum`, `date_trunc`) con `organizationId`; no cargar todos los registros en memoria. Gráficas con Recharts; tablas accesibles como alternativa.

---

## 15. Testing y calidad

### 15.1 Pirámide

| Nivel       | Herramienta                        | Cobertura                                                                                     |
| ----------- | ---------------------------------- | --------------------------------------------------------------------------------------------- |
| Unit        | Vitest                             | Permisos, esquemas Zod, transiciones de estado, slug, formato, utilidades.                    |
| Integración | Vitest + Testcontainers PostgreSQL | Servicios con DB real: tenant isolation, roles, transacciones, cascadas, auditoría, reportes. |
| Componentes | Testing Library + jsdom            | Formularios, tablas, kanban, estados loading/error/empty, i18n.                               |
| E2E         | Playwright                         | Auth, onboarding, CRUD, pipeline, tareas, reportes, settings, idioma, responsive, a11y.       |
| Seguridad   | Vitest integración + Playwright    | IDOR, escalada, CSRF/origin, open redirect, enumeración, tokens, export.                      |

### 15.2 Casos de seguridad obligatorios

1. Usuario A de organización 1 no puede leer/editar/eliminar prospecto, tarea, actividad, miembro ni reporte de organización 2 (incluido acceso directo por ID y export).
2. `MEMBER` no puede eliminar prospectos, gestionar miembros ni ver auditoría.
3. `ADMIN` no puede modificar/eliminar al `OWNER` ni eliminar la organización.
4. No se puede crear un segundo `OWNER`; no se puede dejar la organización sin owner.
5. Un `organizationId` enviado manualmente en el payload se ignora o se rechaza.
6. Un usuario sin membresía activa no accede a datos; se le redirige a onboarding/selector.
7. Un usuario autenticado no puede actuar sobre otra organización cambiando IDs de relaciones (owner, assignee, lead).
8. Tokens de reset/verificación: un solo uso, expiración, inválidos rechazados.
9. Rate limiting responde 429 sin filtrar existencia de cuentas.
10. `callbackUrl` externo se rechaza.

### 15.3 Base de datos de test

- Testcontainers `postgres:17-alpine` (o 18) con migraciones reales.
- Aislamiento por worker: schema o base por worker; limpieza entre tests.
- No mockear Prisma en tests de seguridad multi-tenant.
- Seed de fixtures determinista (dos organizaciones, tres roles, datos cruzados).

### 15.4 Calidad

- `npm run lint`, `npm run typecheck`, `npm run test`, `npm run test:e2e`, `npm run build`.
- Cobertura objetivo: 80% en `services`/`lib`; 100% de la matriz de permisos y guardas de tenant.
- CI en GitHub Actions: lint, typecheck, unit, integración con Postgres, build, E2E.
- `npm audit` y actualización controlada de dependencias.
- Prettier + ESLint; opcional Husky/lint-staged/commitlint.
- Revisión de accesibilidad con axe en páginas clave.
- Revisión manual de responsive y teclado.

---

## 16. Variables de entorno

`.env.example` (sin secretos reales):

```dotenv
NODE_ENV=development
BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:3000
BETTER_AUTH_SECRET=replace-with-at-least-32-random-characters

# Runtime: conexión pooled
DATABASE_URL=postgresql://user:password@host:5432/nexora?sslmode=require
# Migraciones: conexión directa
DIRECT_URL=postgresql://user:password@host:5432/nexora?sslmode=require

EMAIL_PROVIDER=console
EMAIL_FROM="NEXORA Flow <no-reply@nexoratechnologies.com>"
RESEND_API_KEY=

# Solo desarrollo/preview; nunca en producción
SEED_DEMO=false
```

Reglas:

- `src/lib/env.ts` valida con Zod al arranque; falla rápido.
- `BETTER_AUTH_SECRET` mínimo 32 caracteres.
- `RESEND_API_KEY` obligatorio solo si `EMAIL_PROVIDER=resend`.
- `DATABASE_URL` pooled en runtime; `DIRECT_URL` para CLI/migraciones.
- `.env*` ignorado; solo `.env.example` versionado.
- Secretos en Vercel/GitHub, nunca en el repo.
- `NEXT_PUBLIC_*` solo para valores públicos.

---

## 17. Despliegue y operación

### 17.1 Topología

- **GitHub:** repositorio privado, rama `main` protegida, PRs con CI.
- **Vercel:** proyecto con Node 22.x, dominio `app.nexoratechnologies.com`.
- **PostgreSQL:** Neon recomendado (pooled + direct), alternativa Supabase u otro PostgreSQL administrado.
- **Email:** Resend con dominio verificado.

### 17.2 Ambientes

| Ambiente   | App                          | DB                        | Email                 | Datos                                  |
| ---------- | ---------------------------- | ------------------------- | --------------------- | -------------------------------------- |
| Local      | `localhost:3000`             | Docker PostgreSQL         | Consola               | Seed demo opcional                     |
| Preview    | URL de Vercel                | Rama/base Neon de preview | Consola o Resend test | Seed demo opcional, nunca datos reales |
| Producción | `app.nexoratechnologies.com` | Neon producción           | Resend                | Datos reales; sin seed demo            |

### 17.3 Pipeline de despliegue

1. PR → CI (lint, typecheck, unit, integration, build, E2E).
2. Merge a `main` → job de migraciones `prisma migrate deploy` contra DB de producción (con aprobación/entorno protegido).
3. Deploy de Vercel tras migración exitosa.
4. Smoke test: `/api/health`, login, dashboard, cambio de organización.
5. Rollback: redeploy de la versión anterior; migraciones con estrategia backward-compatible (expand/contract).

No ejecutar migraciones en el build de Vercel (evita carreras entre builds). Alternativa MVP: migración manual documentada antes del deploy.

### 17.4 Operación

- Backups/PITR del proveedor; probar restauración.
- Alertas de errores 5xx y latencia (Vercel; Sentry opcional futuro).
- Logs sin PII/secretos; ID de correlación.
- Rotación de secretos documentada.
- Revisión de rate limits y conexiones del pool.
- Runbook: incidentes, restauración, revocación de sesiones, rotación de claves.
- Política de retención de datos y GDPR: minimización, exportación/borrado futuro, DPA con proveedores, región de datos si se requiere. Documentar en Fase 11.

### 17.5 Salud

`GET /api/health` responde `{ status: "ok", timestamp }` sin detalles sensibles. Opcional: ping a DB con timeout corto en un endpoint separado protegido.

---

## 18. Plan por fases (11 fases)

| Fase                            | Objetivo                                                                                                                                                                              | Gate de salida                                                            |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| **1. Auditoría y arquitectura** | Entorno, versiones, riesgos, arquitectura, modelo, plan.                                                                                                                              | Documentos aprobados; sin instalar nada.                                  |
| **2. Bootstrap**                | Mover repo fuera de OneDrive, Git, `package.json`, dependencias exactas, configs (TS, Next, Tailwind, ESLint, Prettier, Vitest, Playwright), env, estructura, README, `.env.example`. | `lint`, `typecheck`, `build`, `test` verdes; app mínima arranca.          |
| **3. Datos y esquema**          | Docker PostgreSQL, Prisma 7, `prisma.config.ts`, esquema, migraciones, Better Auth schema, seed idempotente, cliente generado.                                                        | Migraciones limpias; seed; generate; test de conexión.                    |
| **4. Auth, i18n y shell**       | Better Auth, emails dev, rate limit, login/registro/verificación/reset, next-intl, layout base, headers, rutas protegidas.                                                            | E2E de auth con provider de captura; idioma; headers; sin acceso anónimo. |
| **5. Organizaciones y roles**   | Onboarding, organizaciones, selector, membresías, matriz de permisos, `TenantContext`, auditoría base, settings de organización/miembros.                                             | Tests cruzados y de roles; owner único; transferencia.                    |
| **6. Dashboard**                | KPIs, gráficas, tareas próximas, actividad reciente, empty states, responsive.                                                                                                        | Datos reales del seed; métricas correctas; responsive.                    |
| **7. Prospectos**               | CRUD, búsqueda, filtros, orden, paginación, detalle, timeline, validación, auditoría.                                                                                                 | CRUD completo; aislamiento; permisos; empty/error/loading.                |
| **8. Pipeline**                 | Kanban 5 estados, drag-and-drop + alternativa accesible, transiciones, WON/LOST, motivo, actividad/auditoría.                                                                         | Transiciones correctas; teclado; persistencia; tests.                     |
| **9. Tareas y actividades**     | CRUD tareas, asignación, vencimientos, completar; timeline de actividades global y por prospecto.                                                                                     | CRUD; filtros; permisos; auditoría; responsive.                           |
| **10. Reportes y settings**     | Reportes con filtros y CSV; perfil, seguridad, suscripción lectura, auditoría UI; pulido de settings.                                                                                 | Métricas verificadas; CSV con alcance; settings funcionales.              |
| **11. Calidad y despliegue**    | Suite completa, seguridad, a11y, rendimiento, Neon, Vercel, dominio, migraciones, runbook, README final.                                                                              | Todo verde; smoke productivo; sin secretos; rollback documentado.         |

Cada fase termina con verificación ejecutada. No se avanza sin gate.

---

## 19. Fuera del MVP (backlog)

- Facturación real (Stripe), planes y límites.
- Invitaciones por email y enlaces de equipo.
- Roles personalizados y permisos granulares.
- MFA/SSO/SAML.
- Importación de CSV/contactos y sincronización de email/calendario.
- Carga de archivos/logos, avatares.
- Notificaciones en tiempo real, websockets, email digests.
- Automatizaciones/workflows y webhooks.
- API pública versionada, tokens y scopes.
- App móvil.
- IA (resumen de prospectos, scoring, email drafting).
- Soft delete, papelera y restauración.
- Multi-idioma adicional, RTL.
- Modo oscuro.
- RLS PostgreSQL.
- Analítica avanzada y exportaciones programadas.

Todo lo anterior se implementará solo con aprobación y fases propias; no se simulará en el MVP.

---

## 20. Aprobación requerida

Aprobar o ajustar:

1. Mover el repositorio a `C:\Users\andy1\Dev\Nexora` antes de Fase 2.
2. Better Auth 1.7.29 + dominio propio de organizaciones/roles.
3. PostgreSQL administrado: Neon (recomendado) u otro; Docker local.
4. Email: Resend en producción; consola en desarrollo.
5. Matriz de permisos de la sección 7.
6. Dependencias UI (Radix, Tailwind, Lucide, Sonner, RHF, dnd-kit, Recharts).
7. i18n con prefijo siempre y default `es`.
8. npm, versiones exactas, Node 22.x.
9. Fases y gates de la sección 18.

Con la aprobación se inicia la **Fase 2 (Bootstrap)**. Hasta entonces no se instalan dependencias ni se modifica nada fuera de `docs/`.
