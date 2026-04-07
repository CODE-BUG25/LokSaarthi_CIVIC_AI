import { pgTable, text, serial, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const wardsTable = pgTable("wards", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  city: text("city").notNull(),
  state: text("state").notNull(),
  currentDepth: real("current_depth").notNull(),
  depletionRate: real("depletion_rate").notNull(),
  riskLevel: text("risk_level").notNull().default("moderate"),
  aquiferType: text("aquifer_type").notNull(),
  subsidenceRateMmPerYear: real("subsidence_rate_mm_per_year"),
  rainfallMmPerYear: real("rainfall_mm_per_year"),
  imperviousFraction: real("impervious_fraction"),
  recommendedAction: text("recommended_action"),
  estimatedDayZero: text("estimated_day_zero"),
  lat: real("lat"),
  lng: real("lng"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertWardSchema = createInsertSchema(wardsTable).omit({ id: true, createdAt: true });
export type InsertWard = z.infer<typeof insertWardSchema>;
export type Ward = typeof wardsTable.$inferSelect;
