import { useState } from "react";
import { Link, useLocation } from "wouter";
import { ScanLine, ArrowUpRight, Clock } from "lucide-react";
import { useTraffic } from "../components/traffic/workspace";
import { PageHeading, StorageBanner, Empty } from "../components/traffic/common";
import { FindingList } from "../components/traffic/findings";
import { runAudit } from "../../shared/traffic/audit";
import { date, period } from "../lib/format";
export default function Audits() {
  const { state, local, project, isDemo, persist, busy, notify, record, audit } = useTraffic();
  const [, navigate] = useLocation();
  const [source, setSource] = useState("");
  const imports = state.imports.filter((i) => i.projectId === project.id),
    audits = state.audits
      .filter((a) => a.projectId === project.id)
      .slice()
      .reverse();
  async function execute() {
    const i = imports.find((i) => i.id === (source || record?.id));
    if (!i || isDemo) return;
    try {
      const a = runAudit(i, project.goals);
      await persist({ ...local, audits: [...local.audits, a] });
      notify("Auditoria concluída. Histórico anterior preservado.");
      navigate(`/audits/${a.id}`);
    } catch (e) {
      notify((e as Error).message);
    }
  }
  return (
    <>
      <PageHeading
        label="MOTOR / REGRAS EXPLICÁVEIS"
        title="Auditorias"
        description="Sinais verificáveis. Critérios preservados. Você decide o próximo passo."
      />
      <StorageBanner />
      {!record ? (
        <Empty
          title="Precisamos de um arquivo primeiro"
          text="Importe suas campanhas para executar o motor de auditoria."
          href="/imports/new"
          action="Importar campanhas"
        />
      ) : (
        <>
          <div className="run-audit-bar">
            <div>
              <ScanLine size={22} />
              <div>
                <h3>{isDemo ? "Auditoria demonstrativa" : "Executar uma nova auditoria"}</h3>
                <p>
                  {isDemo
                    ? "Resultados sintéticos, com metas ilustrativas."
                    : "Os critérios atuais serão registrados em uma nova execução."}
                </p>
              </div>
            </div>
            <label>
              <span className="sr-only">Arquivo para auditoria</span>
              <select value={source || record.id} onChange={(e) => setSource(e.target.value)}>
                {imports.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.filename} · {i.start} a {i.end}
                  </option>
                ))}
              </select>
            </label>
            <button className="primary" onClick={execute} disabled={busy || isDemo}>
              {busy ? "Executando…" : "Executar auditoria"}
              <ArrowUpRight size={16} />
            </button>
          </div>
          {audit && (
            <section className="panel">
              <div className="panel-head">
                <div>
                  <h2>
                    Última execução <span className="count-pill">{audit.findings.length}</span>
                  </h2>
                  <p>
                    {date(audit.createdAt)} · motor {audit.engine}
                  </p>
                </div>
                <Link className="text-link" href={`/audits/${audit.id}`}>
                  Abrir execução
                  <ArrowUpRight size={15} />
                </Link>
              </div>
              <FindingList audit={audit} />
            </section>
          )}
          <section className="panel">
            <div className="panel-head">
              <h2>Histórico de execuções</h2>
              <Clock size={17} />
            </div>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Executada em</th>
                    <th>Arquivo e período</th>
                    <th>Achados</th>
                    <th>Motor</th>
                    <th>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {audits.map((a) => {
                    const i = imports.find((i) => i.id === a.importId);
                    return (
                      <tr key={a.id}>
                        <td>{new Date(a.createdAt).toLocaleString("pt-BR")}</td>
                        <td>
                          {i?.filename}
                          <small className="table-sub">{i && period(i.start, i.end)}</small>
                        </td>
                        <td>{a.findings.length}</td>
                        <td>{a.engine}</td>
                        <td>
                          <Link className="text-link" href={`/audits/${a.id}`}>
                            Abrir
                            <ArrowUpRight size={15} />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </>
  );
}
