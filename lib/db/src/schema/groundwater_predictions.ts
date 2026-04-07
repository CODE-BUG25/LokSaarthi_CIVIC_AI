import { pgTable, serial, integer, real, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const groundwaterPredictionsTable = pgTable("groundwater_predictions", {
  id: serial("id").primaryKey(),
  wardId: integer("ward_id").notNull(),
  predictionDate: text("prediction_date").notNull(),
  predictedDepth: real("predicted_depth").notNull(),
  confidenceHigh: real("confidence_high").notNull(),
  confidenceLow: real("confidence_low").notNull(),
  modelVersion: text("model_version").notNull().default("AquaSentinel-v1"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertGroundwaterPredictionSchema = createInsertSchema(groundwaterPredictionsTable).omit({ id: true, createdAt: true });
export type InsertGroundwaterPrediction = z.infer<typeof insertGroundwaterPredictionSchema>;
export type GroundwaterPrediction = typeof groundwaterPredictionsTable.$inferSelect;
