import { Link } from "wouter";
import {
  ArrowUpRight,
  Upload,
  ScanLine,
  MousePointer2,
  Target,
  Wallet,
  TrendingUp,
  CalendarDays,
  Info,
} from "lucide-react";
import { useTraffic } from "../components/traffic/workspace";
import { PageHeading, StorageBanner, Empty, ExportButtons } from "../components/traffic/common";
import { FindingList } from "../components/traffic/findings";
import { totals, metrics } from "../../shared/traffic/metrics";
import { money, number, period } from "../lib/format";
export default function Dashboard() {
  const { project, record, audit } = useTraffic();
  const t = totals(record?.campaigns ?? []);
  const high =
    audit?.findings.filter(
      (f) => f.priority === "Alta" && f.status !== "Resolvido" && f.status !== "Descartado",
    ).length ?? 0;
  const cards = [
    {
      label: "INVESTIMENTO TOTAL",
      value: money(t.spend, project.currency),
      sub: `${record?.campaigns.length ?? 0} campanhas no período`,
      icon: Wallet,
    },
    {
      label: "CLIQUES",
      value: number(t.clicks),
      sub: `CTR ${number(t.ctr, 2)}% · ${number(t.impressions)} impressões`,
      icon: MousePointer2,
    },
    {
      label: project.objective === "leads" ? "CPA MÉDIO" : "CONVERSÕES",
      value:
        project.objective === "leads" ? money(t.cpa, project.currency) : number(t.conversions, 1),
      sub: `${t.conversionsCoverage}/${t.count} campanhas com dados${t.conversionsCoverage < t.count ? " · parcial" : ""}`,
      icon: Target,
    },
    {
      label: project.objective === "leads" ? "TAXA DE CONVERSÃO" : "ROAS GLOBAL",
      value:
        project.objective === "leads" ? `${number(t.conversionRate, 2)}%` : `${number(t.roas, 2)}×`,
      sub:
        project.objective === "leads"
          ? `Meta de CPA: ${money(project.goals.cpa, project.currency)}`
          : `Meta ${number(project.goals.roas, 1)}× · receita ${t.revenueCoverage === t.count ? money(t.revenue, project.currency) : "parcial"}`,
      icon: TrendingUp,
    },
  ];
  return (
    <>
      <PageHeading
        label="INTELIGÊNCIA DE TRÁFEGO"
        title="Menos ruído. Mais clareza"
        description="Entenda seus números. Encontre o que merece sua atenção."
        actions={
          <>
            <ExportButtons />
            <Link href="/imports/new" className="button primary">
              <Upload size={16} />
              Importar campanhas
            </Link>
          </>
        }
      />
      <StorageBanner />
      {!record ? (
        <Empty
          title="Seu primeiro diagnóstico começa aqui"
          text="Importe um CSV de campanhas para calcular indicadores e investigar oportunidades com regras transparentes."
          href="/imports/new"
          action="Importar meu primeiro CSV"
        />
      ) : (
        <>
          <div className="overview-meta">
            <div>
              <span className="live-dot" />
              <strong>{project.name}</strong>
              <span className="tag">{project.platform}</span>
              <span className="dim">
                / {project.objective === "leads" ? "Captação de leads" : "E-commerce"}
              </span>
            </div>
            <span>
              <CalendarDays size={14} />
              {period(record.start, record.end)}
            </span>
          </div>
          <div className="metric-grid">
            {cards.map(({ label, value, sub, icon: Icon }, i) => (
              <div key={label} className={`metric-card ${i === 3 ? "accent-metric" : ""}`}>
                <div className="metric-label">
                  {label}
                  <Icon size={16} />
                </div>
                <div className="metric-value">{value}</div>
                <div className="metric-sub">{sub}</div>
              </div>
            ))}
          </div>
          <div className="analysis-grid">
            <section className="panel spend-panel">
              <div className="panel-head">
                <div>
                  <h2>Onde está o investimento</h2>
                  <p>Distribuição por campanha · valores do arquivo</p>
                </div>
                <span className="small-tag">{project.currency}</span>
              </div>
              <div className="bar-chart">
                {[...record.campaigns]
                  .sort((a, b) => b.spend - a.spend)
                  .slice(0, 6)
                  .map((c, i) => (
                    <div className="bar-row" key={c.id}>
                      <div className="bar-label">
                        <span>{c.name}</span>
                        <strong>{money(c.spend, project.currency)}</strong>
                      </div>
                      <div className="bar-track">
                        <div
                          style={{
                            width: `${t.spend > 0 ? (c.spend / Math.max(...record.campaigns.map((x) => x.spend), 1)) * 100 : 0}%`,
                            opacity: 1 - i * 0.095,
                          }}
                          className="bar-fill"
                        />
                      </div>
                    </div>
                  ))}
              </div>
              <div className="panel-bottom">
                <Info size={14} />
                {record.campaigns.length > 6 ? "As 6 campanhas com maior gasto. " : ""}Um gasto
                maior não significa um resultado melhor.
              </div>
            </section>
            <section className="diagnostic-panel">
              <div className="eyebrow">DIAGNÓSTICO / {audit ? "CONCLUÍDO" : "PENDENTE"}</div>
              <div className="diagnostic-count">
                {audit?.findings.length ?? "—"}
                <span>
                  achados para
                  <br />
                  investigar
                </span>
              </div>
              <div className="diagnostic-summary">
                <span className="high-dot" />
                {high} de alta prioridade
              </div>
              <p>
                {audit
                  ? "Cada sinal vem com evidência, critério e um próximo passo. A decisão continua sendo sua."
                  : "Execute uma auditoria para analisar os dados com suas metas."}
              </p>
              <Link href="/audits" className="button primary">
                <ScanLine size={16} />
                {audit ? "Explorar auditoria" : "Executar auditoria"}
                <ArrowUpRight size={15} />
              </Link>
              <small>Regras transparentes. Sem decisões automáticas.</small>
              <div className="diagnostic-grid-art" aria-hidden="true" />
            </section>
          </div>
          <section className="panel">
            <div className="panel-head">
              <div>
                <h2>
                  Sinais que merecem atenção{" "}
                  <span className="count-pill">{audit?.findings.length ?? 0}</span>
                </h2>
                <p>Prioridade de investigação, não uma recomendação de pausa.</p>
              </div>
              <Link href="/audits" className="text-link">
                Ver todos
                <ArrowUpRight size={15} />
              </Link>
            </div>
            {audit ? (
              <FindingList audit={audit} compact />
            ) : (
              <div className="empty-small">Execute a primeira auditoria deste projeto.</div>
            )}
          </section>
          <section className="panel campaigns-panel">
            <div className="panel-head">
              <div>
                <h2>Campanhas em perspectiva</h2>
                <p>Indicadores calculados sem misturar dados ausentes com zero.</p>
              </div>
              <span className="small-tag">{record.campaigns.length} CAMPANHAS</span>
            </div>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Campanha</th>
                    <th>Gasto</th>
                    <th>Cliques</th>
                    <th>CTR</th>
                    <th>Conversões</th>
                    <th>CPA</th>
                    <th>ROAS</th>
                  </tr>
                </thead>
                <tbody>
                  {record.campaigns.map((c) => {
                    const m = metrics(c);
                    return (
                      <tr key={c.id}>
                        <td>
                          <span className="campaign-bullet" />
                          {c.name}
                        </td>
                        <td>{money(c.spend, project.currency)}</td>
                        <td>{number(c.clicks)}</td>
                        <td>{m.ctr === null ? "—" : `${number(m.ctr, 2)}%`}</td>
                        <td>{number(c.conversions, 1)}</td>
                        <td className={m.cpa !== null && m.cpa > project.goals.cpa ? "amber" : ""}>
                          {money(m.cpa, project.currency)}
                        </td>
                        <td
                          className={m.roas !== null && m.roas >= project.goals.roas ? "green" : ""}
                        >
                          {m.roas === null ? "—" : `${number(m.roas, 2)}×`}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="panel-bottom">
              <Info size={14} />
              “—” indica dados ausentes ou divisão não calculável. Metas ilustrativas na
              demonstração.
            </div>
          </section>
        </>
      )}
    </>
  );
}
