import { Camera, CloudRain, Brain, Bell, TrendingUp, Shield } from "lucide-react";
import FeatureCard from "./FeatureCard";

const FeaturesSection = () => {
  const features = [
    {
      icon: Camera,
      title: "AI Image Detection",
      description: "Upload crop photos and get instant disease identification with detailed analysis and confidence scores.",
      iconColor: "text-primary"
    },
    {
      icon: CloudRain,
      title: "Weather Integration",
      description: "Monitor environmental conditions and receive alerts about potential disease outbreaks based on weather patterns.",
      iconColor: "text-accent"
    },
    {
      icon: Brain,
      title: "Predictive Analytics",
      description: "Leverage machine learning to forecast disease risks and take preventive action before problems escalate.",
      iconColor: "text-primary"
    },
    {
      icon: Bell,
      title: "Smart Alerts",
      description: "Get real-time notifications about disease threats, treatment reminders, and critical environmental changes.",
      iconColor: "text-accent"
    },
    {
      icon: TrendingUp,
      title: "Crop Health Tracking",
      description: "Monitor your crops over time with detailed analytics, trends, and actionable insights for better yields.",
      iconColor: "text-primary"
    },
    {
      icon: Shield,
      title: "Treatment Recommendations",
      description: "Receive personalized, eco-friendly treatment plans with organic alternatives and application guidelines.",
      iconColor: "text-accent"
    }
  ];

  return (
    <section className="bg-gradient-subtle py-20">
      <div className="container mx-auto px-4">
        <div className="mb-12 text-center">
          <h2 className="mb-4 text-4xl font-bold text-foreground">
            Comprehensive Crop Protection
          </h2>
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
            Advanced AI technology combined with environmental monitoring to keep your crops healthy and productive
          </p>
        </div>
        
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => (
            <FeatureCard key={index} {...feature} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
