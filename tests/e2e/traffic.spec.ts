import { test, expect } from "@playwright/test";
import path from "node:path";
const csv = path.resolve("packages/web/public/examples/campaigns-demo.csv");
test("fluxo local: projeto, CSV, auditoria, persistência, backup e restauração", async ({
  page,
}) => {
  const errors: string[] = [],
    requests: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("request", (r) => requests.push(r.url() + (r.postData() || "")));
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Menos ruído. Mais clareza." })).toBeVisible();
  await page.goto("/projects");
  await page.getByLabel("Nome do projeto").fill("Projeto privado E2E");
  await page.getByRole("button", { name: "Criar projeto", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Suas metas. Suas regras." })).toBeVisible();
  await page.getByLabel("Meta de CPA", { exact: true }).fill("45");
  await page.getByRole("button", { name: "Salvar metas e regras" }).click();
  await expect(page.locator("output.toast")).toContainText("Metas salvas");
  await page.goto("/imports/new");
  await page.getByLabel("Selecionar CSV").setInputFiles(csv);
  await page.getByLabel("Início do relatório").fill("2026-10-01");
  await page.getByLabel("Fim do relatório").fill("2026-10-15");
  await page.getByRole("button", { name: "Continuar" }).click();
  await expect(page.locator(".validation-box")).toContainText("4 registros válidos · 0 erros");
  await page.getByRole("button", { name: "Continuar" }).click();
  await page.getByRole("button", { name: "Confirmar e auditar" }).click();
  await expect(page.getByRole("heading", { name: "Sinais, não suposições." })).toBeVisible();
  const originalAudit = page.url();
  await page.getByRole("button", { name: "Gasto sem conversões" }).first().click();
  await page.getByLabel("Notas da investigação").fill("Nota privada: medição conferida");
  await page.locator("dialog select").selectOption("Em investigação");
  await page.getByRole("button", { name: "Salvar investigação" }).click();
  await expect(page.locator("dialog")).not.toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Gasto sem conversões" }).first().click();
  await expect(page.getByLabel("Notas da investigação")).toHaveValue(
    "Nota privada: medição conferida",
  );
  await page.getByRole("button", { name: "Fechar detalhes" }).click();
  const exportPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Exportar CSV" }).click();
  expect((await exportPromise).suggestedFilename()).toContain(".csv");
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".print-report")).toBeVisible();
  await expect(page.locator(".print-report")).toContainText("Nota privada: medição conferida");
  await page.emulateMedia({ media: "screen" });
  await page.goto("/audits");
  await page.getByRole("button", { name: "Executar auditoria", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Sinais, não suposições." })).toBeVisible();
  expect(page.url()).not.toBe(originalAudit);
  await page.goto("/settings");
  const backupPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Exportar backup" }).click();
  const backup = await backupPromise;
  const backupPath = test.info().outputPath("backup-restauracao.json");
  await backup.saveAs(backupPath);
  await page
    .locator("input[type=file][accept*=json]")
    .setInputFiles({
      name: "backup.json",
      mimeType: "application/json",
      buffer: await (await import("node:fs/promises")).readFile(backupPath),
    });
  await expect(page.locator("output.toast")).toContainText("Backup restaurado");
  await expect(
    page.locator("#project-select option").filter({ hasText: "(restaurado)" }),
  ).toHaveCount(1);
  await page.goto("/imports/new");
  await page.getByLabel("Selecionar CSV").setInputFiles(csv);
  await page.getByLabel("Início do relatório").fill("2026-10-01");
  await page.getByLabel("Fim do relatório").fill("2026-10-15");
  await page.getByRole("button", { name: "Continuar" }).click();
  await page.getByRole("button", { name: "Continuar" }).click();
  await page.getByRole("button", { name: "Confirmar e auditar" }).click();
  await expect(page.locator(".error")).toContainText("já foi importado");
  expect(errors).toEqual([]);
  expect(
    requests.filter((r) => /Projeto privado E2E|Nota privada: medição conferida/.test(r)),
  ).toEqual([]);
});
test("demonstração e navegação em tela pequena", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Menos ruído. Mais clareza." })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
  await page.getByRole("button", { name: "Abrir navegação" }).click();
  await expect(page.locator("aside.sidebar")).toHaveClass("sidebar open");
  await page.getByRole("link", { name: "Metas e regras" }).click();
  await expect(page.getByLabel("Meta de CPA", { exact: true })).toBeDisabled();
});
