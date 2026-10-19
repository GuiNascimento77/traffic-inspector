import type { Campaign } from "./types";
export const ratio = (n: number | null, d: number, scale = 1): number | null =>
  n === null || d <= 0 ? null : (n / d) * scale;
export function metrics(
  c: Pick<Campaign, "impressions" | "clicks" | "spend" | "conversions" | "revenue">,
) {
  return {
    ctr: ratio(c.clicks, c.impressions, 100),
    cpc: ratio(c.spend, c.clicks),
    cpm: ratio(c.spend, c.impressions, 1000),
    conversionRate: ratio(c.conversions, c.clicks, 100),
    cpa: c.conversions === null ? null : ratio(c.spend, c.conversions),
    roas: ratio(c.revenue, c.spend),
  };
}
export function totals(campaigns: Campaign[]) {
  const total = campaigns.reduce(
    (a, c) => ({
      impressions: a.impressions + c.impressions,
      clicks: a.clicks + c.clicks,
      spend: a.spend + c.spend,
      conversions: a.conversions + (c.conversions ?? 0),
      revenue: a.revenue + (c.revenue ?? 0),
    }),
    { impressions: 0, clicks: 0, spend: 0, conversions: 0, revenue: 0 },
  );
  const conversionsCoverage = campaigns.filter((c) => c.conversions !== null).length;
  const revenueCoverage = campaigns.filter((c) => c.revenue !== null).length;
  return {
    ...total,
    ...metrics({
      ...total,
      conversions:
        conversionsCoverage === campaigns.length && campaigns.length > 0 ? total.conversions : null,
      revenue: revenueCoverage === campaigns.length && campaigns.length > 0 ? total.revenue : null,
    }),
    conversionsCoverage,
    revenueCoverage,
    count: campaigns.length,
  };
}
