# NEXORA Flow — Fase 1: Auditoría y arquitectura

**Fecha:** 2026-12-03
**Estado:** Fase 1 completada. Sin instalación de dependencias, sin creación de repositorio, sin cambios en producción.
**Alcance:** inspección del entorno, verificación de versiones estables/compatibilidad, riesgos y plan. La arquitectura y el modelo de datos se detallan en `docs/ARCHITECTURE.md`.

---

## 1. Resumen ejecutivo

El directorio de trabajo está **vacío** y **no es un repositorio Git**. No existe `package.json`, `prisma/`, `src/`, `.env` ni documentación previa. Se parte de cero.

El entorno local es compatible con el stack propuesto, con una excepción importante: **el proyecto está dentro de OneDrive**, lo que puede provocar bloqueos de archivos, conflictos de sincronización y degradación con `node_modules`, `.next`, Prisma y Docker. Se recomienda moverlo fuera de OneDrive antes de la Fase 2.

Decisiones técnicas clave:

1. **Fijar Prisma 7.10.1** (no 8.0.0-rc.39). Prisma 8 es release candidate, y el adaptador de Better Auth todavía no lo soporta.
2. **Fijar TypeScript 5.9.3** (no 7.0.2). `eslint-config-next@16.5.0` declara compatibilidad con TypeScript `<6.1.0`, y Prisma 7 recomienda 5.9.x.
3. **Better Auth 1.7.29** para identidad y sesiones, con capa propia de organizaciones, membresías y permisos.
4. **npm** como gestor de paquetes (ya disponible); versiones exactas + lockfile.
5. **PostgreSQL 17/18 local vía Docker** y proveedor administrado para producción (recomendado: Neon).

---

## 2. Entorno inspeccionado

| Elemento             | Resultado                                  | Implicación                                                         |
| -------------------- | ------------------------------------------ | ------------------------------------------------------------------- |
| Sistema              | Windows, PowerShell 5.1                    | Scripts compatibles con Windows; documentar comandos PowerShell.    |
| Directorio           | `C:\Users\andy1\OneDrive\Desktop\Nexora`   | **Riesgo**: ruta dentro de OneDrive.                                |
| Contenido            | Vacío                                      | Proyecto greenfield.                                                |
| Git                  | `git 2.51.0.windows.1`; no hay repositorio | Crear repo en Fase 2.                                               |
| Node.js              | `v22.19.0`                                 | Cumple Next 16, Prisma 7 y Vitest 5.                                |
| npm                  | `10.9.3`                                   | Suficiente para el proyecto.                                        |
| pnpm / yarn          | No instalados                              | No se requieren.                                                    |
| Docker CLI           | `28.4.0`                                   | **Daemon no está corriendo**. Necesario para PostgreSQL local/test. |
| psql / pg_dump       | No instalados                              | Usar contenedor PostgreSQL o cliente del contenedor.                |
| `gh` / `vercel` CLI  | No instalados                              | Se pueden instalar después o usar GitHub/Vercel vía web.            |
| Identidad Git global | Configurada                                | Verificar que sea la identidad correcta antes del primer commit.    |

### Riesgo de OneDrive (alto)

OneDrive sincroniza y bloquea archivos. Esto afecta especialmente a:

- `node_modules/` (decenas de miles de archivos).
- `.next/` y cachés de compilación.
- `prisma/migrations/` y bases de datos locales.
- Archivos bloqueados por Docker/Dev Tools.

**Recomendación:** mover el proyecto a `C:\Users\andy1\Dev\Nexora` antes de instalar dependencias. Si se mantiene en OneDrive, excluir explícitamente `node_modules`, `.next`, `.turbo`, `.env*`, `*.db` y la carpeta de datos de Docker, asumiendo riesgo residual.

---

## 3. Versiones verificadas

Las versiones se consultaron con `npm view` (solo lectura). No se instaló nada.

### 3.1 Núcleo

| Paquete                |   Versión propuesta | Justificación / comprobación                                                       |
| ---------------------- | ------------------: | ---------------------------------------------------------------------------------- |
| `next`                 |            `16.5.0` | Última estable. Requiere Node `>=20.9.0`; React 19.                                |
| `react` / `react-dom`  |            `19.3.1` | Compatible con Next 16 y el resto del stack.                                       |
| `typescript`           |             `5.9.3` | **No usar 7.0.2**: `eslint-config-next` exige `<6.1.0`; Prisma 7 recomienda 5.9.x. |
| Node.js                | `22.19.0` (entorno) | Prisma 7 exige `^20.19                                                             |     | ^22.12 |     | >=24`; Vitest 5 exige `^22.12`. |
| `tailwindcss`          |             `4.3.5` | Tailwind v4 (CSS-first).                                                           |
| `@tailwindcss/postcss` |             `4.3.5` | Integración oficial con Next.                                                      |

### 3.2 Datos, autenticación y validación

| Paquete                       | Versión propuesta | Justificación / comprobación                                   |
| ----------------------------- | ----------------: | -------------------------------------------------------------- |
| `prisma`                      |          `7.10.1` | Estable. **No usar 8.0.0-rc.39** (RC).                         |
| `@prisma/client`              |          `7.10.1` | Debe coincidir exactamente con el CLI.                         |
| `@prisma/adapter-pg`          |          `7.10.1` | Prisma 7 exige driver adapter.                                 |
| `pg`                          |          `8.23.1` | Driver PostgreSQL usado por el adapter.                        |
| `better-auth`                 |          `1.7.29` | Estable; soporta Next 16 y Prisma 7.                           |
| `@better-auth/prisma-adapter` |          `1.7.29` | Adaptador oficial; Better Auth ya lo incluye como dependencia. |
| `@better-auth/core`           |          `1.7.29` | Peer requerido por el adaptador.                               |
| `@better-auth/utils`          |           `0.5.1` | Peer requerido por el adaptador.                               |
| `zod`                         |           `4.6.7` | Compatible con `better-auth` (peer `^4.5.4`).                  |
| `dotenv`                      |         `18.0.10` | Prisma 7 no carga `.env` por sí solo.                          |

**Notas críticas de Prisma 7:**

- Requiere `"type": "module"` en `package.json` y configuración TS ESM.
- El generator debe ser `prisma-client` con `output` obligatorio (no `prisma-client-js`).
- El cliente se importa desde la ruta generada, no desde `@prisma/client`.
- Requiere driver adapter (`PrismaPg`).
- La configuración del CLI vive en `prisma.config.ts` (o `prisma7.config.ts`).
- El seed ya no se ejecuta automáticamente; se invoca con `prisma db seed`.
- `prisma migrate dev` y `db push` ya no ejecutan `prisma generate`.

### 3.3 Internacionalización, UI y formularios

| Paquete                    | Versión propuesta | Justificación / comprobación                  |
| -------------------------- | ----------------: | --------------------------------------------- |
| `next-intl`                |          `4.16.3` | Peer soporta Next 16 y React 19.              |
| `lucide-react`             |          `1.87.0` | Iconografía; peer React 19.                   |
| `clsx`                     |           `2.1.1` | Composición de clases.                        |
| `tailwind-merge`           |           `3.7.3` | Resolución de conflictos Tailwind.            |
| `class-variance-authority` |           `0.7.1` | Variantes de componentes.                     |
| `sonner`                   |           `2.0.8` | Toasts; peer React 19.                        |
| `react-hook-form`          |          `7.92.0` | Formularios; peer React 19.                   |
| `@hookform/resolvers`      |          `7.0.10` | Integración con Zod.                          |
| `date-fns`                 |           `4.4.0` | Fechas y cálculos.                            |
| `@dnd-kit/core`            |           `6.3.1` | Drag-and-drop accesible para pipeline.        |
| `@dnd-kit/sortable`        |          `10.0.0` | Ordenación; requiere core `^6.3.0`.           |
| `recharts`                 |          `3.11.3` | Gráficas; peer React 19. Requiere `react-is`. |
| `react-is`                 |          `19.3.1` | Peer de Recharts.                             |
| `resend`                   |          `6.41.0` | Email transaccional para producción.          |

Radix UI (primitivas accesibles) propuesto:

| Paquete                         |  Versión |
| ------------------------------- | -------: |
| `@radix-ui/react-dialog`        |  `1.3.1` |
| `@radix-ui/react-alert-dialog`  |  `1.2.1` |
| `@radix-ui/react-dropdown-menu` |  `2.2.1` |
| `@radix-ui/react-select`        |  `2.4.1` |
| `@radix-ui/react-tooltip`       |  `1.4.1` |
| `@radix-ui/react-popover`       |  `1.3.1` |
| `@radix-ui/react-checkbox`      |  `1.4.1` |
| `@radix-ui/react-avatar`        |  `1.3.1` |
| `@radix-ui/react-tabs`          |  `1.2.1` |
| `@radix-ui/react-switch`        |  `1.4.1` |
| `@radix-ui/react-label`         | `2.1.17` |
| `@radix-ui/react-slot`          |  `1.5.0` |
| `@radix-ui/react-separator`     |  `1.2.0` |
| `@radix-ui/react-scroll-area`   |  `1.4.0` |
| `@radix-ui/react-progress`      |  `1.2.1` |
| `@radix-ui/react-radio-group`   |  `1.5.1` |
| `@radix-ui/react-collapsible`   |  `1.2.1` |

### 3.4 Testing y calidad

| Paquete                       | Versión propuesta | Justificación / comprobación                                                                         |
| ----------------------------- | ----------------: | ---------------------------------------------------------------------------------------------------- |
| `vitest`                      |           `5.1.2` | Última estable; Node `^22.12`.                                                                       |
| `@vitest/coverage-v8`         |           `5.1.2` | Debe coincidir con Vitest.                                                                           |
| `@testing-library/react`      |          `16.3.3` | React 19.                                                                                            |
| `@testing-library/dom`        |          `10.4.2` | Peer requerido.                                                                                      |
| `@testing-library/jest-dom`   |           `8.0.0` | Matchers DOM.                                                                                        |
| `@testing-library/user-event` |         `14.6.14` | Interacciones realistas.                                                                             |
| `jsdom`                       |          `29.0.0` | Entorno DOM para unit tests. `31.x` exige Node `^22.22.2`; 29.x es compatible con Node 22.19.        |
| `@playwright/test`            |          `1.65.2` | E2E.                                                                                                 |
| `@testcontainers/postgresql`  |         `11.14.0` | PostgreSQL real para integración. `12.2.2` exige Node `>=22.22`; 11.14 es compatible con Node 22.19. |
| `eslint`                      |          `9.39.5` | Última 9.x; se evita 10 para reducir riesgo de plugins.                                              |
| `eslint-config-next`          |          `16.5.0` | Debe coincidir con Next.                                                                             |
| `eslint-plugin-jsx-a11y`      |          `6.10.2` | Accesibilidad.                                                                                       |
| `prettier`                    |          `3.10.2` | Formato.                                                                                             |
| `prettier-plugin-tailwindcss` |           `0.8.1` | Orden de clases.                                                                                     |
| `tsx`                         |         `4.23.15` | Ejecutar seed/config TS.                                                                             |
| `@types/node`                 |         `22.20.7` | Alinear con Node 22, no con 26.                                                                      |
| `@types/react`                |          `19.3.3` | React 19.                                                                                            |
| `@types/react-dom`            |          `19.3.0` | React 19.                                                                                            |
| `server-only`                 |           `0.0.1` | Proteger módulos de servidor.                                                                        |
| `@axe-core/playwright`        |          `4.14.1` | Auditoría a11y en E2E (opcional).                                                                    |

Husky/lint-staged/commitlint quedan como **opcionales** para Fase 2; no son necesarios para el MVP funcional.

---

## 4. Matriz de compatibilidad

| Combinación                                  | Estado           | Evidencia                                            |
| -------------------------------------------- | ---------------- | ---------------------------------------------------- |
| Node 22.19 + Next 16.5.0                     | OK               | Next exige `>=20.9.0`.                               |
| Node 22.19 + Prisma 7.10.1                   | OK               | Prisma exige `^20.19                                 |     | ^22.12 |     | >=24`.                                                   |
| Node 22.19 + Vitest 5.1.2                    | OK               | Vitest exige `^22.12`.                               |
| React 19.3.1 + Next 16.5.0                   | OK               | Peer de Next acepta `^19.0.0`.                       |
| TypeScript 5.9.3 + eslint-config-next 16.5.0 | OK               | Peer `>=4.8.4 <6.1.0`.                               |
| TypeScript 7.0.2 + eslint-config-next 16.5.0 | **Incompatible** | Peer excluye `>=6.1.0`.                              |
| Prisma 7.10.1 + Better Auth 1.7.29           | OK               | Better Auth peer `prisma ^7.0.0`; adaptador oficial. |
| Prisma 8 RC + Better Auth                    | **No soportado** | El adaptador declara Prisma 8 no soportado aún.      |
| Next 16.5.0 + Better Auth 1.7.29             | OK               | Peer `next ^14                                       |     | ^15    |     | ^16`; integración documentada para Next 16 (`proxy.ts`). |
| Next 16.5.0 + next-intl 4.16.3               | OK               | Peer `next ^16.0.0`; React `^19`.                    |
| Tailwind 4.3.5 + Next 16                     | OK               | Integración vía `@tailwindcss/postcss`.              |
| Recharts 3.11.3 + React 19                   | OK               | Peer `^19.0.0`; requiere `react-is`.                 |

---

## 5. Riesgos técnicos y mitigaciones

| #   | Riesgo                                                           | Severidad | Mitigación                                                                                                 |
| --- | ---------------------------------------------------------------- | --------- | ---------------------------------------------------------------------------------------------------------- |
| R1  | Proyecto dentro de OneDrive                                      | Alta      | Mover a `C:\Users\andy1\Dev\Nexora` antes de instalar.                                                     |
| R2  | Docker daemon apagado                                            | Media     | Iniciar Docker Desktop antes de Fase 3; validar `docker info`.                                             |
| R3  | Prisma 7 introdujo cambios mayores (ESM, adapters, config, seed) | Alta      | Fijar 7.10.1, seguir guía oficial, smoke test en Fase 3.                                                   |
| R4  | Prisma 8 RC disponible y `latest` apunta a RC                    | Alta      | Instalar versiones exactas `7.10.1`; nunca `@latest` para Prisma.                                          |
| R5  | TypeScript 7 rompe `eslint-config-next`                          | Alta      | Fijar `5.9.3`.                                                                                             |
| R6  | Better Auth relativamente nuevo; acoplamiento de esquema         | Media     | Usarlo solo para identidad/sesiones; organizaciones/membresías propias; generar esquema una vez y revisar. |
| R7  | Aislamiento multi-tenant defectuoso                              | Crítica   | Guard central, contexto de tenant, queries siempre con `organizationId`, pruebas de seguridad explícitas.  |
| R8  | Fuga de datos entre organizaciones por IDOR                      | Crítica   | No aceptar `organizationId` del cliente como autoridad; `where` compuesto; 404 en lugar de 403.            |
| R9  | Server Actions sin autorización                                  | Crítica   | Cada action valida sesión, membresía, rol, Zod y audita.                                                   |
| R10 | Rate limiting en serverless                                      | Media     | Usar almacenamiento de rate limit en base de datos de Better Auth + límites propios.                       |
| R11 | Agotamiento de conexiones PostgreSQL en Vercel                   | Media     | Usar URL pooled en runtime y directa para migraciones; configurar pool de `pg`.                            |
| R12 | Correos de verificación/reset no llegan                          | Media     | Proveedor abstracto; provider consola en dev y Resend en prod; SPF/DKIM/DMARC.                             |
| R13 | Enumeración de usuarios                                          | Media     | Respuestas genéricas en login/forgot password; tiempos constantes cuando sea posible.                      |
| R14 | Open redirect en `callbackUrl`                                   | Media     | Solo rutas relativas/allowlist.                                                                            |
| R15 | CSRF                                                             | Media     | SameSite, origin checks de Better Auth/Server Actions, no mutaciones por GET.                              |
| R16 | i18n incompleta o hardcodeada                                    | Media     | `messages/es.json` y `en.json`; lint de mensajes; revisión de UI.                                          |
| R17 | Datos de demo/secretos en producción                             | Alta      | Seed solo local/preview; `.env` ignorado; `.env.example` sin secretos.                                     |
| R18 | Migraciones automáticas en build concurrente                     | Media     | `prisma migrate deploy` en job controlado, no en cada build.                                               |
| R19 | CSP/headers mal configurados                                     | Media     | Configurar en Fase 4/11 y validar con Playwright/headers.                                                  |
| R20 | Alcance del MVP se expande                                       | Media     | Gate por fase; todo lo no listado va al backlog.                                                           |

---

## 6. Decisiones que requieren aprobación

Antes de iniciar la Fase 2 se necesita aprobar:

1. **Ubicación del repositorio**: mover a `C:\Users\andy1\Dev\Nexora` (recomendado) o mantener OneDrive con exclusiones.
2. **Autenticación**: Better Auth 1.7.29 para identidad/sesiones + capa propia de organizaciones/membresías/roles.
3. **Base de datos de producción**: Neon (recomendado), Supabase, Prisma Postgres u otro PostgreSQL administrado. Local/test: Docker `postgres:17-alpine` (o 18).
4. **Email**: Resend en producción y provider consola en desarrollo. Sin proveedor real, el flujo de verificación/reset queda incompleto.
5. **Matriz de permisos** propuesta en `docs/ARCHITECTURE.md` (sección 7).
6. **Dependencias de UI**: Radix + Tailwind + Lucide + Sonner + RHF + dnd-kit + Recharts.
7. **Estrategia i18n**: prefijo de locale siempre (`/es/...`, `/en/...`), default `es`.
8. **Gestor de paquetes**: npm con lockfile y versiones exactas.
9. **Node**: fijar 22.x (`.nvmrc` 22.19.0; engines `>=22.12 <23`), alineado con Vercel.

---

## 7. Criterios de salida de Fase 1

- [x] Entorno inspeccionado.
- [x] Versiones estables y compatibilidad verificadas con `npm view` (sin instalar).
- [x] Arquitectura, estructura, modelo de datos, seguridad y plan documentados.
- [x] Riesgos identificados con mitigaciones.
- [x] Ningún secreto expuesto.
- [x] Sin instalación de dependencias ni cambios en producción.
- [ ] Aprobación explícita de las decisiones de la sección 6.

**No se avanza a Fase 2 hasta recibir aprobación.**
