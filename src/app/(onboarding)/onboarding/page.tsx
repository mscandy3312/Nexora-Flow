import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { OnboardingForm } from "@/components/onboarding/onboarding-form";
import { getTenantContext } from "@/lib/session";

export const metadata: Metadata = {
  title: "Configura tu organización",
  robots: { index: false, follow: false },
};

export default async function OnboardingPage() {
  const context = await getTenantContext();

  if (context) {
    redirect("/dashboard");
  }

  return <OnboardingForm />;
}
