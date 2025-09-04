var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// server/index.ts
import express3 from "express";

// server/routes.ts
import express from "express";
import { createServer } from "http";
import multer from "multer";

// shared/schema.ts
var schema_exports = {};
__export(schema_exports, {
  carbonTracking: () => carbonTracking,
  carbonTrackingRelations: () => carbonTrackingRelations,
  communityActivity: () => communityActivity,
  communityActivityRelations: () => communityActivityRelations,
  impactTracking: () => impactTracking,
  impactTrackingRelations: () => impactTrackingRelations,
  insertCarbonTrackingSchema: () => insertCarbonTrackingSchema,
  insertCommunityActivitySchema: () => insertCommunityActivitySchema,
  insertImpactTrackingSchema: () => insertImpactTrackingSchema,
  insertMissionSchema: () => insertMissionSchema,
  insertMissionSubmissionSchema: () => insertMissionSubmissionSchema,
  missionSubmissions: () => missionSubmissions,
  missionSubmissionsRelations: () => missionSubmissionsRelations,
  missions: () => missions,
  missionsRelations: () => missionsRelations,
  sessions: () => sessions,
  users: () => users,
  usersRelations: () => usersRelations
});
import { sql } from "drizzle-orm";
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  integer,
  text,
  boolean,
  decimal
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
var sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull()
  },
  (table) => [index("IDX_session_expire").on(table.expire)]
);
var users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  karma: integer("karma").default(0).notNull(),
  ecosystemLevel: integer("ecosystem_level").default(0).notNull(),
  totalCarbonSaved: decimal("total_carbon_saved", { precision: 10, scale: 2 }).default("0").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var missions = pgTable("missions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  description: text("description").notNull(),
  karmaReward: integer("karma_reward").notNull(),
  category: varchar("category").notNull(),
  // transportation, cleanup, energy
  imageUrl: varchar("image_url"),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow()
});
var missionSubmissions = pgTable("mission_submissions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  missionId: varchar("mission_id").notNull().references(() => missions.id),
  imageUrl: varchar("image_url").notNull(),
  description: text("description"),
  status: varchar("status").default("pending").notNull(),
  // pending, approved, rejected
  karmaAwarded: integer("karma_awarded").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  reviewedAt: timestamp("reviewed_at")
});
var carbonTracking = pgTable("carbon_tracking", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  date: timestamp("date").defaultNow(),
  streaming: decimal("streaming", { precision: 8, scale: 3 }).default("0").notNull(),
  browsing: decimal("browsing", { precision: 8, scale: 3 }).default("0").notNull(),
  downloads: decimal("downloads", { precision: 8, scale: 3 }).default("0").notNull(),
  totalDaily: decimal("total_daily", { precision: 8, scale: 3 }).default("0").notNull()
});
var impactTracking = pgTable("impact_tracking", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  type: varchar("type").notNull(),
  // trees, plastic, solar, wildlife
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  location: varchar("location"),
  proofUrl: varchar("proof_url"),
  karmaSpent: integer("karma_spent").notNull(),
  createdAt: timestamp("created_at").defaultNow()
});
var communityActivity = pgTable("community_activity", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  action: varchar("action").notNull(),
  // mission_completed, level_up, impact_made
  details: text("details"),
  karmaEarned: integer("karma_earned").default(0),
  createdAt: timestamp("created_at").defaultNow()
});
var usersRelations = relations(users, ({ many }) => ({
  missionSubmissions: many(missionSubmissions),
  carbonTracking: many(carbonTracking),
  impactTracking: many(impactTracking),
  communityActivity: many(communityActivity)
}));
var missionsRelations = relations(missions, ({ many }) => ({
  submissions: many(missionSubmissions)
}));
var missionSubmissionsRelations = relations(missionSubmissions, ({ one }) => ({
  user: one(users, {
    fields: [missionSubmissions.userId],
    references: [users.id]
  }),
  mission: one(missions, {
    fields: [missionSubmissions.missionId],
    references: [missions.id]
  })
}));
var carbonTrackingRelations = relations(carbonTracking, ({ one }) => ({
  user: one(users, {
    fields: [carbonTracking.userId],
    references: [users.id]
  })
}));
var impactTrackingRelations = relations(impactTracking, ({ one }) => ({
  user: one(users, {
    fields: [impactTracking.userId],
    references: [users.id]
  })
}));
var communityActivityRelations = relations(communityActivity, ({ one }) => ({
  user: one(users, {
    fields: [communityActivity.userId],
    references: [users.id]
  })
}));
var insertMissionSchema = createInsertSchema(missions).omit({
  id: true,
  createdAt: true
});
var insertMissionSubmissionSchema = createInsertSchema(missionSubmissions).omit({
  id: true,
  createdAt: true,
  reviewedAt: true
});
var insertCarbonTrackingSchema = createInsertSchema(carbonTracking).omit({
  id: true,
  date: true
});
var insertImpactTrackingSchema = createInsertSchema(impactTracking).omit({
  id: true,
  createdAt: true
});
var insertCommunityActivitySchema = createInsertSchema(communityActivity).omit({
  id: true,
  createdAt: true
});

// server/db.ts
import { Pool, neonConfig } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import ws from "ws";
neonConfig.webSocketConstructor = ws;
if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?"
  );
}
var pool = new Pool({ connectionString: process.env.DATABASE_URL });
var db = drizzle({ client: pool, schema: schema_exports });

// server/storage.ts
import { eq, desc, sql as sql2, and, gte, lte } from "drizzle-orm";
var DatabaseStorage = class {
  // User operations (mandatory for Replit Auth)
  async getUser(id) {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }
  async upsertUser(userData) {
    const [user] = await db.insert(users).values(userData).onConflictDoUpdate({
      target: users.id,
      set: {
        ...userData,
        updatedAt: /* @__PURE__ */ new Date()
      }
    }).returning();
    return user;
  }
  async updateUserKarma(userId, karma) {
    const [user] = await db.update(users).set({
      karma,
      ecosystemLevel: this.getEcosystemLevel(karma),
      updatedAt: /* @__PURE__ */ new Date()
    }).where(eq(users.id, userId)).returning();
    return user;
  }
  async getLeaderboard(limit = 10) {
    return await db.select().from(users).orderBy(desc(users.karma)).limit(limit);
  }
  // Mission operations
  async getAllMissions() {
    return await db.select().from(missions).where(eq(missions.isActive, true)).orderBy(missions.createdAt);
  }
  async getMission(id) {
    const [mission] = await db.select().from(missions).where(eq(missions.id, id));
    return mission;
  }
  async createMission(mission) {
    const [newMission] = await db.insert(missions).values(mission).returning();
    return newMission;
  }
  // Mission submission operations
  async createMissionSubmission(submission) {
    const [newSubmission] = await db.insert(missionSubmissions).values(submission).returning();
    return newSubmission;
  }
  async getUserMissionSubmissions(userId) {
    return await db.select().from(missionSubmissions).where(eq(missionSubmissions.userId, userId)).orderBy(desc(missionSubmissions.createdAt));
  }
  async getPendingSubmissions() {
    return await db.select().from(missionSubmissions).where(eq(missionSubmissions.status, "pending")).orderBy(missionSubmissions.createdAt);
  }
  async approveMissionSubmission(submissionId, karmaAwarded) {
    const [submission] = await db.update(missionSubmissions).set({
      status: "approved",
      karmaAwarded,
      reviewedAt: /* @__PURE__ */ new Date()
    }).where(eq(missionSubmissions.id, submissionId)).returning();
    return submission;
  }
  // Carbon tracking operations
  async createCarbonTracking(tracking) {
    const [newTracking] = await db.insert(carbonTracking).values(tracking).returning();
    return newTracking;
  }
  async getUserCarbonTracking(userId, days = 7) {
    const startDate = /* @__PURE__ */ new Date();
    startDate.setDate(startDate.getDate() - days);
    return await db.select().from(carbonTracking).where(
      and(
        eq(carbonTracking.userId, userId),
        gte(carbonTracking.date, startDate)
      )
    ).orderBy(desc(carbonTracking.date));
  }
  async getTodayCarbonTracking(userId) {
    const today = /* @__PURE__ */ new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const [tracking] = await db.select().from(carbonTracking).where(
      and(
        eq(carbonTracking.userId, userId),
        gte(carbonTracking.date, today),
        lte(carbonTracking.date, tomorrow)
      )
    );
    return tracking;
  }
  // Impact tracking operations
  async createImpactTracking(impact) {
    const [newImpact] = await db.insert(impactTracking).values(impact).returning();
    return newImpact;
  }
  async getUserImpactTracking(userId) {
    return await db.select().from(impactTracking).where(eq(impactTracking.userId, userId)).orderBy(desc(impactTracking.createdAt));
  }
  async getGlobalImpactStats() {
    const stats = await db.select({
      totalUsers: sql2`count(distinct ${users.id})`,
      totalTrees: sql2`sum(case when ${impactTracking.type} = 'trees' then ${impactTracking.amount} else 0 end)`,
      totalPlastic: sql2`sum(case when ${impactTracking.type} = 'plastic' then ${impactTracking.amount} else 0 end)`,
      totalSolar: sql2`sum(case when ${impactTracking.type} = 'solar' then ${impactTracking.amount} else 0 end)`,
      totalMissions: sql2`count(${missionSubmissions.id})`
    }).from(users).leftJoin(impactTracking, eq(users.id, impactTracking.userId)).leftJoin(missionSubmissions, eq(users.id, missionSubmissions.userId));
    return stats[0];
  }
  // Community operations
  async createCommunityActivity(activity) {
    const [newActivity] = await db.insert(communityActivity).values(activity).returning();
    return newActivity;
  }
  async getRecentCommunityActivity(limit = 10) {
    return await db.select({
      id: communityActivity.id,
      userId: communityActivity.userId,
      action: communityActivity.action,
      details: communityActivity.details,
      karmaEarned: communityActivity.karmaEarned,
      createdAt: communityActivity.createdAt,
      userName: sql2`concat(${users.firstName}, ' ', ${users.lastName})`
    }).from(communityActivity).innerJoin(users, eq(communityActivity.userId, users.id)).orderBy(desc(communityActivity.createdAt)).limit(limit);
  }
  getEcosystemLevel(karma) {
    if (karma >= 3e3) return 5;
    if (karma >= 2e3) return 4;
    if (karma >= 1e3) return 3;
    if (karma >= 500) return 2;
    if (karma >= 200) return 1;
    return 0;
  }
};
var storage = new DatabaseStorage();

// server/replitAuth.ts
import * as client from "openid-client";
import { Strategy } from "openid-client/passport";
import passport from "passport";
import session from "express-session";
import memoize from "memoizee";
import connectPg from "connect-pg-simple";
if (!process.env.REPLIT_DOMAINS) {
  throw new Error("Environment variable REPLIT_DOMAINS not provided");
}
var getOidcConfig = memoize(
  async () => {
    return await client.discovery(
      new URL(process.env.ISSUER_URL ?? "https://replit.com/oidc"),
      process.env.REPL_ID
    );
  },
  { maxAge: 3600 * 1e3 }
);
function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1e3;
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: false,
    ttl: sessionTtl,
    tableName: "sessions"
  });
  return session({
    secret: process.env.SESSION_SECRET,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: true,
      maxAge: sessionTtl
    }
  });
}
function updateUserSession(user, tokens) {
  user.claims = tokens.claims();
  user.access_token = tokens.access_token;
  user.refresh_token = tokens.refresh_token;
  user.expires_at = user.claims?.exp;
}
async function upsertUser(claims) {
  await storage.upsertUser({
    id: claims["sub"],
    email: claims["email"],
    firstName: claims["first_name"],
    lastName: claims["last_name"],
    profileImageUrl: claims["profile_image_url"]
  });
}
async function setupAuth(app2) {
  app2.set("trust proxy", 1);
  app2.use(getSession());
  app2.use(passport.initialize());
  app2.use(passport.session());
  const config = await getOidcConfig();
  const verify = async (tokens, verified) => {
    const user = {};
    updateUserSession(user, tokens);
    await upsertUser(tokens.claims());
    verified(null, user);
  };
  for (const domain of process.env.REPLIT_DOMAINS.split(",")) {
    const strategy = new Strategy(
      {
        name: `replitauth:${domain}`,
        config,
        scope: "openid email profile offline_access",
        callbackURL: `https://${domain}/api/callback`
      },
      verify
    );
    passport.use(strategy);
  }
  passport.serializeUser((user, cb) => cb(null, user));
  passport.deserializeUser((user, cb) => cb(null, user));
  app2.get("/api/login", (req, res, next) => {
    passport.authenticate(`replitauth:${req.hostname}`, {
      prompt: "login consent",
      scope: ["openid", "email", "profile", "offline_access"]
    })(req, res, next);
  });
  app2.get("/api/callback", (req, res, next) => {
    passport.authenticate(`replitauth:${req.hostname}`, {
      successReturnToOrRedirect: "/",
      failureRedirect: "/api/login"
    })(req, res, next);
  });
  app2.get("/api/logout", (req, res) => {
    req.logout(() => {
      res.redirect(
        client.buildEndSessionUrl(config, {
          client_id: process.env.REPL_ID,
          post_logout_redirect_uri: `${req.protocol}://${req.hostname}`
        }).href
      );
    });
  });
}
var isAuthenticated = async (req, res, next) => {
  const user = req.user;
  if (!req.isAuthenticated() || !user.expires_at) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  const now = Math.floor(Date.now() / 1e3);
  if (now <= user.expires_at) {
    return next();
  }
  const refreshToken = user.refresh_token;
  if (!refreshToken) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }
  try {
    const config = await getOidcConfig();
    const tokenResponse = await client.refreshTokenGrant(config, refreshToken);
    updateUserSession(user, tokenResponse);
    return next();
  } catch (error) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }
};

// server/routes.ts
var upload = multer({
  dest: "uploads/",
  limits: {
    fileSize: 5 * 1024 * 1024
    // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ["image/jpeg", "image/png", "image/jpg"];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type. Only JPEG and PNG are allowed."));
    }
  }
});
async function registerRoutes(app2) {
  await setupAuth(app2);
  await seedInitialData();
  app2.get("/api/auth/user", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });
  app2.get("/api/missions", isAuthenticated, async (req, res) => {
    try {
      const missions2 = await storage.getAllMissions();
      res.json(missions2);
    } catch (error) {
      console.error("Error fetching missions:", error);
      res.status(500).json({ message: "Failed to fetch missions" });
    }
  });
  app2.post("/api/missions/:id/submit", isAuthenticated, upload.single("image"), async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const missionId = req.params.id;
      const { description } = req.body;
      if (!req.file) {
        return res.status(400).json({ message: "Image is required" });
      }
      const imageUrl = `/uploads/${req.file.filename}`;
      const submissionData = insertMissionSubmissionSchema.parse({
        userId,
        missionId,
        imageUrl,
        description,
        status: "pending",
        karmaAwarded: 0
      });
      const submission = await storage.createMissionSubmission(submissionData);
      const mission = await storage.getMission(missionId);
      if (mission) {
        await storage.approveMissionSubmission(submission.id, mission.karmaReward);
        const user = await storage.getUser(userId);
        if (user) {
          const newKarma = user.karma + mission.karmaReward;
          await storage.updateUserKarma(userId, newKarma);
          await storage.createCommunityActivity({
            userId,
            action: "mission_completed",
            details: `completed ${mission.title} mission`,
            karmaEarned: mission.karmaReward
          });
        }
      }
      res.json({ message: "Mission submitted successfully", karmaAwarded: mission?.karmaReward || 0 });
    } catch (error) {
      console.error("Error submitting mission:", error);
      res.status(500).json({ message: "Failed to submit mission" });
    }
  });
  app2.get("/api/user/missions", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const submissions = await storage.getUserMissionSubmissions(userId);
      res.json(submissions);
    } catch (error) {
      console.error("Error fetching user missions:", error);
      res.status(500).json({ message: "Failed to fetch user missions" });
    }
  });
  app2.post("/api/carbon/track", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const trackingData = insertCarbonTrackingSchema.parse({
        ...req.body,
        userId
      });
      const tracking = await storage.createCarbonTracking(trackingData);
      res.json(tracking);
    } catch (error) {
      console.error("Error tracking carbon:", error);
      res.status(500).json({ message: "Failed to track carbon" });
    }
  });
  app2.get("/api/carbon/history", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const days = parseInt(req.query.days) || 7;
      const history = await storage.getUserCarbonTracking(userId, days);
      res.json(history);
    } catch (error) {
      console.error("Error fetching carbon history:", error);
      res.status(500).json({ message: "Failed to fetch carbon history" });
    }
  });
  app2.get("/api/carbon/today", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const today = await storage.getTodayCarbonTracking(userId);
      res.json(today || { streaming: 0, browsing: 0, downloads: 0, totalDaily: 0 });
    } catch (error) {
      console.error("Error fetching today's carbon:", error);
      res.status(500).json({ message: "Failed to fetch today's carbon" });
    }
  });
  app2.post("/api/impact/exchange", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const { type, amount, karmaSpent, location } = req.body;
      const user = await storage.getUser(userId);
      if (!user || user.karma < karmaSpent) {
        return res.status(400).json({ message: "Insufficient karma" });
      }
      const impactData = insertImpactTrackingSchema.parse({
        userId,
        type,
        amount,
        karmaSpent,
        location,
        proofUrl: `https://example.com/proof/${Date.now()}`
        // Mock proof URL
      });
      const impact = await storage.createImpactTracking(impactData);
      const newKarma = user.karma - karmaSpent;
      await storage.updateUserKarma(userId, newKarma);
      await storage.createCommunityActivity({
        userId,
        action: "impact_made",
        details: `exchanged karma for ${amount} ${type}`,
        karmaEarned: -karmaSpent
      });
      res.json(impact);
    } catch (error) {
      console.error("Error exchanging karma:", error);
      res.status(500).json({ message: "Failed to exchange karma" });
    }
  });
  app2.get("/api/impact/user", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const impacts = await storage.getUserImpactTracking(userId);
      res.json(impacts);
    } catch (error) {
      console.error("Error fetching user impact:", error);
      res.status(500).json({ message: "Failed to fetch user impact" });
    }
  });
  app2.get("/api/impact/global", async (req, res) => {
    try {
      const stats = await storage.getGlobalImpactStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching global impact:", error);
      res.status(500).json({ message: "Failed to fetch global impact" });
    }
  });
  app2.get("/api/community/activity", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit) || 10;
      const activities = await storage.getRecentCommunityActivity(limit);
      res.json(activities);
    } catch (error) {
      console.error("Error fetching community activity:", error);
      res.status(500).json({ message: "Failed to fetch community activity" });
    }
  });
  app2.get("/api/community/leaderboard", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit) || 10;
      const leaderboard = await storage.getLeaderboard(limit);
      res.json(leaderboard);
    } catch (error) {
      console.error("Error fetching leaderboard:", error);
      res.status(500).json({ message: "Failed to fetch leaderboard" });
    }
  });
  app2.use("/uploads", express.static("uploads"));
  const httpServer = createServer(app2);
  return httpServer;
}
async function seedInitialData() {
  try {
    const existingMissions = await storage.getAllMissions();
    if (existingMissions.length === 0) {
      await storage.createMission({
        title: "Walk Instead of Drive",
        description: "Choose walking or cycling for trips under 2km. Upload destination photo to verify.",
        karmaReward: 75,
        category: "transportation",
        imageUrl: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200"
      });
      await storage.createMission({
        title: "Beach Cleanup",
        description: "Collect trash from any outdoor area. Upload before and after photos for verification.",
        karmaReward: 100,
        category: "cleanup",
        imageUrl: "https://images.unsplash.com/photo-1583212292454-1fe6229603b7?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200"
      });
      await storage.createMission({
        title: "Energy Conservation",
        description: "Turn off unused lights and electronics. Take a selfie with the switched-off device.",
        karmaReward: 25,
        category: "energy",
        imageUrl: "https://images.unsplash.com/photo-1524230659092-07f99a75c013?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200"
      });
      console.log("Initial missions seeded successfully");
    }
  } catch (error) {
    console.error("Error seeding initial data:", error);
  }
}

// server/vite.ts
import express2 from "express";
import fs from "fs";
import path2 from "path";
import { createServer as createViteServer, createLogger } from "vite";

// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";
var vite_config_default = defineConfig({
  plugins: [
    react(),
    runtimeErrorOverlay(),
    ...process.env.NODE_ENV !== "production" && process.env.REPL_ID !== void 0 ? [
      await import("@replit/vite-plugin-cartographer").then(
        (m) => m.cartographer()
      )
    ] : []
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets")
    }
  },
  root: path.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true
  },
  server: {
    fs: {
      strict: true,
      deny: ["**/.*"]
    }
  }
});

// server/vite.ts
import { nanoid } from "nanoid";
var viteLogger = createLogger();
function log(message, source = "express") {
  const formattedTime = (/* @__PURE__ */ new Date()).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  });
  console.log(`${formattedTime} [${source}] ${message}`);
}
async function setupVite(app2, server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true
  };
  const vite = await createViteServer({
    ...vite_config_default,
    configFile: false,
    customLogger: {
      ...viteLogger,
      error: (msg, options) => {
        viteLogger.error(msg, options);
        process.exit(1);
      }
    },
    server: serverOptions,
    appType: "custom"
  });
  app2.use(vite.middlewares);
  app2.use("*", async (req, res, next) => {
    const url = req.originalUrl;
    try {
      const clientTemplate = path2.resolve(
        import.meta.dirname,
        "..",
        "client",
        "index.html"
      );
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e);
      next(e);
    }
  });
}
function serveStatic(app2) {
  const distPath = path2.resolve(import.meta.dirname, "public");
  if (!fs.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }
  app2.use(express2.static(distPath));
  app2.use("*", (_req, res) => {
    res.sendFile(path2.resolve(distPath, "index.html"));
  });
}

// server/index.ts
var app = express3();
app.use(express3.json());
app.use(express3.urlencoded({ extended: false }));
app.use((req, res, next) => {
  const start = Date.now();
  const path3 = req.path;
  let capturedJsonResponse = void 0;
  const originalResJson = res.json;
  res.json = function(bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };
  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path3.startsWith("/api")) {
      let logLine = `${req.method} ${path3} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }
      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "\u2026";
      }
      log(logLine);
    }
  });
  next();
});
(async () => {
  const server = await registerRoutes(app);
  app.use((err, _req, res, _next) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    res.status(status).json({ message });
    throw err;
  });
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }
  const port = parseInt(process.env.PORT || "5000", 10);
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true
  }, () => {
    log(`serving on port ${port}`);
  });
})();
