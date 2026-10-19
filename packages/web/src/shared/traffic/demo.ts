import { defaultGoals, type State, type ImportRecord, type Project } from "./types";
import { runAudit } from "./audit";
export const demoProject: Project = {
  id: "demo",
  name: "Loja Horizonte",
  objective: "ecommerce",
  currency: "BRL",
  platform: "Google Ads",
  goals: { ...defaultGoals, cpa: 80 },
  createdAt: "2026-10-01T12:00:00.000Z",
};
export const demoImport: ImportRecord = {
  id: "demo-import",
  projectId: "demo",
  filename: "campanhas-demonstracao.csv",
  platform: "Google Ads",
  start: "2026-10-01",
  end: "2026-10-15",
  fingerprint: "demo",
  createdAt: "2026-10-16T12:00:00.000Z",
  campaigns: [
    {
      id: "1",
      name: "Pesquisa · Marca",
      impressions: 48000,
      clicks: 2880,
      spend: 2100,
      conversions: 94,
      revenue: 17860,
      warnings: [],
    },
    {
      id: "2",
      name: "Performance Max · Catálogo",
      impressions: 185000,
      clicks: 2960,
      spend: 4850,
      conversions: 67,
      revenue: 12800,
      warnings: [],
    },
    {
      id: "3",
      name: "Pesquisa · Novos clientes",
      impressions: 52000,
      clicks: 1820,
      spend: 3600,
      conversions: 18,
      revenue: 5200,
      warnings: [],
    },
    {
      id: "4",
      name: "Display · Prospecção",
      impressions: 240000,
      clicks: 720,
      spend: 1260,
      conversions: 0,
      revenue: 0,
      warnings: [],
    },
    {
      id: "5",
      name: "Shopping · Mais vendidos",
      impressions: 86000,
      clicks: 2322,
      spend: 2840,
      conversions: 53,
      revenue: 11200,
      warnings: [],
    },
    {
      id: "6",
      name: "Remarketing · Carrinho",
      impressions: 35000,
      clicks: 1050,
      spend: 890,
      conversions: 34,
      revenue: 7140,
      warnings: [],
    },
  ],
};
const demoAudit = runAudit(demoImport, demoProject.goals);
demoAudit.id = "demo-audit";
demoAudit.createdAt = "2026-10-16T12:00:00.000Z";
export const demoState: State = {
  version: 1,
  projects: [demoProject],
  imports: [demoImport],
  audits: [demoAudit],
};
