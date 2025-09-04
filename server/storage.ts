import {
  users,
  missions,
  missionSubmissions,
  carbonTracking,
  impactTracking,
  communityActivity,
  type User,
  type UpsertUser,
  type Mission,
  type InsertMission,
  type MissionSubmission,
  type InsertMissionSubmission,
  type CarbonTracking,
  type InsertCarbonTracking,
  type ImpactTracking,
  type InsertImpactTracking,
  type CommunityActivity,
  type InsertCommunityActivity,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql, and, gte, lte } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserKarma(userId: string, karma: number): Promise<User>;
  getLeaderboard(limit?: number): Promise<User[]>;

  // Mission operations
  getAllMissions(): Promise<Mission[]>;
  getMission(id: string): Promise<Mission | undefined>;
  createMission(mission: InsertMission): Promise<Mission>;

  // Mission submission operations
  createMissionSubmission(submission: InsertMissionSubmission): Promise<MissionSubmission>;
  getUserMissionSubmissions(userId: string): Promise<MissionSubmission[]>;
  getPendingSubmissions(): Promise<MissionSubmission[]>;
  approveMissionSubmission(submissionId: string, karmaAwarded: number): Promise<MissionSubmission>;

  // Carbon tracking operations
  createCarbonTracking(tracking: InsertCarbonTracking): Promise<CarbonTracking>;
  getUserCarbonTracking(userId: string, days?: number): Promise<CarbonTracking[]>;
  getTodayCarbonTracking(userId: string): Promise<CarbonTracking | undefined>;

  // Impact tracking operations
  createImpactTracking(impact: InsertImpactTracking): Promise<ImpactTracking>;
  getUserImpactTracking(userId: string): Promise<ImpactTracking[]>;
  getGlobalImpactStats(): Promise<any>;

  // Community operations
  createCommunityActivity(activity: InsertCommunityActivity): Promise<CommunityActivity>;
  getRecentCommunityActivity(limit?: number): Promise<CommunityActivity[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations (mandatory for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUserKarma(userId: string, karma: number): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ 
        karma,
        ecosystemLevel: this.getEcosystemLevel(karma),
        updatedAt: new Date()
      })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async getLeaderboard(limit = 10): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .orderBy(desc(users.karma))
      .limit(limit);
  }

  // Mission operations
  async getAllMissions(): Promise<Mission[]> {
    return await db
      .select()
      .from(missions)
      .where(eq(missions.isActive, true))
      .orderBy(missions.createdAt);
  }

  async getMission(id: string): Promise<Mission | undefined> {
    const [mission] = await db.select().from(missions).where(eq(missions.id, id));
    return mission;
  }

  async createMission(mission: InsertMission): Promise<Mission> {
    const [newMission] = await db
      .insert(missions)
      .values(mission)
      .returning();
    return newMission;
  }

  // Mission submission operations
  async createMissionSubmission(submission: InsertMissionSubmission): Promise<MissionSubmission> {
    const [newSubmission] = await db
      .insert(missionSubmissions)
      .values(submission)
      .returning();
    return newSubmission;
  }

  async getUserMissionSubmissions(userId: string): Promise<MissionSubmission[]> {
    return await db
      .select()
      .from(missionSubmissions)
      .where(eq(missionSubmissions.userId, userId))
      .orderBy(desc(missionSubmissions.createdAt));
  }

  async getPendingSubmissions(): Promise<MissionSubmission[]> {
    return await db
      .select()
      .from(missionSubmissions)
      .where(eq(missionSubmissions.status, "pending"))
      .orderBy(missionSubmissions.createdAt);
  }

  async approveMissionSubmission(submissionId: string, karmaAwarded: number): Promise<MissionSubmission> {
    const [submission] = await db
      .update(missionSubmissions)
      .set({
        status: "approved",
        karmaAwarded,
        reviewedAt: new Date(),
      })
      .where(eq(missionSubmissions.id, submissionId))
      .returning();
    return submission;
  }

  // Carbon tracking operations
  async createCarbonTracking(tracking: InsertCarbonTracking): Promise<CarbonTracking> {
    const [newTracking] = await db
      .insert(carbonTracking)
      .values(tracking)
      .returning();
    return newTracking;
  }

  async getUserCarbonTracking(userId: string, days = 7): Promise<CarbonTracking[]> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    return await db
      .select()
      .from(carbonTracking)
      .where(
        and(
          eq(carbonTracking.userId, userId),
          gte(carbonTracking.date, startDate)
        )
      )
      .orderBy(desc(carbonTracking.date));
  }

  async getTodayCarbonTracking(userId: string): Promise<CarbonTracking | undefined> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [tracking] = await db
      .select()
      .from(carbonTracking)
      .where(
        and(
          eq(carbonTracking.userId, userId),
          gte(carbonTracking.date, today),
          lte(carbonTracking.date, tomorrow)
        )
      );
    
    return tracking;
  }

  // Impact tracking operations
  async createImpactTracking(impact: InsertImpactTracking): Promise<ImpactTracking> {
    const [newImpact] = await db
      .insert(impactTracking)
      .values(impact)
      .returning();
    return newImpact;
  }

  async getUserImpactTracking(userId: string): Promise<ImpactTracking[]> {
    return await db
      .select()
      .from(impactTracking)
      .where(eq(impactTracking.userId, userId))
      .orderBy(desc(impactTracking.createdAt));
  }

  async getGlobalImpactStats(): Promise<any> {
    const stats = await db
      .select({
        totalUsers: sql<number>`count(distinct ${users.id})`,
        totalTrees: sql<number>`sum(case when ${impactTracking.type} = 'trees' then ${impactTracking.amount} else 0 end)`,
        totalPlastic: sql<number>`sum(case when ${impactTracking.type} = 'plastic' then ${impactTracking.amount} else 0 end)`,
        totalSolar: sql<number>`sum(case when ${impactTracking.type} = 'solar' then ${impactTracking.amount} else 0 end)`,
        totalMissions: sql<number>`count(${missionSubmissions.id})`,
      })
      .from(users)
      .leftJoin(impactTracking, eq(users.id, impactTracking.userId))
      .leftJoin(missionSubmissions, eq(users.id, missionSubmissions.userId));

    return stats[0];
  }

  // Community operations
  async createCommunityActivity(activity: InsertCommunityActivity): Promise<CommunityActivity> {
    const [newActivity] = await db
      .insert(communityActivity)
      .values(activity)
      .returning();
    return newActivity;
  }

  async getRecentCommunityActivity(limit = 10): Promise<CommunityActivity[]> {
    return await db
      .select({
        id: communityActivity.id,
        userId: communityActivity.userId,
        action: communityActivity.action,
        details: communityActivity.details,
        karmaEarned: communityActivity.karmaEarned,
        createdAt: communityActivity.createdAt,
        userName: sql<string>`concat(${users.firstName}, ' ', ${users.lastName})`,
      })
      .from(communityActivity)
      .innerJoin(users, eq(communityActivity.userId, users.id))
      .orderBy(desc(communityActivity.createdAt))
      .limit(limit);
  }

  private getEcosystemLevel(karma: number): number {
    if (karma >= 3000) return 5; // Paradise
    if (karma >= 2000) return 4; // Abundant
    if (karma >= 1000) return 3; // Thriving
    if (karma >= 500) return 2; // Flourishing
    if (karma >= 200) return 1; // Growing
    return 0; // Desert
  }
}

export const storage = new DatabaseStorage();
