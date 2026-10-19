import { Link } from "wouter";
import { Upload, FileSpreadsheet, ArrowUpRight } from "lucide-react";
import { useTraffic } from "../components/traffic/workspace";
import { PageHeading, StorageBanner, Empty } from "../components/traffic/common";
import { date, period } from "../lib/format";
export default function Imports() {
  const { state, project } = useTraffic();
  const imports = state.imports
    .filter((i) => i.projectId === project.id)
    .slice()
    .reverse();
  return (
    <>
      <PageHeading
        label="FONTES / CSV"
        title="Importações"
        description="Arquivos validados, períodos explícitos e dados que você pode conferir."
        actions={
          <Link href="/imports/new" className="button primary">
            <Upload size={16} />
            Nova importação
          </Link>
        }
      />
      <StorageBanner />
      {!imports.length ? (
        <Empty
          title="Nenhum arquivo importado"
          text="Comece com um relatório de campanhas agregadas em um período único."
          href="/imports/new"
          action="Importar CSV"
        />
      ) : (
        <section className="panel">
          <div className="panel-head">
            <h2>Histórico de arquivos</h2>
            <span className="small-tag">{imports.length} IMPORTAÇÕES</span>
          </div>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Arquivo</th>
                  <th>Período</th>
                  <th>Plataforma</th>
                  <th>Campanhas</th>
                  <th>Importado em</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {imports.map((i) => (
                  <tr key={i.id}>
                    <td>
                      <span className="file-cell">
                        <FileSpreadsheet size={17} />
                        {i.filename}
                      </span>
                    </td>
                    <td>{period(i.start, i.end)}</td>
                    <td>{i.platform}</td>
                    <td>{i.campaigns.length}</td>
                    <td>{date(i.createdAt)}</td>
                    <td>
                      <Link href="/audits" className="text-link">
                        Auditar
                        <ArrowUpRight size={15} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      <div className="note-block">
        <h3>Um arquivo, um período.</h3>
        <p>
          Não somamos importações automaticamente. Cada auditoria usa um único arquivo e guarda os
          critérios utilizados. Isso evita misturar períodos ou contar campanhas duas vezes.
        </p>
      </div>
    </>
  );
}
