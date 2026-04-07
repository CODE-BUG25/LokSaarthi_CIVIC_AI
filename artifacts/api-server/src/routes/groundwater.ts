import { Router } from "express";
import { db } from "@workspace/db";
import { wardsTable, groundwaterReadingsTable, groundwaterPredictionsTable } from "@workspace/db";
import { eq, and, like, sql } from "drizzle-orm";
import {
  ListWardsQueryParams,
  GetWardParams,
  ListGroundwaterReadingsQueryParams,
  ListPredictionsQueryParams,
  GetInsarTimeseriesQueryParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/wards", async (req, res) => {
  const parsed = ListWardsQueryParams.safeParse(req.query);
  const params = parsed.success ? parsed.data : {};
  
  const conditions = [];
  if (params.city) conditions.push(like(wardsTable.city, `%${params.city}%`));
  if (params.riskLevel) conditions.push(eq(wardsTable.riskLevel, params.riskLevel));
  
  const rows = conditions.length > 0
    ? await db.select().from(wardsTable).where(and(...conditions))
    : await db.select().from(wardsTable);
  res.json(rows);
});

router.get("/cities", async (req, res) => {
  const search = req.query.q as string | undefined;
  
  const rows = await db.selectDistinct({ city: wardsTable.city, state: wardsTable.state })
    .from(wardsTable)
    .where(search ? like(wardsTable.city, `%${search}%`) : undefined)
    .orderBy(wardsTable.city);
  
  res.json(rows.map(r => ({ city: r.city, state: r.state })));
});

router.get("/wards/:id", async (req, res) => {
  const { id } = GetWardParams.parse({ id: Number(req.params.id) });
  const [row] = await db.select().from(wardsTable).where(eq(wardsTable.id, id));
  if (!row) return res.status(404).json({ error: "Not found" });
  
  const readings = await db.select().from(groundwaterReadingsTable)
    .where(eq(groundwaterReadingsTable.wardId, id));
  const predictions = await db.select().from(groundwaterPredictionsTable)
    .where(eq(groundwaterPredictionsTable.wardId, id));
  
  const predictedIn6 = predictions.find(p => p.predictionDate.includes("2025"));
  const predictedIn12 = predictions.find(p => p.predictionDate.includes("2026"));
  
  const detail = {
    ...row,
    predictedDepthIn6Months: predictedIn6?.predictedDepth ?? row.currentDepth + row.depletionRate * 0.5,
    predictedDepthIn12Months: predictedIn12?.predictedDepth ?? row.currentDepth + row.depletionRate,
  };
  
  res.json(detail);
});

router.get("/readings", async (req, res) => {
  const parsed = ListGroundwaterReadingsQueryParams.safeParse(req.query);
  const params = parsed.success ? parsed.data : {};
  
  const conditions = [];
  if (params.wardId) conditions.push(eq(groundwaterReadingsTable.wardId, params.wardId));
  
  const rows = conditions.length > 0
    ? await db.select().from(groundwaterReadingsTable).where(and(...conditions))
    : await db.select().from(groundwaterReadingsTable);
  res.json(rows.sort((a, b) => a.date.localeCompare(b.date)));
});

router.get("/predictions", async (req, res) => {
  const parsed = ListPredictionsQueryParams.safeParse(req.query);
  const params = parsed.success ? parsed.data : {};
  
  const conditions = [];
  if (params.wardId) conditions.push(eq(groundwaterPredictionsTable.wardId, params.wardId));
  
  const rows = conditions.length > 0
    ? await db.select().from(groundwaterPredictionsTable).where(and(...conditions))
    : await db.select().from(groundwaterPredictionsTable);
  res.json(rows.sort((a, b) => a.predictionDate.localeCompare(b.predictionDate)));
});

router.get("/stats/city-risk", async (_req, res) => {
  const wards = await db.select().from(wardsTable);
  const cityMap: Record<string, { state: string; wards: typeof wards }> = {};
  for (const w of wards) {
    if (!cityMap[w.city]) cityMap[w.city] = { state: w.state, wards: [] };
    cityMap[w.city].wards.push(w);
  }
  
  const result = Object.entries(cityMap).map(([city, { state, wards: cityWards }]) => {
    const avgDepletion = cityWards.reduce((s, w) => s + w.depletionRate, 0) / cityWards.length;
    const firstWard = cityWards[0];
    const estimatedYear = firstWard?.estimatedDayZero ?? (() => {
      const depth = cityWards.reduce((s, w) => s + w.currentDepth, 0) / cityWards.length;
      const yearsLeft = Math.max(0, (100 - depth) / avgDepletion);
      const y = Math.round(2025 + yearsLeft);
      return y >= 2100 ? "2100+" : String(y);
    })();
    return {
      city,
      state,
      totalWards: cityWards.length,
      criticalWards: cityWards.filter(w => w.riskLevel === "critical").length,
      highRiskWards: cityWards.filter(w => w.riskLevel === "high").length,
      avgDepletionRate: avgDepletion,
      estimatedYearZero: estimatedYear,
    };
  }).sort((a, b) => b.avgDepletionRate - a.avgDepletionRate);
  
  res.json(result);
});

router.get("/stats/insar-timeseries", async (req, res) => {
  const parsed = GetInsarTimeseriesQueryParams.safeParse(req.query);
  const params = parsed.success ? parsed.data : {};
  
  const cities = params.city
    ? [params.city]
    : ["Ludhiana", "Gurugram", "New Delhi", "Meerut", "Jaipur"];
  
  const result = [];
  const cityConfig: Record<string, number> = {
    Ludhiana: -18, "New Delhi": -23, Gurugram: -22, Meerut: -12, Jaipur: -14,
    Nashik: -8, Noida: -19, Faridabad: -20, Bikaner: -8, Jodhpur: -10,
  };
  
  for (const city of cities) {
    const baseDrop = cityConfig[city] ?? -10;
    for (let year = 2016; year <= 2024; year++) {
      for (let month = 1; month <= 12; month += 3) {
        const progress = ((year - 2016) * 12 + month) / 108;
        const subsidence = baseDrop * progress + (Math.random() - 0.5) * 1.5;
        result.push({
          date: `${year}-${String(month).padStart(2, "0")}-01`,
          subsidenceMm: Math.round(subsidence * 10) / 10,
          city,
        });
      }
    }
  }
  
  res.json(result.sort((a, b) => a.date.localeCompare(b.date)));
});

export default router;
