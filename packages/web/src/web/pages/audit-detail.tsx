import { Link, useParams } from "wouter";
import { Download, Printer, ArrowLeft } from "lucide-react";
import { useTraffic } from "../components/traffic/workspace";
import { PageHeading, StorageBanner, Empty } from "../components/traffic/common";
import { FindingList } from "../components/traffic/findings";
import { PrintReport } from "../components/traffic/report";
import { download, period } from "../lib/format";
import { findingsCSV } from "../../shared/traffic/export";
export default function AuditDetail() {
  const { id } = useParams<{ id: string }>();
  const { state, project } = useTraffic();
  const audit = state.audits.find((a) => a.id === id && a.projectId === project.id);
  const record = state.imports.find((i) => i.id === audit?.importId);
  if (!audit || !record)
    return (
      <Empty
        title="Auditoria não encontrada neste projeto"
        text="Selecione o projeto correto ou abra uma execução pelo histórico."
        href="/audits"
        action="Ver auditorias"
      />
    );
  return (
    <>
      <Link href="/audits" className="text-link back-link">
        <ArrowLeft size={15} />
        Histórico de auditorias
      </Link>
      <PageHeading
        label={`EXECUÇÃO / MOTOR ${audit.engine}`}
        title="Sinais, não suposições"
        description={`${record.filename} · ${period(record.start, record.end)}`}
        actions={
          <>
            <button
              onClick={() =>
                download(
                  findingsCSV(audit, project.name, period(record.start, record.end)),
                  "traffic-inspector-achados.csv",
                  "text/csv",
                )
              }
            >
              <Download size={16} />
              Exportar CSV
            </button>
            <button onClick={() => window.print()}>
              <Printer size={16} />
              Imprimir relatório
            </button>
          </>
        }
      />
      <StorageBanner />
      <div className="audit-stat-strip">
        <div>
          <strong>{audit.findings.length}</strong>
          <span>ACHADOS</span>
        </div>
        <div>
          <strong>{audit.findings.filter((f) => f.priority === "Alta").length}</strong>
          <span>ALTA PRIORIDADE</span>
        </div>
        <div>
          <strong>{audit.findings.filter((f) => f.status === "Resolvido").length}</strong>
          <span>RESOLVIDOS</span>
        </div>
        <div>
          <strong>{record.campaigns.length}</strong>
          <span>CAMPANHAS</span>
        </div>
      </div>
      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>Lista de investigação</h2>
            <p>Clique em um achado para ver evidências, critérios e anotar sua investigação.</p>
          </div>
        </div>
        <FindingList audit={audit} />
      </section>
      <section className="panel padded">
        <h2>Critérios preservados desta execução</h2>
        <div className="criteria-grid">
          <span>
            CPA alvo{" "}
            <strong>
              {audit.goals.cpa} {project.currency}
            </strong>
          </span>
          <span>
            CTR mínimo <strong>{audit.goals.ctr}%</strong>
          </span>
          <span>
            ROAS alvo <strong>{audit.goals.roas}×</strong>
          </span>
          <span>
            Gasto sem conversão{" "}
            <strong>
              {audit.goals.zeroSpend} {project.currency}
            </strong>
          </span>
          <span>
            Mínimo de conversões <strong>{audit.goals.minConversions}</strong>
          </span>
          <span>
            Mínimo de impressões <strong>{audit.goals.minImpressions}</strong>
          </span>
          <span>
            Gasto mínimo para ROAS{" "}
            <strong>
              {audit.goals.minSpend} {project.currency}
            </strong>
          </span>
          <span>
            Regras ativas <strong>{audit.goals.enabled.join(", ") || "Nenhuma"}</strong>
          </span>
        </div>
        {audit.skipped.map((s) => (
          <div className="notice" key={s}>
            {s}
          </div>
        ))}
        <p className="form-help">
          Executada em {new Date(audit.createdAt).toLocaleString("pt-BR")}. Alterar as metas do
          projeto não modifica estes critérios. Não há recomendação automática de investimento.
        </p>
      </section>
      <PrintReport auditOverride={audit} />
    </>
  );
}
