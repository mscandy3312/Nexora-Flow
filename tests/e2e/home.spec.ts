import { expect, test } from "@playwright/test";

test("la landing renderiza la propuesta de valor y el CTA de demo", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: /Vende con orden/i })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: /Un CRM que se siente como una ventaja/i }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: /Planes simples/i })).toBeVisible();

  const demoLink = page.getByRole("link", { name: /Solicitar demo/i }).first();
  await expect(demoLink).toBeVisible();
  await expect(demoLink).toHaveAttribute("href", /^mailto:/);
});
