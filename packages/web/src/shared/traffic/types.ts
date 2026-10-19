export type Objective = "leads" | "ecommerce";
export type Rule = "zero" | "cpa" | "ctr" | "roas" | "quality";
export type Status = "Pendente" | "Em investigação" | "Resolvido" | "Descartado";
export interface Goals {
  cpa: number;
  ctr: number;
  roas: number;
  zeroSpend: number;
  minConversions: number;
  minImpressions: number;
  minSpend: number;
  enabled: Rule[];
}
export interface Project {
  id: string;
  name: string;
  objective: Objective;
  currency: "BRL" | "USD" | "EUR";
  platform: string;
  goals: Goals;
  createdAt: string;
}
export interface Campaign {
  id: string;
  name: string;
  impressions: number;
  clicks: number;
  spend: number;
  conversions: number | null;
  revenue: number | null;
  warnings: string[];
}
export interface ImportRecord {
  id: string;
  projectId: string;
  filename: string;
  platform: string;
  start: string;
  end: string;
  fingerprint: string;
  campaigns: Campaign[];
  createdAt: string;
}
export interface Finding {
  id: string;
  campaignId: string;
  campaign: string;
  rule: Rule;
  title: string;
  priority: "Alta" | "Média" | "Baixa";
  evidence: string;
  criterion: string;
  suggestion: string;
  status: Status;
  note: string;
}
export interface Audit {
  id: string;
  projectId: string;
  importId: string;
  createdAt: string;
  engine: string;
  goals: Goals;
  findings: Finding[];
  skipped: string[];
}
export interface State {
  version: 1;
  projects: Project[];
  imports: ImportRecord[];
  audits: Audit[];
}
export const defaultGoals: Goals = {
  cpa: 60,
  ctr: 1,
  roas: 3,
  zeroSpend: 300,
  minConversions: 3,
  minImpressions: 1000,
  minSpend: 100,
  enabled: ["zero", "cpa", "ctr", "roas", "quality"],
};
export const ruleNames: Record<Rule, string> = {
  zero: "Gasto sem conversões",
  cpa: "CPA acima da meta",
  ctr: "CTR abaixo do limite",
  roas: "ROAS abaixo da meta",
  quality: "Qualidade dos dados",
};
