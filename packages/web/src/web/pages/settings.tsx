import { useEffect, useState } from "react";
import { Save, Download, Upload, SlidersHorizontal } from "lucide-react";
import { PageHeading, StorageBanner } from "../components/traffic/common";
import { useTraffic } from "../components/traffic/workspace";
import { ruleNames, type Goals, type Rule } from "../../shared/traffic/types";
import { goalsSchema } from "../../shared/traffic/schemas";
import { restoreBackup } from "../../shared/traffic/export";
import { download } from "../lib/format";
const labels: { key: Exclude<keyof Goals, "enabled">; label: string; help: string }[] = [
  { key: "cpa", label: "Meta de CPA", help: "Custo máximo desejado por conversão." },
  { key: "ctr", label: "Limite de CTR (%)", help: "Investigar abaixo deste percentual." },
  { key: "roas", label: "Meta de ROAS (×)", help: "Receita atribuída dividida pelo gasto." },
  {
    key: "zeroSpend",
    label: "Gasto sem conversão",
    help: "Investigar gasto acima deste valor com zero conversões.",
  },
  {
    key: "minConversions",
    label: "Mínimo de conversões",
    help: "Volume mínimo antes de avaliar CPA; fracionário permitido.",
  },
  {
    key: "minImpressions",
    label: "Mínimo de impressões",
    help: "Volume mínimo antes de avaliar CTR; número inteiro.",
  },
  {
    key: "minSpend",
    label: "Gasto mínimo para ROAS",
    help: "Evita avaliar retorno com investimento muito pequeno.",
  },
];
export default function Settings() {
  const { project, isDemo, local, persist, notify, busy } = useTraffic();
  const [goals, setGoals] = useState(project.goals),
    [error, setError] = useState(""),
    [restoreError, setRestoreError] = useState(""),
    [restoring, setRestoring] = useState(false);
  useEffect(() => {
    setGoals(project.goals);
    setError("");
  }, [project.id, project.goals]);
  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const result = goalsSchema.safeParse(goals);
    if (!result.success) {
      setError("Use metas positivas e finitas, CTR até 100 e impressões inteiras.");
      return;
    }
    try {
      await persist({
        ...local,
        projects: local.projects.map((p) =>
          p.id === project.id ? { ...p, goals: result.data } : p,
        ),
      });
      notify("Metas salvas. Execute uma nova auditoria para aplicar os critérios.");
    } catch (e) {
      setError((e as Error).message);
    }
  }
  async function restore(file?: File) {
    if (!file) return;
    setRestoring(true);
    setRestoreError("");
    try {
      if (file.size > 20 * 1024 * 1024) throw new Error("Backup acima do limite de 20 MB.");
      const next = restoreBackup(local, JSON.parse(await file.text()));
      await persist(next);
      notify("Backup restaurado em projetos adicionais. Os projetos atuais foram preservados.");
    } catch {
      setRestoreError(
        "Backup inválido ou armazenamento indisponível. Nenhum projeto existente foi sobrescrito. Verifique o arquivo e o espaço disponível.",
      );
    } finally {
      setRestoring(false);
    }
  }
  return (
    <>
      <PageHeading
        label="CONFIGURAÇÃO / CRITÉRIOS"
        title="Suas metas. Suas regras"
        description="Defina o que importa para este projeto. Não existe um benchmark universal."
      />
      <StorageBanner />
      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>Critérios de investigação</h2>
            <p>
              {project.name} · valores monetários em {project.currency}
            </p>
          </div>
          <SlidersHorizontal size={18} />
        </div>
        <form className="padded" onSubmit={save}>
          <div className="goals-grid">
            {labels.map(({ key, label, help }) => (
              <label key={key}>
                {label}
                <input
                  aria-label={label}
                  type="number"
                  disabled={isDemo}
                  value={Number.isNaN(goals[key]) ? "" : goals[key]}
                  min={key === "minImpressions" ? 1 : 0.001}
                  max={key === "ctr" ? 100 : undefined}
                  step={key === "minImpressions" ? 1 : "any"}
                  required
                  onChange={(e) => setGoals({ ...goals, [key]: e.target.valueAsNumber })}
                />
                <small>{help}</small>
              </label>
            ))}
          </div>
          <h3 className="subheading">Regras ativas</h3>
          <div className="rule-toggles">
            {Object.entries(ruleNames).map(([key, label]) => (
              <label key={key}>
                <input
                  disabled={isDemo}
                  aria-label={label}
                  type="checkbox"
                  checked={goals.enabled.includes(key as Rule)}
                  onChange={(e) =>
                    setGoals({
                      ...goals,
                      enabled: e.target.checked
                        ? [...goals.enabled, key as Rule]
                        : goals.enabled.filter((r) => r !== key),
                    })
                  }
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
          {error && (
            <div className="error" role="alert">
              {error}
            </div>
          )}
          <div className="form-actions">
            <button className="primary" disabled={isDemo || busy}>
              <Save size={16} />
              {busy ? "Salvando…" : "Salvar metas e regras"}
            </button>
            <p className="form-help">
              {isDemo
                ? "Metas ilustrativas e somente leitura na demonstração."
                : "Auditorias anteriores mantêm seus próprios critérios."}
            </p>
          </div>
        </form>
      </section>
      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>Backup e restauração</h2>
            <p>Seu histórico é local. Mantenha uma cópia segura.</p>
          </div>
        </div>
        <div className="padded">
          <div className="backup-info">
            <strong>
              {local.projects.length} projetos · {local.imports.length} importações ·{" "}
              {local.audits.length} auditorias
            </strong>
            <p>
              Limpar os dados do navegador, trocar de dispositivo ou mudar o domínio não transfere
              seu histórico. O backup contém campanhas e notas: trate-o como um arquivo privado.
            </p>
          </div>
          <div className="form-actions">
            <button
              onClick={() =>
                download(
                  JSON.stringify(local, null, 2),
                  `traffic-inspector-backup-${new Date().toISOString().slice(0, 10)}.json`,
                  "application/json",
                )
              }
            >
              <Download size={16} />
              Exportar backup
            </button>
            <label className="button file-button">
              <Upload size={16} />
              {restoring ? "Restaurando…" : "Restaurar backup"}
              <input
                aria-label="Restaurar backup"
                type="file"
                accept=".json,application/json"
                disabled={busy || restoring}
                onChange={(e) => {
                  restore(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </label>
          </div>
          {restoreError && (
            <div className="error" role="alert">
              {restoreError}
            </div>
          )}
          <p className="form-help">
            Restauração validada, em projetos adicionais marcados “restaurado”. Não substitui os
            existentes.
          </p>
        </div>
      </section>
    </>
  );
}
