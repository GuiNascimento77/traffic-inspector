import Papa from "papaparse";
import type { Campaign } from "./types";
export const fields = [
  "id",
  "name",
  "impressions",
  "clicks",
  "spend",
  "conversions",
  "revenue",
] as const;
export type Field = (typeof fields)[number];
export const fieldNames: Record<Field, string> = {
  id: "ID da campanha",
  name: "Campanha",
  impressions: "Impressões",
  clicks: "Cliques",
  spend: "Gasto",
  conversions: "Conversões",
  revenue: "Receita atribuída",
};
const aliases: Record<Field, string[]> = {
  id: ["id", "campaign id", "id da campanha"],
  name: ["campanha", "campaign", "campaign name", "nome"],
  impressions: ["impressions", "impressoes", "impr."],
  clicks: ["clicks", "cliques"],
  spend: ["gasto", "cost", "custo", "amount spent", "valor usado"],
  conversions: ["conversions", "conversoes", "results", "resultados"],
  revenue: ["revenue", "receita", "receita atribuida", "conversion value", "valor de conversao"],
};
const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
export function parseCSV(text: string) {
  const result = Papa.parse<string[]>(text.replace(/^﻿/, ""), { skipEmptyLines: "greedy" });
  const headers = result.data[0]?.map((h) => h.trim()) ?? [];
  const rows = result.data.slice(1);
  const mapping = Object.fromEntries(
    fields.map((f) => [f, headers.findIndex((h) => aliases[f].includes(normalize(h)))]),
  ) as Record<Field, number>;
  return {
    headers,
    rows,
    mapping,
    errors: result.errors.map((e) => `Linha ${(e.row ?? 0) + 1}: ${e.message}`),
    delimiter: result.meta.delimiter,
  };
}
export function numberValue(raw: string, locale: "BR" | "US"): number | null {
  const s = raw
    .trim()
    .replace(/^(R\$|US\$|\$|€)\s*/, "")
    .replace(/\s/g, "");
  if (!s) return null;
  const pattern =
    locale === "BR"
      ? /^-?(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d+)?$/
      : /^-?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/;
  if (!pattern.test(s)) throw new Error("Formato numérico inválido");
  const n = Number(locale === "BR" ? s.replace(/\./g, "").replace(",", ".") : s.replace(/,/g, ""));
  if (!Number.isFinite(n) || n < 0) throw new Error("Use um número finito e não negativo");
  return n;
}
export function validateRows(
  rows: string[][],
  mapping: Record<Field, number>,
  locale: "BR" | "US",
) {
  const errors: string[] = [],
    campaigns: Campaign[] = [],
    ids = new Set<string>();
  const selected = Object.values(mapping).filter((x) => x >= 0);
  if (new Set(selected).size !== selected.length)
    errors.push("Cada coluna só pode ser associada a um campo.");
  for (const f of ["name", "impressions", "clicks", "spend"] as Field[])
    if (mapping[f] < 0) errors.push(`Associe a coluna obrigatória: ${fieldNames[f]}.`);
  if (!rows.length) errors.push("O arquivo não contém campanhas.");
  if (rows.length > 20000) errors.push("Limite de 20.000 registros excedido.");
  if (errors.length) return { campaigns, errors };
  rows.forEach((row, i) => {
    const raw = (f: Field) => (mapping[f] < 0 ? "" : (row[mapping[f]] ?? ""));
    const name = raw("name").trim(),
      id = raw("id").trim() || name;
    const local: string[] = [];
    if (!name) local.push("Campanha: nome obrigatório");
    if (ids.has(id))
      local.push("Campanha duplicada: use um ID único ou agregue os registros antes de importar");
    ids.add(id);
    const nums = {} as Record<
      "impressions" | "clicks" | "spend" | "conversions" | "revenue",
      number | null
    >;
    for (const f of ["impressions", "clicks", "spend", "conversions", "revenue"] as const) {
      try {
        nums[f] = numberValue(raw(f), locale);
        if (["impressions", "clicks", "spend"].includes(f) && nums[f] === null)
          throw new Error("Campo obrigatório");
        if (["impressions", "clicks"].includes(f) && nums[f] !== null && !Number.isInteger(nums[f]))
          throw new Error("A contagem deve ser inteira");
      } catch (e) {
        local.push(`${fieldNames[f]}: ${(e as Error).message}`);
      }
    }
    if (local.length) {
      errors.push(...local.map((e) => `Registro ${i + 1} (linha inicial ${i + 2}): ${e}.`));
      return;
    }
    const warnings: string[] = [];
    if (nums.clicks! > nums.impressions!)
      warnings.push("Cliques superiores a impressões. Verifique o escopo das métricas.");
    if (nums.conversions !== null && nums.conversions > nums.clicks!)
      warnings.push(
        "Conversões superiores a cliques. Verifique a atribuição e o tipo de conversão.",
      );
    campaigns.push({
      id,
      name,
      impressions: nums.impressions!,
      clicks: nums.clicks!,
      spend: nums.spend!,
      conversions: nums.conversions,
      revenue: nums.revenue,
      warnings,
    });
  });
  return { campaigns, errors };
}
export function validPeriod(start: string, end: string) {
  const valid = (s: string) =>
    /^\d{4}-\d{2}-\d{2}$/.test(s) &&
    Number.isFinite(Date.parse(s)) &&
    new Date(s).toISOString().slice(0, 10) === s;
  return valid(start) && valid(end) && start <= end;
}
export async function fingerprint(
  campaigns: Campaign[],
  platform: string,
  start: string,
  end: string,
) {
  const content = JSON.stringify({
    campaigns: [...campaigns].sort((a, b) => a.id.localeCompare(b.id)),
    platform: platform.trim().toLowerCase(),
    start,
    end,
  });
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(content));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}
