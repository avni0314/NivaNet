import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface EcosystemViewerProps {
  karmaLevel: number;
  animalCount?: number;
  className?: string;
}

const ecosystemStages = [
  {
    level: 0,
    name: "Desert",
    range: "0-200",
    description: "Barren wasteland",
    bgClass: "bg-gradient-to-br from-amber-200 to-orange-200",
    animals: ["💀"],
    color: "text-red-600"
  },
  {
    level: 1,
    name: "Growing",
    range: "200-500",
    description: "Grass & insects",
    bgClass: "bg-gradient-to-br from-green-100 to-green-200",
    animals: ["🌱", "🦗"],
    color: "text-green-600"
  },
  {
    level: 2,
    name: "Flourishing",
    range: "500-1000",
    description: "Butterflies & birds",
    bgClass: "bg-gradient-to-br from-green-200 to-green-300",
    animals: ["🦋", "🐦", "🌿"],
    color: "text-green-700"
  },
  {
    level: 3,
    name: "Thriving",
    range: "1000-2000",
    description: "Forest with diverse wildlife",
    bgClass: "bg-gradient-to-br from-green-300 to-green-400",
    animals: ["🌳", "🐿️", "🐰", "🦉"],
    color: "text-green-800"
  },
  {
    level: 4,
    name: "Abundant",
    range: "2000-3000",
    description: "Thriving habitat with deer & foxes",
    bgClass: "bg-gradient-to-br from-green-400 to-emerald-400",
    animals: ["🦌", "🦊", "🐻", "🌲"],
    color: "text-green-900"
  },
  {
    level: 5,
    name: "Paradise",
    range: "3000+",
    description: "Exotic wildlife paradise",
    bgClass: "bg-gradient-to-br from-emerald-400 to-teal-400",
    animals: ["🦚", "🐅", "🦓", "🌺", "🦜"],
    color: "text-emerald-900"
  }
];

function getEcosystemLevel(karma: number): number {
  if (karma >= 3000) return 5;
  if (karma >= 2000) return 4;
  if (karma >= 1000) return 3;
  if (karma >= 500) return 2;
  if (karma >= 200) return 1;
  return 0;
}

export function EcosystemViewer({ karmaLevel, animalCount = 0, className }: EcosystemViewerProps) {
  const currentLevel = getEcosystemLevel(karmaLevel);
  const stage = ecosystemStages[currentLevel];

  return (
    <div className={cn("relative overflow-hidden rounded-lg", className)}>
      {/* Background */}
      <div className={cn("min-h-[400px] relative", stage.bgClass)} data-testid="ecosystem-background">
        {/* Overlay */}
        <div className="absolute inset-0 bg-black/20" />
        
        {/* Content */}
        <div className="relative z-10 flex flex-col items-center justify-center h-full p-8 text-white text-center">
          <motion.h1 
            className="text-4xl md:text-6xl font-bold mb-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            data-testid="text-ecosystem-title"
          >
            Your Digital {stage.name}
          </motion.h1>
          
          <motion.p 
            className="text-lg md:text-xl mb-6 opacity-90"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            data-testid="text-ecosystem-description"
          >
            Level {currentLevel + 1}: {stage.description} - Home to{" "}
            <span data-testid="text-animal-count">{animalCount}</span> species
          </motion.p>

          {/* Progress to next level */}
          {currentLevel < 5 && (
            <motion.div 
              className="max-w-md mx-auto w-full"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              <div className="bg-white/20 rounded-full h-4 overflow-hidden" data-testid="progress-bar">
                <motion.div 
                  className="bg-yellow-400 h-full rounded-full"
                  initial={{ width: 0 }}
                  animate={{ 
                    width: `${getProgressToNextLevel(karmaLevel, currentLevel)}%` 
                  }}
                  transition={{ duration: 1, delay: 0.6 }}
                  data-testid="progress-fill"
                />
              </div>
              <div className="flex justify-between text-sm mt-2">
                <span data-testid="text-current-karma">{karmaLevel}</span>
                <span className="font-semibold" data-testid="text-next-level">
                  Next: {ecosystemStages[currentLevel + 1]?.name} ({getNextLevelThreshold(currentLevel)})
                </span>
              </div>
            </motion.div>
          )}
        </div>

        {/* Floating Animals */}
        <div className="absolute inset-0 pointer-events-none">
          {stage.animals.map((animal, index) => (
            <motion.div
              key={`${animal}-${index}`}
              className="absolute text-2xl"
              initial={{ 
                opacity: 0, 
                scale: 0,
                x: Math.random() * window.innerWidth,
                y: Math.random() * 400
              }}
              animate={{ 
                opacity: [0, 1, 1, 1, 0],
                scale: [0, 1, 1, 1, 0],
                y: [0, -20, 0, -10, 0]
              }}
              transition={{
                duration: 4,
                delay: index * 0.5,
                repeat: Infinity,
                repeatDelay: 2
              }}
              style={{
                left: `${20 + (index * 15) % 60}%`,
                top: `${30 + (index * 10) % 40}%`
              }}
              data-testid={`animal-${index}`}
            >
              {animal}
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

function getProgressToNextLevel(karma: number, currentLevel: number): number {
  const thresholds = [0, 200, 500, 1000, 2000, 3000];
  if (currentLevel >= 5) return 100;
  
  const currentThreshold = thresholds[currentLevel];
  const nextThreshold = thresholds[currentLevel + 1];
  const progress = ((karma - currentThreshold) / (nextThreshold - currentThreshold)) * 100;
  
  return Math.min(Math.max(progress, 0), 100);
}

function getNextLevelThreshold(currentLevel: number): number {
  const thresholds = [200, 500, 1000, 2000, 3000, Infinity];
  return thresholds[currentLevel];
}
