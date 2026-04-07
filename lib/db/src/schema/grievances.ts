import { pgTable, text, serial, real, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const grievancesTable = pgTable("grievances", {
  id: serial("id").primaryKey(),
  citizenName: text("citizen_name").notNull(),
  language: text("language").notNull(),
  originalText: text("original_text").notNull(),
  translatedText: text("translated_text"),
  department: text("department").notNull(),
  issueCategory: text("issue_category").notNull(),
  severity: text("severity").notNull().default("medium"),
  location: text("location").notNull(),
  formalComplaint: text("formal_complaint"),
  status: text("status").notNull().default("pending"),
  confidenceScore: real("confidence_score"),
  hasLocationMention: boolean("has_location_mention").default(false),
  isActionable: boolean("is_actionable").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertGrievanceSchema = createInsertSchema(grievancesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertGrievance = z.infer<typeof insertGrievanceSchema>;
export type Grievance = typeof grievancesTable.$inferSelect;
