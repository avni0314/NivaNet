import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";

import { EcosystemViewer } from "@/components/ecosystem-viewer";
import { MissionCard } from "@/components/mission-card";
import { KarmaDisplay } from "@/components/karma-display";
import { ImpactStats } from "@/components/impact-stats";
import { MobileNav } from "@/components/mobile-nav";
import { FileUpload } from "@/components/ui/file-upload";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

import { LogOut, Camera, Users, BarChart3, TreePine, Coins, Crown } from "lucide-react";

import type { Mission, User, ImpactTracking } from "@shared/schema";

export default function Dashboard() {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [activeSection, setActiveSection] = useState("dashboard");
  const [selectedMission, setSelectedMission] = useState<Mission | null>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [missionDescription, setMissionDescription] = useState("");
  const [isSubmissionModalOpen, setIsSubmissionModalOpen] = useState(false);

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [user, authLoading, toast]);

  // Fetch missions
  const { data: missions = [], isLoading: missionsLoading } = useQuery({
    queryKey: ["/api/missions"],
    enabled: !!user,
  });

  // Fetch user impact
  const { data: userImpact = [] } = useQuery<ImpactTracking[]>({
    queryKey: ["/api/impact/user"],
    enabled: !!user,
  });

  // Fetch community activity
  const { data: communityActivity = [] } = useQuery({
    queryKey: ["/api/community/activity"],
    enabled: !!user,
  });

  // Fetch leaderboard
  const { data: leaderboard = [] } = useQuery<User[]>({
    queryKey: ["/api/community/leaderboard"],
    enabled: !!user,
  });

  // Fetch global impact stats
  const { data: globalStats = {} } = useQuery({
    queryKey: ["/api/impact/global"],
    enabled: !!user,
  });

  // Mission submission mutation
  const submitMissionMutation = useMutation({
    mutationFn: async ({ missionId, file, description }: { missionId: string; file: File; description: string }) => {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('description', description);

      const response = await fetch(`/api/missions/${missionId}/submit`, {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(error);
      }

      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Mission Completed!",
        description: `You earned ${data.karmaAwarded} karma points!`,
        variant: "default",
      });
      
      // Refresh user data and missions
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user/missions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/community/activity"] });
      
      // Reset form
      setSelectedMission(null);
      setUploadedFile(null);
      setMissionDescription("");
      setIsSubmissionModalOpen(false);
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Submission Failed",
        description: error.message || "Failed to submit mission",
        variant: "destructive",
      });
    },
  });

  // Impact exchange mutation
  const exchangeKarmaMutation = useMutation({
    mutationFn: async (exchangeData: { type: string; amount: number; karmaSpent: number; location?: string }) => {
      const response = await apiRequest("POST", "/api/impact/exchange", exchangeData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Impact Created!",
        description: "Your karma has been exchanged for real-world impact!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      queryClient.invalidateQueries({ queryKey: ["/api/impact/user"] });
      queryClient.invalidateQueries({ queryKey: ["/api/community/activity"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Exchange Failed",
        description: "Failed to exchange karma",
        variant: "destructive",
      });
    },
  });

  const handleStartMission = (mission: Mission) => {
    setSelectedMission(mission);
    setIsSubmissionModalOpen(true);
  };

  const handleSubmitMission = () => {
    if (!selectedMission || !uploadedFile) {
      toast({
        title: "Missing Information",
        description: "Please select a mission and upload a photo",
        variant: "destructive",
      });
      return;
    }

    submitMissionMutation.mutate({
      missionId: selectedMission.id,
      file: uploadedFile,
      description: missionDescription,
    });
  };

  const handleExchangeKarma = (type: string, amount: number, karmaSpent: number, location?: string) => {
    if (!user || (user as User).karma < karmaSpent) {
      toast({
        title: "Insufficient Karma",
        description: "You don't have enough karma for this exchange",
        variant: "destructive",
      });
      return;
    }

    exchangeKarmaMutation.mutate({ type, amount, karmaSpent, location });
  };

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  const scrollToSection = (sectionId: string) => {
    setActiveSection(sectionId);
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Calculate impact stats from user impact data
  const impactStats = userImpact.reduce(
    (acc, impact) => {
      switch (impact.type) {
        case 'trees':
          acc.trees += Number(impact.amount);
          break;
        case 'plastic':
          acc.plasticRemoved += Number(impact.amount);
          break;
        case 'solar':
          acc.solarHours += Number(impact.amount);
          break;
      }
      return acc;
    },
    { trees: 0, carbonSaved: 1.2, plasticRemoved: 0, solarHours: 0 }
  );

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <TreePine className="w-12 h-12 text-primary mx-auto mb-4 animate-pulse" />
          <p className="text-muted-foreground">Loading your ecosystem...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <TreePine className="h-8 w-8 text-primary" />
                <span className="text-2xl font-bold text-primary" data-testid="text-brand-name">NivaNet</span>
              </div>
            </div>

            <div className="hidden md:flex items-center space-x-6">
              <button 
                onClick={() => scrollToSection("dashboard")}
                className={`transition-colors ${activeSection === "dashboard" ? "text-primary" : "text-foreground hover:text-primary"}`}
                data-testid="nav-dashboard"
              >
                Dashboard
              </button>
              <button 
                onClick={() => scrollToSection("missions")}
                className={`transition-colors ${activeSection === "missions" ? "text-primary" : "text-foreground hover:text-primary"}`}
                data-testid="nav-missions"
              >
                Missions
              </button>
              <button 
                onClick={() => scrollToSection("community")}
                className={`transition-colors ${activeSection === "community" ? "text-primary" : "text-foreground hover:text-primary"}`}
                data-testid="nav-community"
              >
                Community
              </button>
              <button 
                onClick={() => scrollToSection("impact")}
                className={`transition-colors ${activeSection === "impact" ? "text-primary" : "text-foreground hover:text-primary"}`}
                data-testid="nav-impact"
              >
                Impact
              </button>
            </div>

            <div className="flex items-center space-x-4">
              <KarmaDisplay karma={(user as User).karma} ecosystemLevel={(user as User).ecosystemLevel} />
              
              <div className="flex items-center space-x-2">
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={handleLogout}
                  data-testid="button-logout"
                >
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <main className="pb-8">
        {/* Ecosystem Dashboard */}
        <section id="dashboard" className="relative">
          <EcosystemViewer
            karmaLevel={(user as User).karma}
            animalCount={Math.min((user as User).ecosystemLevel * 10 + 7, 50)}
            className="w-full"
          />
          
          {/* Impact Stats Overlay */}
          <div className="absolute bottom-8 left-8 right-8">
            <ImpactStats
              trees={impactStats.trees}
              carbonSaved={impactStats.carbonSaved}
              plasticRemoved={impactStats.plasticRemoved}
              solarHours={impactStats.solarHours}
            />
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Missions Section */}
          <section id="missions" className="py-12">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-foreground mb-4" data-testid="text-missions-title">
                Daily Eco-Missions
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto" data-testid="text-missions-subtitle">
                Complete photo-verified missions to earn karma and grow your ecosystem
              </p>
            </div>

            {missionsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(3)].map((_, i) => (
                  <Card key={i} className="h-96 animate-pulse" data-testid={`skeleton-mission-${i}`}>
                    <div className="h-48 bg-muted rounded-t-lg" />
                    <CardContent className="p-6 space-y-4">
                      <div className="h-4 bg-muted rounded w-3/4" />
                      <div className="h-3 bg-muted rounded w-full" />
                      <div className="h-3 bg-muted rounded w-2/3" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {(missions as Mission[]).map((mission: Mission) => (
                  <MissionCard
                    key={mission.id}
                    mission={mission}
                    onStartMission={handleStartMission}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Community Section */}
          <section id="community" className="py-12">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-foreground mb-4" data-testid="text-community-title">
                Community Impact
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto" data-testid="text-community-subtitle">
                Join forces with other eco-warriors around the globe
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Global Stats */}
              <div className="lg:col-span-2">
                <Card className="mb-6">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Users className="h-5 w-5 text-primary" />
                      <span data-testid="text-global-stats-title">Global Community Impact</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-primary" data-testid="text-global-users">
                          {(globalStats as any).totalUsers || 0}
                        </div>
                        <div className="text-sm text-muted-foreground">Active Users</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-primary" data-testid="text-global-trees">
                          {Math.round((globalStats as any).totalTrees || 0)}
                        </div>
                        <div className="text-sm text-muted-foreground">Trees Planted</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-primary" data-testid="text-global-plastic">
                          {Math.round((globalStats as any).totalPlastic || 0)}kg
                        </div>
                        <div className="text-sm text-muted-foreground">Plastic Removed</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-primary" data-testid="text-global-missions">
                          {(globalStats as any).totalMissions || 0}
                        </div>
                        <div className="text-sm text-muted-foreground">Missions Complete</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Recent Activity */}
                <Card>
                  <CardHeader>
                    <CardTitle data-testid="text-activity-title">Recent Community Activity</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {(communityActivity as any[]).length > 0 ? (
                        (communityActivity as any[]).map((activity: any, index: number) => (
                          <div key={activity.id} className="flex items-center space-x-4 p-3 bg-muted rounded-lg" data-testid={`activity-${index}`}>
                            <div className="w-10 h-10 bg-primary text-primary-foreground rounded-full flex items-center justify-center">
                              <Users className="w-5 h-5" />
                            </div>
                            <div className="flex-1">
                              <div className="font-medium text-sm" data-testid={`text-activity-${index}-user`}>
                                {activity.userName || "Anonymous"}
                              </div>
                              <div className="text-xs text-muted-foreground" data-testid={`text-activity-${index}-action`}>
                                {activity.details}
                              </div>
                            </div>
                            <div className="text-xs text-muted-foreground" data-testid={`text-activity-${index}-time`}>
                              {activity.createdAt ? new Date(activity.createdAt).toLocaleDateString() : 'Unknown'}
                            </div>
                          </div>
                        ))
                      ) : (
                        <p className="text-muted-foreground text-center py-4" data-testid="text-no-activity">
                          No recent activity
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Leaderboard */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Crown className="h-5 w-5 text-yellow-500" />
                    <span data-testid="text-leaderboard-title">Top Eco-Warriors</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {leaderboard.map((leaderUser: User, index: number) => (
                      <div 
                        key={leaderUser.id} 
                        className={`flex items-center justify-between p-3 rounded-lg ${
                          leaderUser.id === (user as User).id ? 'bg-primary/10 border border-primary' : 'bg-muted'
                        }`}
                        data-testid={`leaderboard-${index}`}
                      >
                        <div className="flex items-center space-x-3">
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                            index === 0 ? 'bg-yellow-500 text-white' : 
                            index === 1 ? 'bg-gray-400 text-white' :
                            index === 2 ? 'bg-amber-600 text-white' :
                            'bg-muted-foreground text-white'
                          }`}>
                            {index + 1}
                          </div>
                          <div>
                            <div className="font-medium text-sm" data-testid={`text-leaderboard-${index}-name`}>
                              {leaderUser.id === (user as User).id ? 'You' : `${leaderUser.firstName} ${leaderUser.lastName}`}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              Level {leaderUser.ecosystemLevel + 1}
                            </div>
                          </div>
                        </div>
                        <span className="text-sm font-semibold text-primary" data-testid={`text-leaderboard-${index}-karma`}>
                          {leaderUser.karma}
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </section>

          {/* Impact Section */}
          <section id="impact" className="py-12">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-foreground mb-4" data-testid="text-impact-title">
                Exchange Your Karma
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto" data-testid="text-impact-subtitle">
                Convert your earned karma into real environmental impact
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <Card className="text-center">
                <CardContent className="p-6">
                  <div className="text-4xl mb-4">🌱</div>
                  <h3 className="font-semibold mb-2" data-testid="text-exchange-trees-title">Plant a Tree</h3>
                  <p className="text-sm text-muted-foreground mb-4">Support reforestation in vulnerable ecosystems</p>
                  <div className="flex items-center justify-center space-x-2 mb-4">
                    <Coins className="h-4 w-4 text-yellow-600" />
                    <span className="font-bold" data-testid="text-trees-cost">100 Karma</span>
                  </div>
                  <Button
                    onClick={() => handleExchangeKarma("trees", 1, 100, "Costa Rica")}
                    disabled={(user as User).karma < 100 || exchangeKarmaMutation.isPending}
                    className="w-full"
                    data-testid="button-exchange-trees"
                  >
                    Exchange Now
                  </Button>
                </CardContent>
              </Card>

              <Card className="text-center">
                <CardContent className="p-6">
                  <div className="text-4xl mb-4">🌊</div>
                  <h3 className="font-semibold mb-2" data-testid="text-exchange-plastic-title">Ocean Cleanup</h3>
                  <p className="text-sm text-muted-foreground mb-4">Remove 1kg of plastic from ocean ecosystems</p>
                  <div className="flex items-center justify-center space-x-2 mb-4">
                    <Coins className="h-4 w-4 text-yellow-600" />
                    <span className="font-bold" data-testid="text-plastic-cost">200 Karma</span>
                  </div>
                  <Button
                    onClick={() => handleExchangeKarma("plastic", 1, 200, "Philippines")}
                    disabled={(user as User).karma < 200 || exchangeKarmaMutation.isPending}
                    className="w-full"
                    data-testid="button-exchange-plastic"
                  >
                    Exchange Now
                  </Button>
                </CardContent>
              </Card>

              <Card className="text-center">
                <CardContent className="p-6">
                  <div className="text-4xl mb-4">☀️</div>
                  <h3 className="font-semibold mb-2" data-testid="text-exchange-solar-title">Solar Power</h3>
                  <p className="text-sm text-muted-foreground mb-4">Provide 1 day of solar energy to rural communities</p>
                  <div className="flex items-center justify-center space-x-2 mb-4">
                    <Coins className="h-4 w-4 text-yellow-600" />
                    <span className="font-bold" data-testid="text-solar-cost">500 Karma</span>
                  </div>
                  <Button
                    onClick={() => handleExchangeKarma("solar", 1, 500, "Kenya")}
                    disabled={(user as User).karma < 500 || exchangeKarmaMutation.isPending}
                    className="w-full"
                    data-testid="button-exchange-solar"
                  >
                    Exchange Now
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* User Impact History */}
            {userImpact.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <BarChart3 className="h-5 w-5 text-primary" />
                    <span data-testid="text-impact-history-title">Your Impact History</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {userImpact.map((impact, index) => (
                      <div key={impact.id} className="flex items-center justify-between p-3 bg-muted rounded-lg" data-testid={`impact-${index}`}>
                        <div className="flex items-center space-x-3">
                          <div className="text-2xl">
                            {impact.type === 'trees' ? '🌱' : 
                             impact.type === 'plastic' ? '🌊' : 
                             impact.type === 'solar' ? '☀️' : '🛡️'}
                          </div>
                          <div>
                            <div className="font-medium text-sm" data-testid={`text-impact-${index}-amount`}>
                              {impact.amount} {impact.type}
                            </div>
                            <div className="text-xs text-muted-foreground" data-testid={`text-impact-${index}-location`}>
                              {impact.location}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-medium text-muted-foreground" data-testid={`text-impact-${index}-karma`}>
                            -{impact.karmaSpent} karma
                          </div>
                          <div className="text-xs text-muted-foreground" data-testid={`text-impact-${index}-date`}>
                            {impact.createdAt ? new Date(impact.createdAt).toLocaleDateString() : 'Unknown'}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </section>
        </div>
      </main>

      {/* Mission Submission Modal */}
      <Dialog open={isSubmissionModalOpen} onOpenChange={setIsSubmissionModalOpen}>
        <DialogContent className="max-w-md" data-testid="modal-mission-submission">
          <DialogHeader>
            <DialogTitle data-testid="text-modal-title">Submit Mission Evidence</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {selectedMission && (
              <div className="p-3 bg-muted rounded-lg">
                <h4 className="font-medium" data-testid="text-selected-mission">{selectedMission.title}</h4>
                <p className="text-sm text-muted-foreground">Reward: {selectedMission.karmaReward} karma</p>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium mb-2">Upload Photo Evidence</label>
              <FileUpload
                onFileSelect={setUploadedFile}
                disabled={submitMissionMutation.isPending}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Description (Optional)</label>
              <Textarea
                value={missionDescription}
                onChange={(e) => setMissionDescription(e.target.value)}
                placeholder="Tell us about your eco-activity..."
                rows={3}
                disabled={submitMissionMutation.isPending}
                data-testid="textarea-mission-description"
              />
            </div>

            <div className="flex space-x-3">
              <Button 
                type="button" 
                variant="outline" 
                className="flex-1"
                onClick={() => setIsSubmissionModalOpen(false)}
                disabled={submitMissionMutation.isPending}
                data-testid="button-cancel-mission"
              >
                Cancel
              </Button>
              <Button 
                onClick={handleSubmitMission}
                disabled={!uploadedFile || submitMissionMutation.isPending}
                className="flex-1"
                data-testid="button-submit-mission"
              >
                {submitMissionMutation.isPending ? "Submitting..." : "Submit Mission"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Mobile Navigation */}
      <MobileNav
        activeSection={activeSection}
        onNavigate={scrollToSection}
      />
    </div>
  );
}
