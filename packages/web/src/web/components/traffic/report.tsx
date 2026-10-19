import { useTraffic } from "./workspace";
import { period, money, number } from "../../lib/format";
import { totals } from "../../../shared/traffic/metrics";
import type { Audit } from "../../../shared/traffic/types";
export function PrintReport({ auditOverride }: { auditOverride?: Audit }) {
  const { project, audit: latest, isDemo, state } = useTraffic();
  const audit = auditOverride ?? latest;
  const source = state.imports.find((i) => i.id === audit?.importId);
  if (!audit) return null;
  if (!source) return null;
  const t = totals(source.campaigns);
  return (
    <section className="print-report">
      <h1>Traffic Inspector — relatório de auditoria</h1>
      <p>
        {project.name} · {source.platform} · {period(source.start, source.end)} · {project.currency}
      </p>
      {isDemo && <p>DEMONSTRAÇÃO: dados sintéticos, não representam uma conta real.</p>}
      <p>
        Motor {audit.engine} · Executado em {new Date(audit.createdAt).toLocaleString("pt-BR")}
      </p>
      <p>
        Gasto {money(t.spend, project.currency)} · CTR {number(t.ctr, 2)}% · CPA{" "}
        {money(t.cpa, project.currency)} · ROAS {number(t.roas, 2)}×
      </p>
      <p>
        Critérios: CPA &gt; {audit.goals.cpa}; CTR &lt; {audit.goals.ctr}%; ROAS &lt;{" "}
        {audit.goals.roas}; gasto sem conversão &gt; {audit.goals.zeroSpend}. Mínimos:{" "}
        {audit.goals.minConversions} conversões, {audit.goals.minImpressions} impressões, gasto{" "}
        {audit.goals.minSpend}. Regras ativas: {audit.goals.enabled.join(", ")}.
      </p>
      {audit.findings.map((f) => (
        <article key={f.id}>
          <h2>
            {f.title} — {f.campaign}
          </h2>
          <p>
            Prioridade {f.priority} · Status {f.status}
          </p>
          <p>{f.evidence}</p>
          <p>Critério: {f.criterion}</p>
          <p>{f.suggestion}</p>
          {f.note && <p>Notas: {f.note}</p>}
        </article>
      ))}
      {!audit.findings.length && <p>Nenhum achado para estes critérios.</p>}
      {audit.skipped.map((s) => (
        <p key={s}>{s}</p>
      ))}
      <p>
        Diagnósticos são sugestões de investigação, não instruções de investimento. ROAS não é
        lucro. Dados ausentes não equivalem a zero; resultados agregados incompletos são não
        calculáveis. Verifique atribuição e rastreamento na origem.
      </p>
    </section>
  );
}
