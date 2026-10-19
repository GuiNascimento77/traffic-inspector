import { Link, useLocation } from "wouter";
import {
  Activity,
  LayoutDashboard,
  Folder,
  Upload,
  ScanLine,
  SlidersHorizontal,
  BookOpen,
  ArrowUpRight,
  ShieldCheck,
  Menu,
  X,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { useTraffic } from "./workspace";
const nav = [
  { href: "/", text: "Visão geral", icon: LayoutDashboard },
  { href: "/projects", text: "Projetos", icon: Folder },
  { href: "/imports", text: "Importações", icon: Upload },
  { href: "/audits", text: "Auditorias", icon: ScanLine },
  { href: "/settings", text: "Metas e regras", icon: SlidersHorizontal },
];
export function Shell({ children }: { children: ReactNode }) {
  const [location] = useLocation(),
    [open, setOpen] = useState(false);
  const { project, local, select, isDemo } = useTraffic();
  return (
    <div className="app-shell">
      <aside className={open ? "sidebar open" : "sidebar"}>
        <Link href="/" className="brand">
          <span className="brand-icon">
            <Activity size={22} />
          </span>
          <span>
            traffic<span className="green">inspector</span>
            <small>AUDITORIA DE CAMPANHAS</small>
          </span>
        </Link>
        <div className="sidebar-label">WORKSPACE</div>
        <label className="sr-only" htmlFor="project-select">
          Projeto selecionado
        </label>
        <select
          id="project-select"
          className="project-select"
          value={project.id}
          onChange={(e) => select(e.target.value)}
        >
          <option value="demo">Loja Horizonte · Demo</option>
          {local.projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <div className="sidebar-label section-label">ANÁLISE</div>
        <nav>
          {nav.map(({ href, text, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className={`nav-item ${(href === "/" ? location === "/" : location.startsWith(href)) ? "active" : ""}`}
            >
              <Icon size={17} />
              {text}
              {href === "/audits" && <span className="nav-dot" />}
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <Link href="/guide" className="nav-item">
            <BookOpen size={17} />
            Guia do Inspector
            <ArrowUpRight size={14} />
          </Link>
          <div className="local-box">
            <ShieldCheck size={17} />
            <div>
              Local por natureza<small>Seus dados ficam no navegador.</small>
            </div>
          </div>
          <div className="sidebar-foot">
            <span className="live-dot" />
            ENGINE v1.0.0 <span>WEB</span>
          </div>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <button
            className="mobile-menu"
            aria-label="Abrir navegação"
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
          <div className="breadcrumb">
            Workspace <span>/</span>
            <strong>{project.name}</strong>
          </div>
          <div className="topbar-right">
            <span className="environment">
              <span className="live-dot" />
              {isDemo ? "MODO DEMONSTRAÇÃO" : "ARMAZENAMENTO LOCAL"}
            </span>
            <div className="avatar">TI</div>
          </div>
        </header>
        <main>{children}</main>
        <footer className="page-footer">
          <span>
            TRAFFIC INSPECTOR <span className="dim">/ v1.0.0</span>
          </span>
          <span>Dados claros. Decisões conscientes.</span>
        </footer>
      </div>
    </div>
  );
}
