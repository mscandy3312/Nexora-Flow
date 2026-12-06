import "server-only";

import { Resend } from "resend";

import { getEnv } from "@/lib/env";

type EmailMessage = {
  to: string;
  subject: string;
  html: string;
  text: string;
};

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function emailLayout({
  title,
  intro,
  actionLabel,
  actionUrl,
  footer,
}: {
  title: string;
  intro: string;
  actionLabel?: string;
  actionUrl?: string;
  footer?: string;
}): string {
  const action =
    actionLabel && actionUrl
      ? `<p style="margin:28px 0"><a href="${escapeHtml(actionUrl)}" style="display:inline-block;border-radius:12px;background:#1f8bfa;color:#ffffff;font-weight:700;padding:13px 22px;text-decoration:none">${escapeHtml(actionLabel)}</a></p>
         <p style="font-size:13px;color:#64748b;word-break:break-all">${escapeHtml(actionUrl)}</p>`
      : "";

  return `<!doctype html>
<html lang="es">
  <body style="margin:0;background:#f4f7fb;font-family:Arial,Helvetica,sans-serif;color:#0b1426">
    <div style="max-width:560px;margin:32px auto;background:#ffffff;border:1px solid #e3e9f2;border-radius:20px;padding:36px">
      <div style="font-size:13px;font-weight:800;letter-spacing:.18em;color:#1f8bfa;text-transform:uppercase">NEXORA Flow</div>
      <h1 style="font-size:26px;line-height:1.2;margin:18px 0 12px">${escapeHtml(title)}</h1>
      <p style="font-size:15px;line-height:1.65;color:#5f6f88;margin:0">${escapeHtml(intro)}</p>
      ${action}
      <p style="font-size:13px;line-height:1.6;color:#94a3b8;margin:28px 0 0">Si no solicitaste este correo, puedes ignorarlo.</p>
      <p style="font-size:12px;color:#94a3b8;margin:20px 0 0">${escapeHtml(footer ?? "NEXORA Technologies")}</p>
    </div>
  </body>
</html>`;
}

export async function sendEmail({ to, subject, html, text }: EmailMessage): Promise<void> {
  const env = getEnv();

  if (env.EMAIL_PROVIDER === "console") {
    console.info(`[email] To: ${to}`);
    console.info(`[email] Subject: ${subject}`);
    console.info(`[email] ${text}`);
    return;
  }

  if (!env.RESEND_API_KEY) {
    throw new Error("RESEND_API_KEY is required when EMAIL_PROVIDER=resend");
  }

  const resend = new Resend(env.RESEND_API_KEY);
  const { error } = await resend.emails.send({
    from: env.EMAIL_FROM,
    to,
    subject,
    html,
    text,
  });

  if (error) {
    throw new Error(`Resend error: ${error.message}`);
  }
}
