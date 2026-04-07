import { Router } from "express";
import { db } from "@workspace/db";
import { wardsTable, groundwaterReadingsTable, groundwaterPredictionsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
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
  if (params.city) conditions.push(eq(wardsTable.city, params.city));
  if (params.riskLevel) conditions.push(eq(wardsTable.riskLevel, params.riskLevel));
  
  const rows = conditions.length > 0
    ? await db.select().from(wardsTable).where(and(...conditions))
    : await db.select().from(wardsTable);
  res.json(rows);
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
  
  const result = Object.entries(cityMap).map(([city, { state, wards: cityWards }]) => ({
    city,
    state,
    totalWards: cityWards.length,
    criticalWards: cityWards.filter(w => w.riskLevel === "critical").length,
    highRiskWards: cityWards.filter(w => w.riskLevel === "high").length,
    avgDepletionRate: cityWards.reduce((s, w) => s + w.depletionRate, 0) / cityWards.length,
    estimatedYearZero: city === "Ludhiana" ? 2029 : city === "Meerut" ? 2031 : 2033,
  }));
  
  res.json(result);
});

router.get("/stats/insar-timeseries", async (req, res) => {
  const parsed = GetInsarTimeseriesQueryParams.safeParse(req.query);
  const params = parsed.success ? parsed.data : {};
  
  const cities = params.city ? [params.city] : ["Meerut", "Nashik", "Ludhiana"];
  const result = [];
  
  for (const city of cities) {
    const baseDrop = city === "Ludhiana" ? -18 : city === "Meerut" ? -12 : -8;
    for (let year = 2016; year <= 2024; year++) {
      for (let month = 1; month <= 12; month += 3) {
        const progress = ((year - 2016) * 12 + month) / 108;
        const subsidence = baseDrop * progress + (Math.random() - 0.5) * 2;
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
