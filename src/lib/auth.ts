import { prismaAdapter } from "@better-auth/prisma-adapter";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";

import { prisma } from "@/lib/db";
import { emailLayout, sendEmail } from "@/lib/email";
import { getEnv } from "@/lib/env";

const env = getEnv();

export const auth = betterAuth({
  appName: "NEXORA Flow",
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  trustedOrigins: [env.BETTER_AUTH_URL],
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    requireEmailVerification: false,
    sendResetPassword: async ({ user, url }) => {
      await sendEmail({
        to: user.email,
        subject: "Restablece tu contraseña de NEXORA Flow",
        text: `Abre este enlace para restablecer tu contraseña: ${url}`,
        html: emailLayout({
          title: "Restablece tu contraseña",
          intro:
            "Recibimos una solicitud para restablecer la contraseña de tu cuenta. El enlace vence pronto.",
          actionLabel: "Crear nueva contraseña",
          actionUrl: url,
        }),
      });
    },
  },
  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user, url }) => {
      await sendEmail({
        to: user.email,
        subject: "Verifica tu correo de NEXORA Flow",
        text: `Abre este enlace para verificar tu correo: ${url}`,
        html: emailLayout({
          title: "Verifica tu correo",
          intro: "Confirma tu dirección para proteger tu cuenta y activar los recordatorios.",
          actionLabel: "Verificar correo",
          actionUrl: url,
        }),
      });
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 30,
    updateAge: 60 * 60 * 24,
    additionalFields: {
      activeOrganizationId: {
        type: "string",
        required: false,
        input: false,
      },
    },
  },
  user: {
    additionalFields: {
      locale: {
        type: "string",
        required: false,
        defaultValue: "es",
        input: true,
      },
    },
  },
  plugins: [nextCookies()],
});
