import { Button } from "@/components/ui/button";
import { ArrowRight, Scan } from "lucide-react";
import { useNavigate } from "react-router-dom";
import heroImage from "@/assets/hero-crops.jpg";

const HeroSection = () => {
  const navigate = useNavigate();

  return (
    <section className="relative min-h-[600px] overflow-hidden">
      {/* Background Image with Overlay */}
      <div 
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${heroImage})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/80 to-transparent" />
      </div>
      
      {/* Content */}
      <div className="container relative mx-auto px-4 py-24">
        <div className="max-w-2xl space-y-6">
          <div className="inline-block rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
            AI-Powered Agriculture
          </div>
          
          <h1 className="text-5xl font-bold leading-tight text-foreground lg:text-6xl">
            Protect Your Crops with
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent"> AI Intelligence</span>
          </h1>
          
          <p className="text-lg text-muted-foreground">
            Detect crop diseases early, predict outbreaks, and get personalized treatment recommendations. 
            CropGuard AI empowers farmers with real-time insights for healthier, more productive harvests.
          </p>
          
          <div className="flex flex-wrap gap-4">
            <Button 
              variant="hero" 
              size="lg"
              onClick={() => navigate("/detection")}
            >
              <Scan className="h-5 w-5" />
              Start Detection
              <ArrowRight className="h-5 w-5" />
            </Button>
            <Button 
              variant="outline" 
              size="lg"
              onClick={() => navigate("/dashboard")}
            >
              View Dashboard
            </Button>
          </div>
          
          {/* Stats */}
          <div className="grid grid-cols-3 gap-6 pt-8">
            <div className="space-y-1">
              <div className="text-3xl font-bold text-primary">98%</div>
              <div className="text-sm text-muted-foreground">Accuracy Rate</div>
            </div>
            <div className="space-y-1">
              <div className="text-3xl font-bold text-primary">50+</div>
              <div className="text-sm text-muted-foreground">Disease Types</div>
            </div>
            <div className="space-y-1">
              <div className="text-3xl font-bold text-primary">24/7</div>
              <div className="text-sm text-muted-foreground">Monitoring</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
