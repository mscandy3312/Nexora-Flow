# NEXORA Flow — Fase 2: Bootstrap

**Fecha:** 2026-12-03
**Estado:** Fase 2 completada. Gate técnico en verde.
**Alcance:** repositorio, toolchain, dependencias exactas, configuración, app mínima y pruebas de humo. Sin funcionalidad de negocio, sin base de datos y sin secretos.

---

## 1. Repositorio

- Nueva ruta: `C:\Users\andy1\Dev\Nexora` (fuera de OneDrive).
- `git init` ejecutado. Identidad Git existente: `mscandy3312 <jcarlos61200@gmail.com>`.
- No se creó ningún commit; el usuario decide cuándo versionar.
- La carpeta antigua de OneDrive quedó vacía y bloqueada por un proceso; puede eliminarse manualmente. Todo el contenido vive en la nueva ruta.

## 2. Entorno

| Elemento            | Versión    |
| ------------------- | ---------- |
| Node.js             | `v22.19.0` |
| npm                 | `10.9.3`   |
| Next.js             | `16.5.0`   |
| TypeScript          | `5.9.3`    |
| Prisma CLI / Client | `7.10.1`   |
| Better Auth         | `1.7.29`   |
| Tailwind CSS        | `4.3.5`    |
| Vitest              | `5.1.2`    |
| Playwright          | `1.65.2`   |

## 3. Desviaciones respecto a Fase 1

Dos paquetes de desarrollo se fijaron a versiones anteriores por la versión de Node `22.19.0`:

| Paquete                      |   Fase 1 | Instalado | Motivo                         |
| ---------------------------- | -------: | --------: | ------------------------------ |
| `jsdom`                      | `31.0.1` |  `29.0.0` | `31.x` exige Node `^22.22.2`.  |
| `@testcontainers/postgresql` | `12.2.2` | `11.14.0` | `12.2.x` exige Node `>=22.22`. |

No afectan al runtime de producción. Si se actualiza Node a `>=22.22`, se pueden subir ambas versiones en una fase posterior.

Se añadió un `override` de npm para `@prisma/config`:

```json
"overrides": {
  "@prisma/config": {
    "effect": "3.22.6"
  }
}
```

Motivo: Prisma 7.10.1 fija `effect@3.20.0`, afectado por una vulnerabilidad ReDoS (`GHSA-7589-6fvf-x4pw`). `3.22.6` está fuera del rango vulnerable y es compatible con la serie 3.x. Se validará con `prisma generate` en la Fase 3; si hubiera incompatibilidad, se revertirá y se documentará.

## 4. Dependencias instaladas

Producción (versiones exactas): Next 16.5.0, React 19.3.1, React DOM 19.3.1, Prisma Client 7.10.1, adaptador PG 7.10.1, `pg` 8.23.1, Better Auth 1.7.29, adaptador Prisma de Better Auth 1.7.29, Zod 4.6.7, next-intl 4.16.3, React Hook Form 7.92.0, resolvers 7.0.10, Radix UI, CVA, clsx, tailwind-merge, Lucide, Sonner, date-fns, dnd-kit, Recharts, Resend, `server-only`.

Desarrollo: TypeScript 5.9.3, Tailwind 4.3.5 + PostCSS, ESLint 9.39.5 + `eslint-config-next` 16.5.0 + `eslint-config-prettier`, Prettier 3.10.2 + plugin Tailwind, Vitest 5.1.2 + cobertura, Testing Library, jsdom 29.0.0, Playwright 1.65.2 + axe, Testcontainers PostgreSQL 11.14.0, Prisma CLI 7.10.1, `tsx`, `dotenv`, tipos.

## 5. Configuración creada

- `package.json` con `"type": "module"`, Node `>=22.12 <23`, scripts y versiones exactas.
- `.npmrc` con `save-exact=true` y `engine-strict=true`.
- `.nvmrc` con `22.19.0`.
- `tsconfig.json` estricto, alias `@/*`, plugin Next. Next ajustó `jsx` a `react-jsx` durante el build.
- `next.config.ts` con Turbopack root explícito y `serverExternalPackages` para Prisma/pg.
- `postcss.config.mjs` con `@tailwindcss/postcss`.
- `eslint.config.mjs` flat config con Next Core Web Vitals, TypeScript, Prettier y reglas de imports/tipos.
- `.prettierrc` + `.prettierignore`.
- `vitest.config.ts` con React, jsdom, aliases nativos de Vite 8 y cobertura.
- `playwright.config.ts` con Chromium, servidor de desarrollo y trazas.
- `.env.example`, `.gitignore`, `.editorconfig`.
- `src/app/globals.css` con tokens de marca (`navy`, `blue`, `teal`, `surface`, `slate`).
- `src/app/layout.tsx` y `src/app/page.tsx` con una Landing de bootstrap honesta (controles deshabilitados, sin datos falsos).
- `src/components/ui/button.tsx` con CVA + Radix Slot.
- `src/lib/utils.ts` (`cn`) y `src/lib/env.ts` (validación Zod server-only, lazy).
- `tests/setup.ts`, `tests/unit/utils.test.ts`, `tests/e2e/home.spec.ts`.

## 6. Gate ejecutado

| Comando                                   | Resultado                                 |
| ----------------------------------------- | ----------------------------------------- |
| `npm run format:check`                    | ✅                                        |
| `npm run lint`                            | ✅                                        |
| `npm run typecheck`                       | ✅                                        |
| `npm test`                                | ✅ 1 archivo, 3 tests                     |
| `npm run test:e2e`                        | ✅ 1 test Chromium                        |
| `npm run build`                           | ✅ Next 16.5.0, rutas `/` y `/_not-found` |
| `npm audit --omit=dev --audit-level=high` | ✅ 0 vulnerabilidades de producción       |

Chromium de Playwright instalado localmente en `C:\Users\andy1\AppData\Local\ms-playwright` (no se versiona).

## 7. Auditoría de dependencias

- Producción: **0 vulnerabilidades**.
- Desarrollo: 9 vulnerabilidades moderadas, todas transitivas de `testcontainers@11.14.0` (`archiver`, `dockerode`, `glob`, `minimatch`, `uuid`, etc.). Son de herramientas de test, no del runtime.
- La corrección automática propone Testcontainers 12.2.2, que exige Node `>=22.22`.
- Decisión: mantener Node 22.19 y Testcontainers 11.14 durante el MVP; revisar al actualizar Node. No usar imágenes de contenedor no confiables.

## 8. Pendientes antes de Fase 3

1. Iniciar Docker Desktop y verificar `docker info`.
2. Decidir si se actualiza Node a `>=22.22` (opcional; permitiría jsdom 31 y Testcontainers 12.2.2).
3. Crear el esquema Prisma 7, migraciones, Better Auth schema y seed.
4. Validar `prisma generate` con el override de `effect`.

## 9. Seguridad

- No existe `.env` real; solo `.env.example` con placeholders.
- No se creó base de datos ni credenciales.
- No se expusieron secretos en logs.
- El repositorio está fuera de OneDrive.
- No se ha creado commit; revisar antes de versionar.
