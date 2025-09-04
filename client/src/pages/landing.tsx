import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Leaf, Target, Users, TrendingUp, ArrowRight } from "lucide-react";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-green-100 dark:from-green-950 dark:to-green-900">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-green-200 dark:border-green-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <Leaf className="h-8 w-8 text-green-600" />
              <span className="text-2xl font-bold text-green-600" data-testid="text-brand-name">NivaNet</span>
            </div>
            <Button 
              onClick={handleLogin}
              className="bg-green-600 hover:bg-green-700 text-white"
              data-testid="button-login"
            >
              Get Started
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <motion.h1
              className="text-5xl lg:text-7xl font-bold text-gray-900 dark:text-white mb-6"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              data-testid="text-hero-title"
            >
              Transform Your
              <span className="text-green-600 block">Digital Footprint</span>
            </motion.h1>
            
            <motion.p
              className="text-xl lg:text-2xl text-gray-600 dark:text-gray-300 mb-8 max-w-3xl mx-auto"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              data-testid="text-hero-subtitle"
            >
              Turn invisible digital carbon into living wildlife ecosystems. 
              Motivate sustainable behavior through emotional connection and measurable impact.
            </motion.p>
            
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <Button 
                size="lg"
                onClick={handleLogin}
                className="bg-green-600 hover:bg-green-700 text-white px-8 py-4 text-lg"
                data-testid="button-hero-cta"
              >
                Start Your Journey
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button 
                size="lg"
                variant="outline"
                className="border-green-600 text-green-600 hover:bg-green-50 px-8 py-4 text-lg"
                data-testid="button-learn-more"
              >
                Learn More
              </Button>
            </motion.div>
          </div>
        </div>

        {/* Floating Elements */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {["🌱", "🦋", "🌿", "🐦", "🌳"].map((emoji, index) => (
            <motion.div
              key={index}
              className="absolute text-4xl opacity-20"
              initial={{ 
                x: Math.random() * window.innerWidth,
                y: Math.random() * 600,
                rotate: 0 
              }}
              animate={{ 
                y: [0, -20, 0],
                rotate: [0, 10, -10, 0]
              }}
              transition={{
                duration: 4 + Math.random() * 2,
                repeat: Infinity,
                delay: index * 0.5,
                ease: "easeInOut"
              }}
              data-testid={`floating-emoji-${index}`}
            >
              {emoji}
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4" data-testid="text-features-title">
              How NivaNet Works
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto" data-testid="text-features-subtitle">
              Making digital carbon visible through gamification and real-world impact
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              <Card className="h-full border-green-200 dark:border-green-800">
                <CardContent className="p-8 text-center">
                  <div className="w-16 h-16 mx-auto mb-6 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
                    <Target className="w-8 h-8 text-green-600" />
                  </div>
                  <h3 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white" data-testid="text-feature-1-title">
                    Complete Eco-Missions
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300" data-testid="text-feature-1-description">
                    Upload photos to verify sustainable actions like walking instead of driving, 
                    cleanup activities, and energy conservation.
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <Card className="h-full border-green-200 dark:border-green-800">
                <CardContent className="p-8 text-center">
                  <div className="w-16 h-16 mx-auto mb-6 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
                    <Leaf className="w-8 h-8 text-green-600" />
                  </div>
                  <h3 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white" data-testid="text-feature-2-title">
                    Grow Your Ecosystem
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300" data-testid="text-feature-2-description">
                    Watch your karma transform barren digital deserts into thriving wildlife habitats 
                    across six evolutionary stages.
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              <Card className="h-full border-green-200 dark:border-green-800">
                <CardContent className="p-8 text-center">
                  <div className="w-16 h-16 mx-auto mb-6 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
                    <TrendingUp className="w-8 h-8 text-green-600" />
                  </div>
                  <h3 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white" data-testid="text-feature-3-title">
                    Create Real Impact
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300" data-testid="text-feature-3-description">
                    Exchange karma for tangible outcomes: plant trees, remove ocean plastic, 
                    and provide solar power to rural communities.
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-green-50 dark:bg-green-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4" data-testid="text-stats-title">
              Join the Movement
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300" data-testid="text-stats-subtitle">
              Be part of a global community making a real difference
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { value: "25%", label: "Carbon Reduction Target" },
              { value: "50K+", label: "Trees to Plant" },
              { value: "$500K", label: "Conservation Funding Goal" },
              { value: "Global", label: "Community Reach" }
            ].map((stat, index) => (
              <motion.div
                key={index}
                className="text-center"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                data-testid={`stat-${index}`}
              >
                <div className="text-4xl lg:text-5xl font-bold text-green-600 mb-2" data-testid={`text-stat-${index}-value`}>
                  {stat.value}
                </div>
                <div className="text-gray-600 dark:text-gray-300" data-testid={`text-stat-${index}-label`}>
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-green-600 to-green-700">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.h2
            className="text-4xl lg:text-5xl font-bold text-white mb-6"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            data-testid="text-cta-title"
          >
            Ready to Transform Your Impact?
          </motion.h2>
          
          <motion.p
            className="text-xl text-green-100 mb-8"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            data-testid="text-cta-description"
          >
            Start your journey today and become part of the environmental gamification revolution.
          </motion.p>
          
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            <Button 
              size="lg"
              onClick={handleLogin}
              className="bg-white text-green-600 hover:bg-green-50 px-12 py-4 text-lg font-semibold"
              data-testid="button-cta-join"
            >
              Join NivaNet Now
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 dark:bg-black py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-2 mb-4 md:mb-0">
              <Leaf className="h-6 w-6 text-green-500" />
              <span className="text-xl font-bold text-white" data-testid="text-footer-brand">NivaNet</span>
            </div>
            <p className="text-gray-400 text-center" data-testid="text-footer-copyright">
              © 2024 NivaNet. Transforming digital footprints into environmental impact.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
