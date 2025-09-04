import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Coins, MapPin } from "lucide-react";
import type { Mission } from "@shared/schema";

interface MissionCardProps {
  mission: Mission;
  onStartMission: (mission: Mission) => void;
  className?: string;
}

const categoryIcons = {
  transportation: "🚶",
  cleanup: "♻️",
  energy: "⚡",
};

const categoryColors = {
  transportation: "bg-blue-100 text-blue-700",
  cleanup: "bg-green-100 text-green-700", 
  energy: "bg-yellow-100 text-yellow-700",
};

export function MissionCard({ mission, onStartMission, className }: MissionCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className={className}
    >
      <Card className="h-full overflow-hidden hover:shadow-lg transition-shadow duration-200" data-testid={`card-mission-${mission.id}`}>
        {mission.imageUrl && (
          <div className="h-48 overflow-hidden">
            <img
              src={mission.imageUrl}
              alt={mission.title}
              className="w-full h-full object-cover transition-transform duration-200 hover:scale-105"
              data-testid="img-mission"
            />
          </div>
        )}
        
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-card-foreground" data-testid="text-mission-title">
              {mission.title}
            </h3>
            <div className="flex items-center text-yellow-600">
              <Coins className="w-4 h-4 mr-1" />
              <span className="font-bold" data-testid="text-karma-reward">{mission.karmaReward}</span>
            </div>
          </div>
          
          <p className="text-sm text-muted-foreground mb-4" data-testid="text-mission-description">
            {mission.description}
          </p>
          
          <div className="flex items-center justify-between">
            <Badge 
              variant="secondary" 
              className={categoryColors[mission.category as keyof typeof categoryColors]}
              data-testid="badge-category"
            >
              <span className="mr-1">
                {categoryIcons[mission.category as keyof typeof categoryIcons]}
              </span>
              {mission.category.charAt(0).toUpperCase() + mission.category.slice(1)}
            </Badge>
            
            <Button
              onClick={() => onStartMission(mission)}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              data-testid="button-start-mission"
            >
              Start Mission
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
