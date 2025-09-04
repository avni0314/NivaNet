import { useState } from "react";
import { motion } from "framer-motion";
import { TreePine, Target, Users, BarChart3 } from "lucide-react";
import { cn } from "@/lib/utils";

interface MobileNavProps {
  activeSection: string;
  onNavigate: (section: string) => void;
  className?: string;
}

const navItems = [
  { id: "dashboard", label: "Dashboard", icon: TreePine },
  { id: "missions", label: "Missions", icon: Target },
  { id: "community", label: "Community", icon: Users },
  { id: "impact", label: "Impact", icon: BarChart3 },
];

export function MobileNav({ activeSection, onNavigate, className }: MobileNavProps) {
  return (
    <nav className={cn(
      "fixed bottom-0 left-0 right-0 bg-card border-t border-border md:hidden z-40",
      className
    )} data-testid="mobile-nav">
      <div className="grid grid-cols-4 h-16">
        {navItems.map((item) => {
          const isActive = activeSection === item.id;
          const Icon = item.icon;
          
          return (
            <motion.button
              key={item.id}
              className={cn(
                "flex flex-col items-center justify-center space-y-1 transition-colors relative",
                isActive 
                  ? "text-primary" 
                  : "text-muted-foreground hover:text-foreground"
              )}
              whileTap={{ scale: 0.95 }}
              onClick={() => onNavigate(item.id)}
              data-testid={`nav-${item.id}`}
            >
              {isActive && (
                <motion.div
                  className="absolute top-0 left-1/2 w-8 h-1 bg-primary rounded-full"
                  layoutId="activeIndicator"
                  initial={{ opacity: 0, x: "-50%" }}
                  animate={{ opacity: 1, x: "-50%" }}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                />
              )}
              
              <motion.div
                animate={{ scale: isActive ? 1.1 : 1 }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
              >
                <Icon className="w-5 h-5" />
              </motion.div>
              
              <span className="text-xs font-medium" data-testid={`text-nav-${item.id}`}>
                {item.label}
              </span>
            </motion.button>
          );
        })}
      </div>
    </nav>
  );
}
