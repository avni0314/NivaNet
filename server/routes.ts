import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import path from "path";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { 
  insertMissionSubmissionSchema,
  insertCarbonTrackingSchema,
  insertImpactTrackingSchema,
} from "@shared/schema";

const upload = multer({
  dest: 'uploads/',
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPEG and PNG are allowed.'));
    }
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Seed initial missions if database is empty
  await seedInitialData();

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Mission routes
  app.get('/api/missions', isAuthenticated, async (req, res) => {
    try {
      const missions = await storage.getAllMissions();
      res.json(missions);
    } catch (error) {
      console.error("Error fetching missions:", error);
      res.status(500).json({ message: "Failed to fetch missions" });
    }
  });

  app.post('/api/missions/:id/submit', isAuthenticated, upload.single('image'), async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const missionId = req.params.id;
      const { description } = req.body;

      if (!req.file) {
        return res.status(400).json({ message: "Image is required" });
      }

      // In a real app, you'd upload to cloud storage and get a URL
      const imageUrl = `/uploads/${req.file.filename}`;

      const submissionData = insertMissionSubmissionSchema.parse({
        userId,
        missionId,
        imageUrl,
        description,
        status: "pending",
        karmaAwarded: 0,
      });

      const submission = await storage.createMissionSubmission(submissionData);

      // Auto-approve for demo purposes (in real app, this would require manual review)
      const mission = await storage.getMission(missionId);
      if (mission) {
        await storage.approveMissionSubmission(submission.id, mission.karmaReward);
        
        // Update user karma
        const user = await storage.getUser(userId);
        if (user) {
          const newKarma = user.karma + mission.karmaReward;
          await storage.updateUserKarma(userId, newKarma);

          // Create community activity
          await storage.createCommunityActivity({
            userId,
            action: "mission_completed",
            details: `completed ${mission.title} mission`,
            karmaEarned: mission.karmaReward,
          });
        }
      }

      res.json({ message: "Mission submitted successfully", karmaAwarded: mission?.karmaReward || 0 });
    } catch (error) {
      console.error("Error submitting mission:", error);
      res.status(500).json({ message: "Failed to submit mission" });
    }
  });

  // User missions
  app.get('/api/user/missions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const submissions = await storage.getUserMissionSubmissions(userId);
      res.json(submissions);
    } catch (error) {
      console.error("Error fetching user missions:", error);
      res.status(500).json({ message: "Failed to fetch user missions" });
    }
  });

  // Carbon tracking
  app.post('/api/carbon/track', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const trackingData = insertCarbonTrackingSchema.parse({
        ...req.body,
        userId,
      });

      const tracking = await storage.createCarbonTracking(trackingData);
      res.json(tracking);
    } catch (error) {
      console.error("Error tracking carbon:", error);
      res.status(500).json({ message: "Failed to track carbon" });
    }
  });

  app.get('/api/carbon/history', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const days = parseInt(req.query.days as string) || 7;
      const history = await storage.getUserCarbonTracking(userId, days);
      res.json(history);
    } catch (error) {
      console.error("Error fetching carbon history:", error);
      res.status(500).json({ message: "Failed to fetch carbon history" });
    }
  });

  app.get('/api/carbon/today', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const today = await storage.getTodayCarbonTracking(userId);
      res.json(today || { streaming: 0, browsing: 0, downloads: 0, totalDaily: 0 });
    } catch (error) {
      console.error("Error fetching today's carbon:", error);
      res.status(500).json({ message: "Failed to fetch today's carbon" });
    }
  });

  // Impact tracking
  app.post('/api/impact/exchange', isAuthenticated, async (req: any, res) => {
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
        proofUrl: `https://example.com/proof/${Date.now()}`, // Mock proof URL
      });

      const impact = await storage.createImpactTracking(impactData);
      
      // Deduct karma from user
      const newKarma = user.karma - karmaSpent;
      await storage.updateUserKarma(userId, newKarma);

      // Create community activity
      await storage.createCommunityActivity({
        userId,
        action: "impact_made",
        details: `exchanged karma for ${amount} ${type}`,
        karmaEarned: -karmaSpent,
      });

      res.json(impact);
    } catch (error) {
      console.error("Error exchanging karma:", error);
      res.status(500).json({ message: "Failed to exchange karma" });
    }
  });

  app.get('/api/impact/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const impacts = await storage.getUserImpactTracking(userId);
      res.json(impacts);
    } catch (error) {
      console.error("Error fetching user impact:", error);
      res.status(500).json({ message: "Failed to fetch user impact" });
    }
  });

  app.get('/api/impact/global', async (req, res) => {
    try {
      const stats = await storage.getGlobalImpactStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching global impact:", error);
      res.status(500).json({ message: "Failed to fetch global impact" });
    }
  });

  // Community routes
  app.get('/api/community/activity', async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const activities = await storage.getRecentCommunityActivity(limit);
      res.json(activities);
    } catch (error) {
      console.error("Error fetching community activity:", error);
      res.status(500).json({ message: "Failed to fetch community activity" });
    }
  });

  app.get('/api/community/leaderboard', async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const leaderboard = await storage.getLeaderboard(limit);
      res.json(leaderboard);
    } catch (error) {
      console.error("Error fetching leaderboard:", error);
      res.status(500).json({ message: "Failed to fetch leaderboard" });
    }
  });

  // Serve uploaded files
  app.use('/uploads', express.static('uploads'));

  const httpServer = createServer(app);
  return httpServer;
}

async function seedInitialData() {
  try {
    const existingMissions = await storage.getAllMissions();
    if (existingMissions.length === 0) {
      // Seed initial missions
      await storage.createMission({
        title: "Walk Instead of Drive",
        description: "Choose walking or cycling for trips under 2km. Upload destination photo to verify.",
        karmaReward: 75,
        category: "transportation",
        imageUrl: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200",
      });

      await storage.createMission({
        title: "Beach Cleanup",
        description: "Collect trash from any outdoor area. Upload before and after photos for verification.",
        karmaReward: 100,
        category: "cleanup",
        imageUrl: "https://images.unsplash.com/photo-1583212292454-1fe6229603b7?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200",
      });

      await storage.createMission({
        title: "Energy Conservation",
        description: "Turn off unused lights and electronics. Take a selfie with the switched-off device.",
        karmaReward: 25,
        category: "energy",
        imageUrl: "https://images.unsplash.com/photo-1524230659092-07f99a75c013?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200",
      });

      console.log("Initial missions seeded successfully");
    }
  } catch (error) {
    console.error("Error seeding initial data:", error);
  }
}
