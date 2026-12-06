export const siteConfig = {
  name: "NEXORA Flow",
  company: "NEXORA Technologies",
  salesEmail: process.env.NEXT_PUBLIC_SALES_EMAIL ?? "hola@nexoratechnologies.com",
  demoSubject: "Quiero una demo de NEXORA Flow",
} as const;

export const salesHref = `mailto:${siteConfig.salesEmail}?subject=${encodeURIComponent(
  siteConfig.demoSubject,
)}`;

export const marketingNav = [
  { label: "Producto", href: "#producto" },
  { label: "Seguridad", href: "#seguridad" },
  { label: "Planes", href: "#planes" },
  { label: "FAQ", href: "#faq" },
] as const;
