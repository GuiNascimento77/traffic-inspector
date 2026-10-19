import { metrics } from "./metrics";
import {
  ruleNames,
  type Audit,
  type Finding,
  type Goals,
  type ImportRecord,
  type Rule,
} from "./types";
export function runAudit(record: ImportRecord, goals: Goals): Audit {
  const findings: Finding[] = [],
    skipped: string[] = [];
  const fmt = (n: number) => n.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
  for (const c of record.campaigns) {
    const m = metrics(c);
    const add = (
      rule: Rule,
      high: boolean,
      evidence: string,
      criterion: string,
      suggestion: string,
    ) =>
      findings.push({
        id: crypto.randomUUID(),
        campaignId: c.id,
        campaign: c.name,
        rule,
        title: ruleNames[rule],
        priority: high ? "Alta" : rule === "quality" ? "Baixa" : "Média",
        evidence,
        criterion,
        suggestion,
        status: "Pendente",
        note: "",
      });
    if (goals.enabled.includes("zero") && c.conversions === 0 && c.spend > goals.zeroSpend)
      add(
        "zero",
        c.spend >= goals.zeroSpend * 2,
        `Gasto ${fmt(c.spend)}; zero conversões registradas.`,
        `Gasto > ${fmt(goals.zeroSpend)} e conversões = 0. Valores na moeda do projeto.`,
        "Confira o rastreamento, o atraso de conversão e a qualidade do tráfego antes de alterar o investimento.",
      );
    if (
      goals.enabled.includes("cpa") &&
      m.cpa !== null &&
      c.conversions! >= goals.minConversions &&
      m.cpa > goals.cpa
    )
      add(
        "cpa",
        m.cpa >= goals.cpa * 2,
        `CPA ${fmt(m.cpa)}; ${fmt(c.conversions!)} conversões; gasto ${fmt(c.spend)}.`,
        `CPA > ${fmt(goals.cpa)}; mínimo de ${goals.minConversions} conversões.`,
        "Investigue segmentação, qualidade dos leads e página de destino. Compare períodos equivalentes e confirme a medição.",
      );
    if (
      goals.enabled.includes("ctr") &&
      m.ctr !== null &&
      c.impressions >= goals.minImpressions &&
      m.ctr < goals.ctr
    )
      add(
        "ctr",
        m.ctr <= goals.ctr / 2,
        `CTR ${fmt(m.ctr)}%; ${fmt(c.impressions)} impressões e ${fmt(c.clicks)} cliques.`,
        `CTR < ${fmt(goals.ctr)}%; mínimo de ${fmt(goals.minImpressions)} impressões.`,
        "Revise a relação entre criativo, mensagem e público. Considere o formato e o objetivo da campanha: CTR baixo sozinho não prova desperdício.",
      );
    if (
      goals.enabled.includes("roas") &&
      m.roas !== null &&
      c.spend >= goals.minSpend &&
      m.roas < goals.roas
    )
      add(
        "roas",
        m.roas <= goals.roas / 2,
        `ROAS ${fmt(m.roas)}×; receita atribuída ${fmt(c.revenue!)}; gasto ${fmt(c.spend)}.`,
        `ROAS < ${fmt(goals.roas)}×; gasto ≥ ${fmt(goals.minSpend)}.`,
        "Verifique janela de atribuição, receita medida, margem e qualidade das vendas. ROAS não representa lucro.",
      );
    if (goals.enabled.includes("quality") && c.warnings.length)
      add(
        "quality",
        false,
        c.warnings.join(" "),
        "Avisos de consistência identificados na importação.",
        "Confira período, escopo e definição das métricas na origem. Conversões podem incluir atribuição fracionária ou múltiplos eventos.",
      );
  }
  if (record.campaigns.some((c) => c.conversions === null))
    skipped.push(
      "Campanhas sem conversões informadas não são avaliadas pelas regras de CPA ou gasto sem conversão.",
    );
  if (record.campaigns.some((c) => c.revenue === null))
    skipped.push("Campanhas sem receita atribuída informada não são avaliadas por ROAS.");
  findings.sort(
    (a, b) =>
      ["Alta", "Média", "Baixa"].indexOf(a.priority) -
      ["Alta", "Média", "Baixa"].indexOf(b.priority),
  );
  return {
    id: crypto.randomUUID(),
    projectId: record.projectId,
    importId: record.id,
    createdAt: new Date().toISOString(),
    engine: "1.0.0",
    goals: structuredClone(goals),
    findings,
    skipped,
  };
}
