import { motion } from "framer-motion";
import { Coins, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

interface KarmaDisplayProps {
  karma: number;
  ecosystemLevel: number;
  className?: string;
  showTrend?: boolean;
  trendValue?: number;
}

const levelNames = ["Desert", "Growing", "Flourishing", "Thriving", "Abundant", "Paradise"];

export function KarmaDisplay({ 
  karma, 
  ecosystemLevel, 
  className, 
  showTrend = false, 
  trendValue = 0 
}: KarmaDisplayProps) {
  return (
    <motion.div 
      className={cn(
        "flex items-center space-x-2 bg-yellow-50 dark:bg-yellow-950 px-3 py-2 rounded-full border border-yellow-200 dark:border-yellow-800",
        className
      )}
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.3 }}
      data-testid="karma-display"
    >
      <motion.div
        animate={{ rotate: karma > 0 ? 360 : 0 }}
        transition={{ duration: 1, type: "spring" }}
      >
        <Coins className="w-5 h-5 text-yellow-600" />
      </motion.div>
      
      <div className="flex flex-col">
        <div className="flex items-center space-x-2">
          <motion.span 
            className="font-bold text-yellow-700 dark:text-yellow-300"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            data-testid="text-karma-amount"
          >
            {karma.toLocaleString()}
          </motion.span>
          
          {showTrend && trendValue !== 0 && (
            <motion.div
              className={cn(
                "flex items-center text-xs",
                trendValue > 0 ? "text-green-600" : "text-red-600"
              )}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              data-testid="karma-trend"
            >
              <TrendingUp className={cn(
                "w-3 h-3 mr-1",
                trendValue < 0 && "rotate-180"
              )} />
              <span>{Math.abs(trendValue)}</span>
            </motion.div>
          )}
        </div>
        
        <span className="text-xs text-yellow-600 dark:text-yellow-400" data-testid="text-karma-label">
          Karma • {levelNames[ecosystemLevel]} Level
        </span>
      </div>
    </motion.div>
  );
}
