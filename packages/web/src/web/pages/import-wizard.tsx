import { useState } from "react";
import { Link, useLocation } from "wouter";
import { UploadCloud, Download, ArrowRight, ArrowLeft, Check, FileSpreadsheet } from "lucide-react";
import { useTraffic } from "../components/traffic/workspace";
import { PageHeading, StorageBanner, Empty } from "../components/traffic/common";
import {
  fields,
  fieldNames,
  parseCSV,
  validateRows,
  validPeriod,
  fingerprint,
  type Field,
} from "../../shared/traffic/csv";
import type { ImportRecord } from "../../shared/traffic/types";
import { runAudit } from "../../shared/traffic/audit";
import { number, money } from "../lib/format";
export default function ImportWizard() {
  const { isDemo, local, project, persist, notify, busy } = useTraffic();
  const [, navigate] = useLocation();
  const [step, setStep] = useState(1),
    [file, setFile] = useState(""),
    [parsed, setParsed] = useState<ReturnType<typeof parseCSV> | null>(null),
    [mapping, setMapping] = useState<Record<Field, number>>({
      id: -1,
      name: -1,
      impressions: -1,
      clicks: -1,
      spend: -1,
      conversions: -1,
      revenue: -1,
    }),
    [locale, setLocale] = useState<"BR" | "US">("BR"),
    [start, setStart] = useState(""),
    [end, setEnd] = useState(""),
    [platform, setPlatform] = useState(project.platform),
    [error, setError] = useState(""),
    [reading, setReading] = useState(false);
  const validation = parsed ? validateRows(parsed.rows, mapping, locale) : null;
  async function read(f?: File) {
    if (!f) return;
    setError("");
    setReading(true);
    try {
      if (f.size > 5 * 1024 * 1024) throw new Error("O arquivo excede o limite de 5 MB.");
      if (!f.name.toLowerCase().endsWith(".csv")) throw new Error("Selecione um arquivo .csv.");
      const text = await f.text();
      const data = parseCSV(text);
      if (data.errors.length) throw new Error(data.errors.slice(0, 5).join(" "));
      if (data.rows.length > 20000) throw new Error("Limite de 20.000 registros excedido.");
      setParsed(data);
      setMapping(data.mapping);
      setFile(f.name);
    } catch (e) {
      setError((e as Error).message);
      setParsed(null);
    } finally {
      setReading(false);
    }
  }
  function next() {
    setError("");
    if (step === 1 && (!parsed || !validPeriod(start, end))) {
      setError(
        "Selecione um CSV e informe um período válido, com início anterior ou igual ao fim.",
      );
      return;
    }
    if (step === 2 && validation?.errors.length) {
      setError("Corrija os erros de validação antes de continuar.");
      return;
    }
    setStep(step + 1);
  }
  async function confirm() {
    if (!validation || validation.errors.length || !validPeriod(start, end)) return;
    setError("");
    try {
      const hash = await fingerprint(validation.campaigns, platform, start, end);
      if (local.imports.some((i) => i.projectId === project.id && i.fingerprint === hash))
        throw new Error(
          "Este conjunto de campanhas já foi importado para o mesmo período e plataforma. Use o histórico de importações.",
        );
      const record: ImportRecord = {
        id: crypto.randomUUID(),
        projectId: project.id,
        filename: file,
        start,
        end,
        platform,
        fingerprint: hash,
        campaigns: validation.campaigns,
        createdAt: new Date().toISOString(),
      };
      const audit = runAudit(record, project.goals);
      await persist({
        ...local,
        imports: [...local.imports, record],
        audits: [...local.audits, audit],
      });
      notify("Importação validada e auditoria inicial concluída.");
      navigate(`/audits/${audit.id}`);
    } catch (e) {
      setError((e as Error).message);
    }
  }
  return (
    <>
      <PageHeading
        label="DADOS / NOVA IMPORTAÇÃO"
        title="Do arquivo ao diagnóstico"
        description="Sem conectar contas. Sem enviar campanhas para um servidor."
        actions={
          <a className="button" href="/examples/campaigns-demo.csv" download>
            <Download size={16} />
            Baixar CSV de exemplo
          </a>
        }
      />
      <StorageBanner />
      {isDemo ? (
        <Empty
          title="Crie um projeto para importar"
          text="A demonstração é somente leitura. Seus arquivos terão um espaço separado, salvo neste navegador."
          href="/projects"
          action="Criar meu projeto"
        />
      ) : (
        <>
          <div className="steps">
            {["Arquivo e período", "Mapear e validar", "Confirmar importação"].map((s, i) => (
              <div key={s} className={step === i + 1 ? "current" : step > i + 1 ? "complete" : ""}>
                <span>{step > i + 1 ? <Check size={14} /> : `0${i + 1}`}</span>
                {s}
              </div>
            ))}
          </div>
          <section className="panel padded wizard">
            {step === 1 && (
              <>
                <h2>Selecione seu relatório de campanhas</h2>
                <p className="muted">
                  CSV · até 5 MB · até 20.000 registros · um período por arquivo
                </p>
                <label
                  className="dropzone"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    read(e.dataTransfer.files[0]);
                  }}
                >
                  <UploadCloud size={35} />
                  <strong>
                    {reading
                      ? "Lendo arquivo…"
                      : file || "Clique para selecionar ou arraste seu CSV"}
                  </strong>
                  <span>O processamento acontece aqui, no seu navegador.</span>
                  <input
                    aria-label="Selecionar CSV"
                    type="file"
                    accept=".csv,text/csv"
                    disabled={reading}
                    onChange={(e) => read(e.target.files?.[0])}
                  />
                </label>
                {parsed && (
                  <div className="file-summary">
                    <FileSpreadsheet size={17} />
                    {parsed.rows.length} registros · delimitador “{parsed.delimiter}” ·{" "}
                    {parsed.headers.length} colunas
                  </div>
                )}
                <div className="form-grid three">
                  <label>
                    Início do relatório
                    <input
                      required
                      type="date"
                      aria-label="Início do relatório"
                      value={start}
                      onChange={(e) => setStart(e.target.value)}
                    />
                  </label>
                  <label>
                    Fim do relatório
                    <input
                      required
                      type="date"
                      aria-label="Fim do relatório"
                      value={end}
                      onChange={(e) => setEnd(e.target.value)}
                    />
                  </label>
                  <label>
                    Plataforma
                    <select value={platform} onChange={(e) => setPlatform(e.target.value)}>
                      <option>Google Ads</option>
                      <option>Meta Ads</option>
                      <option>Outra plataforma</option>
                    </select>
                  </label>
                </div>
                <p className="form-help">
                  O exemplo contém números fictícios. Para utilizá-lo, escolha o formato brasileiro
                  na próxima etapa.
                </p>
              </>
            )}
            {step === 2 && parsed && (
              <>
                <h2>Associe as colunas do arquivo</h2>
                <p className="muted">
                  Revise o reconhecimento automático. Cada coluna só pode ser usada uma vez.
                </p>
                <label className="number-format">
                  Formato dos números
                  <select value={locale} onChange={(e) => setLocale(e.target.value as "BR" | "US")}>
                    <option value="BR">Brasileiro · 1.234,56</option>
                    <option value="US">Internacional · 1,234.56</option>
                  </select>
                </label>
                <div className="mapping-grid">
                  {fields.map((f) => (
                    <label key={f}>
                      {fieldNames[f]}{" "}
                      <small>
                        {["name", "impressions", "clicks", "spend"].includes(f)
                          ? "OBRIGATÓRIO"
                          : "OPCIONAL"}
                      </small>
                      <select
                        value={mapping[f]}
                        onChange={(e) => setMapping({ ...mapping, [f]: Number(e.target.value) })}
                      >
                        <option value={-1}>Não informado</option>
                        {parsed.headers.map((h, i) => (
                          <option value={i} key={i}>
                            {h || `Coluna ${i + 1}`}
                          </option>
                        ))}
                      </select>
                    </label>
                  ))}
                </div>
                <div
                  className={
                    validation?.errors.length ? "validation-box invalid" : "validation-box"
                  }
                >
                  <strong>
                    {validation?.campaigns.length} registros válidos · {validation?.errors.length}{" "}
                    erros
                  </strong>
                  {validation?.errors.slice(0, 20).map((s, i) => (
                    <p key={i}>{s}</p>
                  ))}
                  {(validation?.errors.length ?? 0) > 20 && (
                    <p>Mais erros no arquivo. Corrija os registros e importe novamente.</p>
                  )}
                </div>
                <h3>Prévia dos dados normalizados</h3>
                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>Campanha</th>
                        <th>Impressões</th>
                        <th>Cliques</th>
                        <th>Gasto</th>
                        <th>Conversões</th>
                        <th>Receita</th>
                      </tr>
                    </thead>
                    <tbody>
                      {validation?.campaigns.slice(0, 5).map((c) => (
                        <tr key={c.id}>
                          <td>{c.name}</td>
                          <td>{number(c.impressions)}</td>
                          <td>{number(c.clicks)}</td>
                          <td>{money(c.spend, project.currency)}</td>
                          <td>{number(c.conversions, 1)}</td>
                          <td>{money(c.revenue, project.currency)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="form-help">
                  “—” é dado ausente, não zero. Conversões fracionárias são aceitas. Avisos de
                  consistência serão preservados na auditoria.
                </p>
              </>
            )}
            {step === 3 && validation && (
              <>
                <div className="confirm-mark">
                  <Check size={28} />
                </div>
                <h2>Pronto para investigar</h2>
                <p className="muted">
                  {file} · {validation.campaigns.length} campanhas · {platform}
                </p>
                <div className="summary-grid">
                  <div>
                    <div className="summary-label">PERÍODO</div>
                    <strong>
                      {start} → {end}
                    </strong>
                  </div>
                  <div>
                    <div className="summary-label">PROJETO</div>
                    <strong>
                      {project.name} · {project.currency}
                    </strong>
                  </div>
                  <div>
                    <div className="summary-label">OBJETIVO</div>
                    <strong>
                      {project.objective === "leads" ? "Captação de leads" : "E-commerce"}
                    </strong>
                  </div>
                  <div>
                    <div className="summary-label">AVISOS DE CONSISTÊNCIA</div>
                    <strong>
                      {validation.campaigns.reduce((n, c) => n + c.warnings.length, 0)}
                    </strong>
                  </div>
                </div>
                <div className="notice">
                  A confirmação salva o arquivo normalizado e executa uma auditoria com as metas
                  atuais. Revise seus limites em Metas e regras; exemplos não são benchmarks.
                </div>
                <p className="form-help">
                  Nenhum dado será enviado à API. Exporte um backup regularmente. Arquivos
                  reimportados com dados equivalentes são bloqueados.
                </p>
              </>
            )}
            {error && (
              <div className="error" role="alert">
                {error}
              </div>
            )}
            <div className="wizard-actions">
              {step > 1 ? (
                <button onClick={() => setStep(step - 1)} disabled={busy}>
                  <ArrowLeft size={16} />
                  Voltar
                </button>
              ) : (
                <Link className="text-link" href="/imports">
                  Cancelar
                </Link>
              )}
              {step < 3 ? (
                <button className="primary" disabled={reading} onClick={next}>
                  Continuar
                  <ArrowRight size={16} />
                </button>
              ) : (
                <button className="primary" disabled={busy} onClick={confirm}>
                  {busy ? "Salvando…" : "Confirmar e auditar"}
                  <Check size={16} />
                </button>
              )}
            </div>
          </section>
        </>
      )}
    </>
  );
}
