import { describe, expect, test } from "bun:test";
import { metrics, totals } from "../packages/web/src/shared/traffic/metrics";
import {
  parseCSV,
  validateRows,
  numberValue,
  fingerprint,
  validPeriod,
} from "../packages/web/src/shared/traffic/csv";
import { runAudit } from "../packages/web/src/shared/traffic/audit";
import {
  defaultGoals,
  type Campaign,
  type ImportRecord,
  type State,
} from "../packages/web/src/shared/traffic/types";
import { findingsCSV, restoreBackup } from "../packages/web/src/shared/traffic/export";
import { demoProject } from "../packages/web/src/shared/traffic/demo";
const c: Campaign = {
  id: "one",
  name: "Campanha",
  impressions: 10000,
  clicks: 200,
  spend: 500,
  conversions: 10,
  revenue: 2000,
  warnings: [],
};
const record = (campaigns: Campaign[]): ImportRecord => ({
  id: "imp",
  projectId: "p",
  filename: "x.csv",
  start: "2026-10-01",
  end: "2026-10-15",
  platform: "Google Ads",
  campaigns,
  fingerprint: "x",
  createdAt: "2026-10-16T12:00:00.000Z",
});
describe("indicadores", () => {
  test("fórmulas verificáveis", () =>
    expect(metrics(c)).toEqual({ ctr: 2, cpc: 2.5, cpm: 50, conversionRate: 5, cpa: 50, roas: 4 }));
  test("zero não gera Infinity", () => {
    const m = metrics({ ...c, clicks: 0, impressions: 0, spend: 0, conversions: 0 });
    expect(Object.values(m).every((v) => v === null)).toBe(true);
  });
  test("ausência não equivale a zero", () => {
    expect(metrics({ ...c, conversions: null }).cpa).toBeNull();
    expect(metrics({ ...c, revenue: null }).roas).toBeNull();
  });
  test("agregação por denominadores e cobertura", () => {
    const t = totals([c, { ...c, id: "two", spend: 1500, conversions: 30 }]);
    expect(t.cpa).toBe(50);
    expect(t.conversions).toBe(40);
    const partial = totals([c, { ...c, conversions: null, revenue: null }]);
    expect(partial.cpa).toBeNull();
    expect(partial.roas).toBeNull();
    expect(partial.conversionsCoverage).toBe(1);
  });
});
describe("CSV", () => {
  test("BR e US", () => {
    expect(numberValue("R$ 1.234,56", "BR")).toBe(1234.56);
    expect(numberValue("1,234.56", "US")).toBe(1234.56);
    expect(numberValue("", "BR")).toBeNull();
    expect(() => numberValue("-3", "BR")).toThrow();
    expect(() => numberValue("1,234.56", "BR")).toThrow();
  });
  test("BOM, CRLF, aspas e quebra dentro do campo", () => {
    const p = parseCSV(
      '﻿campanha;impressoes;cliques;gasto;conversoes\r\n"Teste; campanha\nlinha";100;5;10,50;1,5\r\n',
    );
    const v = validateRows(p.rows, p.mapping, "BR");
    expect(v.errors).toEqual([]);
    expect(v.campaigns[0].name).toBe("Teste; campanha\nlinha");
    expect(v.campaigns[0].conversions).toBe(1.5);
  });
  test("campos vazios e avisos", () => {
    const p = parseCSV("campaign,impressions,clicks,cost,conversions,revenue\na,100,200,2,,");
    const v = validateRows(p.rows, p.mapping, "US");
    expect(v.campaigns[0].conversions).toBeNull();
    expect(v.campaigns[0].warnings.length).toBe(1);
  });
  test("obrigatórios, inteiros e duplicação", () => {
    const p = parseCSV("campanha;impressoes;cliques;gasto\na;100;2;20\na;100;2;20\nb;10,5;2;20");
    const v = validateRows(p.rows, p.mapping, "BR");
    expect(v.errors.some((x) => x.includes("duplicada"))).toBe(true);
    expect(v.errors.some((x) => x.includes("inteira"))).toBe(true);
    expect(validateRows(p.rows, { ...p.mapping, spend: -1 }, "BR").errors.length).toBeGreaterThan(
      0,
    );
  });
  test("datas válidas", () => {
    expect(validPeriod("2026-02-30", "2026-03-01")).toBe(false);
    expect(validPeriod("2026-10-15", "2026-10-01")).toBe(false);
    expect(validPeriod("2026-10-01", "2026-10-01")).toBe(true);
  });
  test("fingerprint ignora ordenação das campanhas", async () => {
    expect(
      await fingerprint([c, { ...c, id: "two" }], "Google Ads", "2026-10-01", "2026-10-15"),
    ).toBe(await fingerprint([{ ...c, id: "two" }, c], "google ads", "2026-10-01", "2026-10-15"));
  });
});
describe("regras", () => {
  test("zero explícito dispara; ausente não", () => {
    expect(
      runAudit(record([{ ...c, conversions: null }]), defaultGoals).findings.some(
        (f) => f.rule === "zero",
      ),
    ).toBe(false);
    expect(
      runAudit(record([{ ...c, conversions: 0 }]), defaultGoals).findings.some(
        (f) => f.rule === "zero",
      ),
    ).toBe(true);
  });
  test("limites exatos não são desvios", () => {
    expect(
      runAudit(record([c]), { ...defaultGoals, cpa: 50, ctr: 2, roas: 4 }).findings,
    ).toHaveLength(0);
  });
  test("volume mínimo e regras desativadas", () => {
    expect(
      runAudit(record([c]), { ...defaultGoals, cpa: 10, minConversions: 11 }).findings.some(
        (f) => f.rule === "cpa",
      ),
    ).toBe(false);
    expect(
      runAudit(record([{ ...c, conversions: 0 }]), { ...defaultGoals, enabled: [] }).findings,
    ).toHaveLength(0);
  });
  test("snapshot não é alterado", () => {
    const goals = structuredClone(defaultGoals);
    const a = runAudit(record([c]), goals);
    goals.cpa = 999;
    expect(a.goals.cpa).toBe(defaultGoals.cpa);
  });
  test("determinismo das evidências", () => {
    const r = record([{ ...c, conversions: 0 }]);
    const a = runAudit(r, defaultGoals),
      b = runAudit(r, defaultGoals);
    expect(a.findings.map(({ id: _id, ...f }) => f)).toEqual(
      b.findings.map(({ id: _id, ...f }) => f),
    );
  });
});
describe("backup e exportação", () => {
  const s: State = {
    version: 1,
    projects: [{ ...demoProject, id: "p" }],
    imports: [record([c])],
    audits: [runAudit(record([c]), defaultGoals)],
  };
  test("restauração não sobrescreve", () => {
    const next = restoreBackup(s, s);
    expect(next.projects).toHaveLength(2);
    expect(next.projects[1].id).not.toBe("p");
    expect(next.imports[1].projectId).toBe(next.projects[1].id);
    expect(next.audits[1].importId).toBe(next.imports[1].id);
  });
  test("backup inválido e órfão rejeitados", () => {
    expect(() => restoreBackup(s, { version: 2 })).toThrow();
    expect(() => restoreBackup(s, { ...s, projects: [] })).toThrow();
  });
  test("CSV protege fórmulas", () => {
    const a = runAudit(record([{ ...c, conversions: 0, name: '=HYPERLINK("bad")' }]), defaultGoals);
    expect(findingsCSV(a, "p", "x")).toContain("'=HYPERLINK");
  });
});
