import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  integer,
  text,
  boolean,
  decimal,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (mandatory for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (mandatory for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  karma: integer("karma").default(0).notNull(),
  ecosystemLevel: integer("ecosystem_level").default(0).notNull(),
  totalCarbonSaved: decimal("total_carbon_saved", { precision: 10, scale: 2 }).default("0").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Missions table
export const missions = pgTable("missions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  description: text("description").notNull(),
  karmaReward: integer("karma_reward").notNull(),
  category: varchar("category").notNull(), // transportation, cleanup, energy
  imageUrl: varchar("image_url"),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Mission submissions
export const missionSubmissions = pgTable("mission_submissions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  missionId: varchar("mission_id").notNull().references(() => missions.id),
  imageUrl: varchar("image_url").notNull(),
  description: text("description"),
  status: varchar("status").default("pending").notNull(), // pending, approved, rejected
  karmaAwarded: integer("karma_awarded").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  reviewedAt: timestamp("reviewed_at"),
});

// Carbon tracking
export const carbonTracking = pgTable("carbon_tracking", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  date: timestamp("date").defaultNow(),
  streaming: decimal("streaming", { precision: 8, scale: 3 }).default("0").notNull(),
  browsing: decimal("browsing", { precision: 8, scale: 3 }).default("0").notNull(),
  downloads: decimal("downloads", { precision: 8, scale: 3 }).default("0").notNull(),
  totalDaily: decimal("total_daily", { precision: 8, scale: 3 }).default("0").notNull(),
});

// Impact tracking
export const impactTracking = pgTable("impact_tracking", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  type: varchar("type").notNull(), // trees, plastic, solar, wildlife
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  location: varchar("location"),
  proofUrl: varchar("proof_url"),
  karmaSpent: integer("karma_spent").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Community activity feed
export const communityActivity = pgTable("community_activity", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  action: varchar("action").notNull(), // mission_completed, level_up, impact_made
  details: text("details"),
  karmaEarned: integer("karma_earned").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  missionSubmissions: many(missionSubmissions),
  carbonTracking: many(carbonTracking),
  impactTracking: many(impactTracking),
  communityActivity: many(communityActivity),
}));

export const missionsRelations = relations(missions, ({ many }) => ({
  submissions: many(missionSubmissions),
}));

export const missionSubmissionsRelations = relations(missionSubmissions, ({ one }) => ({
  user: one(users, {
    fields: [missionSubmissions.userId],
    references: [users.id],
  }),
  mission: one(missions, {
    fields: [missionSubmissions.missionId],
    references: [missions.id],
  }),
}));

export const carbonTrackingRelations = relations(carbonTracking, ({ one }) => ({
  user: one(users, {
    fields: [carbonTracking.userId],
    references: [users.id],
  }),
}));

export const impactTrackingRelations = relations(impactTracking, ({ one }) => ({
  user: one(users, {
    fields: [impactTracking.userId],
    references: [users.id],
  }),
}));

export const communityActivityRelations = relations(communityActivity, ({ one }) => ({
  user: one(users, {
    fields: [communityActivity.userId],
    references: [users.id],
  }),
}));

// Insert schemas
export const insertMissionSchema = createInsertSchema(missions).omit({
  id: true,
  createdAt: true,
});

export const insertMissionSubmissionSchema = createInsertSchema(missionSubmissions).omit({
  id: true,
  createdAt: true,
  reviewedAt: true,
});

export const insertCarbonTrackingSchema = createInsertSchema(carbonTracking).omit({
  id: true,
  date: true,
});

export const insertImpactTrackingSchema = createInsertSchema(impactTracking).omit({
  id: true,
  createdAt: true,
});

export const insertCommunityActivitySchema = createInsertSchema(communityActivity).omit({
  id: true,
  createdAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type Mission = typeof missions.$inferSelect;
export type InsertMission = z.infer<typeof insertMissionSchema>;
export type MissionSubmission = typeof missionSubmissions.$inferSelect;
export type InsertMissionSubmission = z.infer<typeof insertMissionSubmissionSchema>;
export type CarbonTracking = typeof carbonTracking.$inferSelect;
export type InsertCarbonTracking = z.infer<typeof insertCarbonTrackingSchema>;
export type ImpactTracking = typeof impactTracking.$inferSelect;
export type InsertImpactTracking = z.infer<typeof insertImpactTrackingSchema>;
export type CommunityActivity = typeof communityActivity.$inferSelect;
export type InsertCommunityActivity = z.infer<typeof insertCommunityActivitySchema>;
