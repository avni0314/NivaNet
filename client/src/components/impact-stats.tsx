import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { TreePine, Waves, Sun, Shield } from "lucide-react";

interface ImpactStatsProps {
  trees: number;
  carbonSaved: number;
  plasticRemoved: number;
  solarHours: number;
  className?: string;
}

export function ImpactStats({ 
  trees, 
  carbonSaved, 
  plasticRemoved, 
  solarHours, 
  className 
}: ImpactStatsProps) {
  const stats = [
    {
      icon: TreePine,
      value: trees,
      label: "Trees Planted",
      color: "text-green-600",
      bgColor: "bg-green-50 dark:bg-green-950",
      testId: "stat-trees"
    },
    {
      icon: Shield,
      value: `${carbonSaved}t`,
      label: "CO₂ Saved",
      color: "text-blue-600",
      bgColor: "bg-blue-50 dark:bg-blue-950",
      testId: "stat-carbon"
    },
    {
      icon: Waves,
      value: `${plasticRemoved}kg`,
      label: "Plastic Removed",
      color: "text-cyan-600",
      bgColor: "bg-cyan-50 dark:bg-cyan-950",
      testId: "stat-plastic"
    },
    {
      icon: Sun,
      value: `${solarHours}h`,
      label: "Solar Powered",
      color: "text-yellow-600",
      bgColor: "bg-yellow-50 dark:bg-yellow-950",
      testId: "stat-solar"
    },
  ];

  return (
    <div className={`grid grid-cols-2 md:grid-cols-4 gap-4 ${className}`}>
      {stats.map((stat, index) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: index * 0.1 }}
          data-testid={stat.testId}
        >
          <Card className={`${stat.bgColor} border-none`}>
            <CardContent className="p-4 text-center">
              <motion.div
                className={`w-8 h-8 mx-auto mb-2 ${stat.color}`}
                whileHover={{ scale: 1.1 }}
                transition={{ type: "spring", stiffness: 400, damping: 10 }}
              >
                <stat.icon className="w-full h-full" />
              </motion.div>
              
              <motion.div 
                className={`text-2xl font-bold ${stat.color}`}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ 
                  type: "spring", 
                  stiffness: 500, 
                  damping: 25,
                  delay: index * 0.1 + 0.3 
                }}
                data-testid={`text-${stat.testId}-value`}
              >
                {stat.value}
              </motion.div>
              
              <div className="text-sm text-muted-foreground" data-testid={`text-${stat.testId}-label`}>
                {stat.label}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
