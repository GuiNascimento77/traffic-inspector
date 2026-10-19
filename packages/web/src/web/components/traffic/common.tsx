import { Link } from "wouter";
import { ArrowUpRight, FlaskConical, ShieldCheck, Download, Printer } from "lucide-react";
import type { ReactNode } from "react";
import { useTraffic } from "./workspace";
import { download, period } from "../../lib/format";
import { findingsCSV } from "../../../shared/traffic/export";
export function PageHeading({
  label,
  title,
  description,
  actions,
}: {
  label: string;
  title: string;
  description: string;
  actions?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">
          <span className="green">/</span> {label}
        </div>
        <h1>
          {title}
          <span className="green">.</span>
        </h1>
        <p>{description}</p>
      </div>
      <div className="heading-actions">{actions}</div>
    </div>
  );
}
export function StorageBanner() {
  const { isDemo } = useTraffic();
  return (
    <div className={`notice ${isDemo ? "demo-notice" : ""}`}>
      {isDemo ? <FlaskConical size={17} /> : <ShieldCheck size={17} />}
      <div>
        <strong>
          {isDemo ? "Explore sem conectar nenhuma conta." : "Salvo somente neste navegador."}
        </strong>{" "}
        {isDemo
          ? "Você está vendo campanhas e metas fictícias."
          : "Exporte um backup para não perder seus dados."}
      </div>
      <Link href={isDemo ? "/projects" : "/settings"}>
        {isDemo ? "Criar meu projeto" : "Fazer backup"}
        <ArrowUpRight size={15} />
      </Link>
    </div>
  );
}
export function Empty({
  title,
  text,
  href,
  action,
}: {
  title: string;
  text: string;
  href: string;
  action: string;
}) {
  return (
    <div className="empty">
      <div className="empty-bracket">[ + ]</div>
      <h2>{title}</h2>
      <p>{text}</p>
      <Link className="button primary" href={href}>
        {action}
        <ArrowUpRight size={15} />
      </Link>
    </div>
  );
}
export function ExportButtons() {
  const { project, audit, record } = useTraffic();
  return (
    <>
      <button
        disabled={!audit || !record}
        onClick={() =>
          audit &&
          record &&
          download(
            findingsCSV(audit, project.name, period(record.start, record.end)),
            "traffic-inspector-achados.csv",
            "text/csv",
          )
        }
      >
        <Download size={15} />
        Exportar CSV
      </button>
      <button disabled={!audit} onClick={() => window.print()} aria-label="Imprimir relatório">
        <Printer size={15} />
      </button>
    </>
  );
}
