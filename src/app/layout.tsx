import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Toaster } from "sonner";

import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "NEXORA Flow · CRM multi-tenant para vender con orden",
    template: "%s | NEXORA Flow",
  },
  description:
    "Prospectos, pipeline, tareas y reportes en una sola vista. El CRM multi-tenant de NEXORA Technologies para equipos que venden conocimiento.",
  applicationName: "NEXORA Flow",
  authors: [{ name: "NEXORA Technologies" }],
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "NEXORA Flow · CRM multi-tenant para vender con orden",
    description:
      "Prospectos, pipeline, tareas y reportes en una sola vista. El CRM multi-tenant de NEXORA Technologies.",
    siteName: "NEXORA Flow",
    locale: "es_ES",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#101A30" },
    { media: "(prefers-color-scheme: dark)", color: "#07101f" },
  ],
  colorScheme: "light dark",
};

const themeScript = `(function(){try{var t=localStorage.getItem("nexora-theme")||"system";var d=t==="dark"||(t==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);}catch(e){}})();`;

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen">
        {children}
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
