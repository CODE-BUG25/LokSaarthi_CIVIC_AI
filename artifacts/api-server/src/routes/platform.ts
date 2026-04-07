import { Router } from "express";
import { db } from "@workspace/db";
import { grievancesTable, wardsTable } from "@workspace/db";

const router = Router();

router.get("/platform", async (_req, res) => {
  const grievances = await db.select().from(grievancesTable);
  const wards = await db.select().from(wardsTable);
  const cities = new Set(wards.map(w => w.city));
  const critical = wards.filter(w => w.riskLevel === "critical" || w.riskLevel === "high").length;
  const resolved = grievances.filter(g => g.status === "resolved").length;
  
  res.json({
    grievancesTotal: grievances.length,
    grievancesResolved: resolved,
    languagesSupported: 12,
    wardsMonitored: wards.length,
    citiesMonitored: cities.size,
    criticalAlerts: critical,
    avgPredictionAccuracy: 0.87,
  });
});

export default router;
