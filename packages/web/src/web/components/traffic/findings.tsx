import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, AlertTriangle, Check, X, Save } from "lucide-react";
import { useTraffic } from "./workspace";
import { ruleNames, type Audit, type Finding, type Status } from "../../../shared/traffic/types";
export function FindingList({ audit, compact = false }: { audit: Audit; compact?: boolean }) {
  const { isDemo, local, persist, notify, busy } = useTraffic();
  const [search, setSearch] = useState(""),
    [rule, setRule] = useState("all"),
    [status, setStatus] = useState("all"),
    [priority, setPriority] = useState("all");
  const [selected, setSelected] = useState<Finding | null>(null),
    [note, setNote] = useState(""),
    [editStatus, setEditStatus] = useState<Status>("Pendente");
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (selected) dialog.current?.showModal();
    else dialog.current?.close();
  }, [selected]);
  const list = audit.findings.filter(
    (f) =>
      f.campaign.toLowerCase().includes(search.toLowerCase()) &&
      (rule === "all" || f.rule === rule) &&
      (status === "all" || f.status === status) &&
      (priority === "all" || f.priority === priority),
  );
  function open(f: Finding) {
    setSelected(f);
    setNote(f.note);
    setEditStatus(f.status);
  }
  async function save() {
    if (!selected || isDemo) return;
    try {
      await persist({
        ...local,
        audits: local.audits.map((a) =>
          a.id === audit.id
            ? {
                ...a,
                findings: a.findings.map((f) =>
                  f.id === selected.id ? { ...f, note, status: editStatus } : f,
                ),
              }
            : a,
        ),
      });
      setSelected(null);
      notify("Nota e status salvos neste navegador.");
    } catch (e) {
      notify((e as Error).message);
    }
  }
  return (
    <>
      {!compact && (
        <div className="filters">
          <input
            aria-label="Buscar campanha"
            placeholder="Buscar campanha…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select aria-label="Filtrar regra" value={rule} onChange={(e) => setRule(e.target.value)}>
            <option value="all">Todas as regras</option>
            {Object.entries(ruleNames).map(([k, v]) => (
              <option value={k} key={k}>
                {v}
              </option>
            ))}
          </select>
          <select
            aria-label="Filtrar prioridade"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            <option value="all">Todas as prioridades</option>
            {["Alta", "Média", "Baixa"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <select
            aria-label="Filtrar status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="all">Todos os status</option>
            {["Pendente", "Em investigação", "Resolvido", "Descartado"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
      )}
      <div className="finding-list">
        {(compact ? list.slice(0, 4) : list).map((f) => (
          <button className="finding-row" key={f.id} onClick={() => open(f)}>
            <div
              className={`finding-icon ${f.priority === "Alta" ? "high" : f.priority === "Média" ? "medium" : "low"}`}
            >
              {f.status === "Resolvido" ? <Check size={18} /> : <AlertTriangle size={18} />}
            </div>
            <div className="finding-main">
              <div className="finding-title">
                {f.title}
                <span
                  className={`priority ${f.priority === "Alta" ? "high" : f.priority === "Média" ? "medium" : "low"}`}
                >
                  {f.priority}
                </span>
              </div>
              <span className="finding-campaign">{f.campaign}</span>
              {!compact && <p>{f.evidence}</p>}
            </div>
            <span className="finding-state">{compact ? "Investigar" : f.status}</span>
            <ArrowUpRight size={16} />
          </button>
        ))}
        {!list.length && (
          <div className="empty-small">
            <Check size={23} />
            <strong>Nenhum achado aqui.</strong>
            <p>
              {audit.findings.length
                ? "Ajuste os filtros para ver outros resultados."
                : "Nenhuma regra disparou com estes dados e critérios. Isso não garante que a campanha esteja otimizada."}
            </p>
          </div>
        )}
      </div>
      <dialog ref={dialog} className="finding-dialog" onCancel={() => setSelected(null)}>
        {selected && (
          <div>
            <header className="dialog-head">
              <div className="eyebrow">EVIDÊNCIA / MOTOR {audit.engine}</div>
              <button aria-label="Fechar detalhes" onClick={() => setSelected(null)}>
                <X size={18} />
              </button>
            </header>
            <span className={`priority ${selected.priority === "Alta" ? "high" : "medium"}`}>
              Prioridade {selected.priority.toLowerCase()}
            </span>
            <h2>{selected.title}</h2>
            <p className="muted">{selected.campaign}</p>
            <div className="evidence-box">
              <div className="evidence-label">O QUE OBSERVAMOS</div>
              <p>{selected.evidence}</p>
              <div className="evidence-label">CRITÉRIO DESTA AUDITORIA</div>
              <p>{selected.criterion}</p>
            </div>
            <h3>Próximo passo sugerido</h3>
            <p className="suggestion">{selected.suggestion}</p>
            <div className="form-grid">
              <label>
                Status
                <select
                  value={editStatus}
                  disabled={isDemo}
                  onChange={(e) => setEditStatus(e.target.value as Status)}
                >
                  {["Pendente", "Em investigação", "Resolvido", "Descartado"].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
            </div>
            <label className="form-label">
              Notas da investigação
              <textarea
                aria-label="Notas da investigação"
                disabled={isDemo}
                maxLength={10000}
                placeholder="O que você verificou? Qual foi a decisão?"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </label>
            {isDemo ? (
              <div className="notice">
                Demonstração somente leitura. Crie um projeto para salvar suas investigações.
              </div>
            ) : (
              <button className="primary" disabled={busy} onClick={save}>
                <Save size={16} />
                {busy ? "Salvando…" : "Salvar investigação"}
              </button>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}
