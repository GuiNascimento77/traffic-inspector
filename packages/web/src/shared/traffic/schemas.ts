import { z } from "zod";
const nonnegative = z.number().finite().nonnegative();
export const goalsSchema = z.object({
  cpa: z.number().finite().positive(),
  ctr: z.number().finite().positive().max(100),
  roas: z.number().finite().positive(),
  zeroSpend: z.number().finite().positive(),
  minConversions: z.number().finite().positive(),
  minImpressions: z.number().int().positive(),
  minSpend: z.number().finite().positive(),
  enabled: z.array(z.enum(["zero", "cpa", "ctr", "roas", "quality"])),
});
const campaign = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(500),
  impressions: nonnegative.int(),
  clicks: nonnegative.int(),
  spend: nonnegative,
  conversions: nonnegative.nullable(),
  revenue: nonnegative.nullable(),
  warnings: z.array(z.string().max(2000)),
});
const project = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(120),
  objective: z.enum(["leads", "ecommerce"]),
  currency: z.enum(["BRL", "USD", "EUR"]),
  platform: z.string().min(1),
  goals: goalsSchema,
  createdAt: z.string().datetime(),
});
const record = z
  .object({
    id: z.string().min(1),
    projectId: z.string(),
    filename: z.string(),
    platform: z.string(),
    start: z.string().date(),
    end: z.string().date(),
    fingerprint: z.string(),
    campaigns: z.array(campaign).max(20000),
    createdAt: z.string().datetime(),
  })
  .refine((r) => r.start <= r.end, "Período inválido");
const finding = z.object({
  id: z.string(),
  campaignId: z.string(),
  campaign: z.string(),
  rule: z.enum(["zero", "cpa", "ctr", "roas", "quality"]),
  title: z.string(),
  priority: z.enum(["Alta", "Média", "Baixa"]),
  evidence: z.string(),
  criterion: z.string(),
  suggestion: z.string(),
  status: z.enum(["Pendente", "Em investigação", "Resolvido", "Descartado"]),
  note: z.string().max(10000),
});
const audit = z.object({
  id: z.string(),
  projectId: z.string(),
  importId: z.string(),
  createdAt: z.string().datetime(),
  engine: z.string(),
  goals: goalsSchema,
  findings: z.array(finding),
  skipped: z.array(z.string()),
});
export const stateSchema = z
  .object({
    version: z.literal(1),
    projects: z.array(project).max(1000),
    imports: z.array(record).max(5000),
    audits: z.array(audit).max(5000),
  })
  .superRefine((s, ctx) => {
    const error = (message: string) => ctx.addIssue({ code: "custom", message });
    for (const list of [s.projects, s.imports, s.audits])
      if (new Set(list.map((x) => x.id)).size !== list.length) error("IDs duplicados");
    for (const i of s.imports)
      if (!s.projects.some((p) => p.id === i.projectId)) error("Importação sem projeto");
    for (const a of s.audits)
      if (!s.imports.some((i) => i.id === a.importId && i.projectId === a.projectId))
        error("Auditoria sem importação correspondente");
  });
