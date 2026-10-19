import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Folder, Plus, ArrowUpRight, Save } from "lucide-react";
import { PageHeading, StorageBanner } from "../components/traffic/common";
import { useTraffic } from "../components/traffic/workspace";
import { defaultGoals, type Project } from "../../shared/traffic/types";
import { date } from "../lib/format";
export default function Projects() {
  const { local, persist, select, notify, busy } = useTraffic();
  const [, navigate] = useLocation();
  const [editing, setEditing] = useState<string | null>(null),
    [name, setName] = useState(""),
    [objective, setObjective] = useState<Project["objective"]>("leads"),
    [currency, setCurrency] = useState<Project["currency"]>("BRL"),
    [platform, setPlatform] = useState("Google Ads"),
    [error, setError] = useState("");
  function edit(p: Project) {
    setEditing(p.id);
    setName(p.name);
    setObjective(p.objective);
    setCurrency(p.currency);
    setPlatform(p.platform);
    document.getElementById("project-name")?.focus();
  }
  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!name.trim()) {
      setError("Informe o nome do projeto.");
      return;
    }
    const existing = local.projects.find((p) => p.id === editing);
    const p: Project = {
      id: existing?.id ?? crypto.randomUUID(),
      name: name.trim(),
      objective,
      currency,
      platform,
      goals: existing?.goals ?? structuredClone(defaultGoals),
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    };
    try {
      await persist({
        ...local,
        projects: existing
          ? local.projects.map((x) => (x.id === p.id ? p : x))
          : [...local.projects, p],
      });
      select(p.id);
      notify(
        existing ? "Projeto atualizado." : "Projeto criado. Revise as metas antes da auditoria.",
      );
      if (!existing) navigate("/settings");
      else {
        setEditing(null);
        setName("");
      }
    } catch (err) {
      setError((err as Error).message);
    }
  }
  return (
    <>
      <PageHeading
        label="SEU WORKSPACE"
        title="Projetos"
        description="Uma empresa, um objetivo, um conjunto de metas. Tudo organizado localmente."
      />
      <StorageBanner />
      <div className="two-columns">
        <section className="panel">
          <div className="panel-head">
            <h2>{editing ? "Editar projeto" : "Criar um projeto"}</h2>
            <Plus size={18} />
          </div>
          <form className="padded form-stack" onSubmit={save}>
            <label>
              Nome do projeto
              <input
                id="project-name"
                aria-label="Nome do projeto"
                value={name}
                maxLength={120}
                required
                placeholder="Ex.: Clínica Aurora"
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label>
              Objetivo
              <select
                value={objective}
                onChange={(e) => setObjective(e.target.value as Project["objective"])}
              >
                <option value="leads">Captação de leads</option>
                <option value="ecommerce">E-commerce</option>
              </select>
            </label>
            <div className="form-grid">
              <label>
                Plataforma
                <select value={platform} onChange={(e) => setPlatform(e.target.value)}>
                  <option>Google Ads</option>
                  <option>Meta Ads</option>
                  <option>Outra plataforma</option>
                </select>
              </label>
              <label>
                Moeda
                <select
                  value={currency}
                  disabled={!!editing && local.imports.some((i) => i.projectId === editing)}
                  onChange={(e) => setCurrency(e.target.value as Project["currency"])}
                >
                  <option value="BRL">BRL · Real</option>
                  <option value="USD">USD · Dólar</option>
                  <option value="EUR">EUR · Euro</option>
                </select>
              </label>
            </div>
            <p className="form-help">
              Moeda bloqueada após importar dados para evitar reinterpretar valores. Um projeto não
              mistura moedas. Metas iniciais são exemplos, não benchmarks.
            </p>
            {error && (
              <div className="error" role="alert">
                {error}
              </div>
            )}
            <div className="form-actions">
              <button className="primary" disabled={busy}>
                <Save size={16} />
                {busy ? "Salvando…" : editing ? "Salvar alterações" : "Criar projeto"}
              </button>
              {editing && (
                <button
                  type="button"
                  onClick={() => {
                    setEditing(null);
                    setName("");
                  }}
                >
                  Cancelar
                </button>
              )}
            </div>
          </form>
        </section>
        <section className="panel">
          <div className="panel-head">
            <h2>Meus projetos</h2>
            <span className="count-pill">{local.projects.length}</span>
          </div>
          {!local.projects.length ? (
            <div className="empty-small">
              <Folder size={30} />
              <h3>Seu espaço está pronto.</h3>
              <p>
                Crie o primeiro projeto ao lado. A demonstração permanece disponível no seletor.
              </p>
            </div>
          ) : (
            <div className="project-list">
              {local.projects.map((p) => (
                <article key={p.id}>
                  <div className="project-card-icon">
                    <Folder size={20} />
                  </div>
                  <div>
                    <h3>{p.name}</h3>
                    <p>
                      {p.objective === "leads" ? "Leads" : "E-commerce"} · {p.platform} ·{" "}
                      {p.currency}
                    </p>
                    <small>Criado em {date(p.createdAt)}</small>
                  </div>
                  <div className="project-card-actions">
                    <button onClick={() => edit(p)}>Editar</button>
                    <Link
                      className="button"
                      href="/"
                      onClick={() => select(p.id)}
                      aria-label={`Abrir ${p.name}`}
                    >
                      <ArrowUpRight size={17} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
