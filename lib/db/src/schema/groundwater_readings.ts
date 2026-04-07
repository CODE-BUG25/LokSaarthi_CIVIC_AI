import { pgTable, serial, integer, real, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const groundwaterReadingsTable = pgTable("groundwater_readings", {
  id: serial("id").primaryKey(),
  wardId: integer("ward_id").notNull(),
  date: text("date").notNull(),
  depthMeters: real("depth_meters").notNull(),
  rainfallMm: real("rainfall_mm"),
  subsidenceMm: real("subsidence_mm"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertGroundwaterReadingSchema = createInsertSchema(groundwaterReadingsTable).omit({ id: true, createdAt: true });
export type InsertGroundwaterReading = z.infer<typeof insertGroundwaterReadingSchema>;
export type GroundwaterReading = typeof groundwaterReadingsTable.$inferSelect;
