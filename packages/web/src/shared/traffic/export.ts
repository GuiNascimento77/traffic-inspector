import Papa from "papaparse";
import { stateSchema } from "./schemas";
import type { Audit, State } from "./types";
export function findingsCSV(audit: Audit, project: string, period: string) {
  const rows = audit.findings.map((f) => ({
    Projeto: project,
    Período: period,
    Campanha: f.campaign,
    Prioridade: f.priority,
    Regra: f.title,
    Evidência: f.evidence,
    Critério: f.criterion,
    Sugestão: f.suggestion,
    Status: f.status,
    Nota: f.note,
    Motor: audit.engine,
  }));
  return (
    "﻿" +
    Papa.unparse(
      rows.length
        ? rows
        : [
            {
              Projeto: project,
              Período: period,
              Resultado: "Sem achados para os critérios utilizados",
            },
          ],
      { delimiter: ";", escapeFormulae: true },
    )
  );
}
export function restoreBackup(current: State, raw: unknown): State {
  const backup = stateSchema.parse(raw);
  const projectIds = new Map(backup.projects.map((p) => [p.id, crypto.randomUUID()]));
  const importIds = new Map(backup.imports.map((i) => [i.id, crypto.randomUUID()]));
  return stateSchema.parse({
    version: 1,
    projects: [
      ...current.projects,
      ...backup.projects.map((p) => ({
        ...p,
        id: projectIds.get(p.id)!,
        name: `${p.name.slice(0, 107)} (restaurado)`,
      })),
    ],
    imports: [
      ...current.imports,
      ...backup.imports.map((i) => ({
        ...i,
        id: importIds.get(i.id)!,
        projectId: projectIds.get(i.projectId)!,
      })),
    ],
    audits: [
      ...current.audits,
      ...backup.audits.map((a) => ({
        ...a,
        id: crypto.randomUUID(),
        importId: importIds.get(a.importId)!,
        projectId: projectIds.get(a.projectId)!,
        findings: a.findings.map((f) => ({ ...f, id: crypto.randomUUID() })),
      })),
    ],
  });
}
