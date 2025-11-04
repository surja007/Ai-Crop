import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Smartphone,
  Download,
  Camera,
  MapPin,
  Wifi,
  WifiOff,
  Battery,
  Bell,
  Scan,
  Cloud,
  HardDrive,
  Zap,
  Shield,
  Users,
  Star,
  Play,
  Apple,
  PlayCircle
} from "lucide-react";
import Header from "@/components/Header";

const Mobile = () => {
  const [selectedPlatform, setSelectedPlatform] = useState("android");

  const appFeatures = [
    {
      icon: Camera,
      title: "Instant Disease Detection",
      description: "Take photos and get AI-powered disease analysis in seconds, even offline",
      highlight: "Works offline"
    },
    {
      icon: MapPin,
      title: "GPS Field Mapping",
      description: "Automatically tag detection locations and build comprehensive field maps",
      highlight: "Auto-location"
    },
    {
      icon: Bell,
      title: "Smart Notifications",
      description: "Receive real-time alerts about weather conditions and disease risks",
      highlight: "Push alerts"
    },
    {
      icon: Cloud,
      title: "Cloud Sync",
      description: "Seamlessly sync data between mobile app and web dashboard",
      highlight: "Real-time sync"
    },
    {
      icon: Scan,
      title: "Batch Processing",
      description: "Process multiple images at once and generate comprehensive reports",
      highlight: "Bulk analysis"
    },
    {
      icon: Shield,
      title: "Offline Mode",
      description: "Continue working in areas with poor connectivity using edge AI",
      highlight: "No internet needed"
    }
  ];

  const mobileStats = {
    downloads: "50,000+",
    rating: 4.8,
    reviews: 2340,
    countries: 45,
    languages: 12,
    offlineAccuracy: "92%"
  };

  const screenshots = [
    {
      title: "Disease Detection",
      description: "Point, shoot, and get instant results",
      image: "/api/placeholder/300/600"
    },
    {
      title: "Field Dashboard",
      description: "Monitor all your fields in one view",
      image: "/api/placeholder/300/600"
    },
    {
      title: "Treatment Guide",
      description: "Step-by-step treatment instructions",
      image: "/api/placeholder/300/600"
    },
    {
      title: "Weather Alerts",
      description: "Stay ahead of disease-favorable conditions",
      image: "/api/placeholder/300/600"
    }
  ];

  const testimonials = [
    {
      name: "Maria Santos",
      location: "Brazil",
      crop: "Coffee",
      quote: "Detected coffee rust 2 weeks earlier than usual. Saved my entire harvest!",
      rating: 5
    },
    {
      name: "John Mitchell",
      location: "Iowa, USA",
      crop: "Corn",
      quote: "The offline mode is a game-changer. Works perfectly in remote fields.",
      rating: 5
    },
    {
      name: "Priya Sharma",
      location: "India",
      crop: "Rice",
      quote: "Easy to use interface. My father learned it in just one day.",
      rating: 5
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-full text-primary font-medium mb-6">
            <Smartphone className="h-4 w-4" />
            Mobile App Available
          </div>
          
          <h1 className="text-4xl font-bold text-foreground mb-4">
            CropGuard AI in Your Pocket
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Take the power of AI disease detection anywhere. Works offline, syncs online, 
            and helps you protect your crops 24/7.
          </p>

          <div className="flex justify-center gap-4 mb-8">
            <Button size="lg" className="flex items-center gap-2">
              <Play className="h-5 w-5" />
              Download for Android
            </Button>
            <Button size="lg" variant="outline" className="flex items-center gap-2">
              <Apple className="h-5 w-5" />
              Download for iOS
            </Button>
          </div>

          <div className="flex justify-center gap-8 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Star className="h-4 w-4 text-yellow-500" />
              {mobileStats.rating} rating
            </div>
            <div>{mobileStats.downloads} downloads</div>
            <div>{mobileStats.countries} countries</div>
          </div>
        </div>

        {/* Key Features */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold text-center mb-12">Mobile-First Features</h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {appFeatures.map((feature, index) => (
              <Card key={index} className="relative overflow-hidden">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <feature.icon className="h-8 w-8 text-primary" />
                    <Badge variant="secondary" className="text-xs">
                      {feature.highlight}
                    </Badge>
                  </div>
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* App Screenshots */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold text-center mb-12">See It In Action</h2>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {screenshots.map((screenshot, index) => (
              <div key={index} className="text-center">
                <div className="bg-gradient-to-br from-primary/10 to-accent/10 rounded-2xl p-6 mb-4 aspect-[3/5] flex items-center justify-center">
                  <Smartphone className="h-32 w-20 text-primary/30" />
                </div>
                <h3 className="font-semibold mb-2">{screenshot.title}</h3>
                <p className="text-sm text-muted-foreground">{screenshot.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Technical Specifications */}
        <section className="mb-16">
          <Tabs defaultValue="features" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="features">Features</TabsTrigger>
              <TabsTrigger value="technical">Technical Specs</TabsTrigger>
              <TabsTrigger value="offline">Offline Capabilities</TabsTrigger>
            </TabsList>

            <TabsContent value="features" className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Core Functionality</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Disease Detection</span>
                      <Badge variant="success">50+ diseases</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Crop Types Supported</span>
                      <Badge variant="success">25+ crops</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Detection Speed</span>
                      <Badge variant="success">&lt; 3 seconds</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Offline Accuracy</span>
                      <Badge variant="success">92%</Badge>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Smart Features</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">GPS Tagging</span>
                      <Badge variant="info">Automatic</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Weather Integration</span>
                      <Badge variant="info">Real-time</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Treatment Reminders</span>
                      <Badge variant="info">Smart alerts</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Multi-language</span>
                      <Badge variant="info">12 languages</Badge>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="technical" className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>System Requirements</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <h4 className="font-medium mb-2">Android</h4>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        <li>• Android 8.0 or higher</li>
                        <li>• 4GB RAM minimum</li>
                        <li>• 2GB storage space</li>
                        <li>• Camera with autofocus</li>
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-medium mb-2">iOS</h4>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        <li>• iOS 13.0 or higher</li>
                        <li>• iPhone 7 or newer</li>
                        <li>• 2GB storage space</li>
                        <li>• Camera with autofocus</li>
                      </ul>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Performance Metrics</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">App Size</span>
                      <span className="font-medium">45 MB</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Battery Usage</span>
                      <span className="font-medium">Low impact</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Data Usage</span>
                      <span className="font-medium">&lt; 1MB/day</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Offline Model Size</span>
                      <span className="font-medium">120 MB</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="offline" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Edge AI Technology</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-6 md:grid-cols-2">
                    <div>
                      <h4 className="font-semibold mb-3 flex items-center gap-2">
                        <HardDrive className="h-4 w-4" />
                        On-Device Processing
                      </h4>
                      <ul className="space-y-2 text-sm text-muted-foreground">
                        <li>• Quantized neural networks for mobile</li>
                        <li>• 92% accuracy without internet</li>
                        <li>• Processes images in under 3 seconds</li>
                        <li>• Automatic model updates when online</li>
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-semibold mb-3 flex items-center gap-2">
                        <Zap className="h-4 w-4" />
                        Smart Sync
                      </h4>
                      <ul className="space-y-2 text-sm text-muted-foreground">
                        <li>• Queue detections when offline</li>
                        <li>• Automatic sync when connected</li>
                        <li>• Conflict resolution for data integrity</li>
                        <li>• Bandwidth-optimized transfers</li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="grid gap-6 md:grid-cols-3">
                <Card>
                  <CardHeader className="text-center">
                    <Wifi className="h-8 w-8 mx-auto text-green-500 mb-2" />
                    <CardTitle className="text-lg">Online Mode</CardTitle>
                  </CardHeader>
                  <CardContent className="text-center">
                    <div className="text-2xl font-bold text-green-600 mb-2">98.5%</div>
                    <p className="text-sm text-muted-foreground">Detection accuracy with cloud AI</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="text-center">
                    <WifiOff className="h-8 w-8 mx-auto text-blue-500 mb-2" />
                    <CardTitle className="text-lg">Offline Mode</CardTitle>
                  </CardHeader>
                  <CardContent className="text-center">
                    <div className="text-2xl font-bold text-blue-600 mb-2">92%</div>
                    <p className="text-sm text-muted-foreground">Detection accuracy with edge AI</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="text-center">
                    <Battery className="h-8 w-8 mx-auto text-yellow-500 mb-2" />
                    <CardTitle className="text-lg">Battery Life</CardTitle>
                  </CardHeader>
                  <CardContent className="text-center">
                    <div className="text-2xl font-bold text-yellow-600 mb-2">8+ hrs</div>
                    <p className="text-sm text-muted-foreground">Continuous field use</p>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </section>

        {/* User Testimonials */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold text-center mb-12">What Farmers Say</h2>
          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((testimonial, index) => (
              <Card key={index}>
                <CardContent className="p-6">
                  <div className="flex items-center gap-1 mb-3">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <blockquote className="text-sm mb-4 italic">
                    "{testimonial.quote}"
                  </blockquote>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm">{testimonial.name}</p>
                      <p className="text-xs text-muted-foreground">{testimonial.location}</p>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {testimonial.crop}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Download CTA */}
        <section className="text-center bg-gradient-to-r from-primary/10 to-accent/10 rounded-2xl p-12">
          <h2 className="text-3xl font-bold mb-4">Ready to Transform Your Farming?</h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join thousands of farmers worldwide who are already using CropGuard AI to protect their crops and increase yields.
          </p>
          
          <div className="flex justify-center gap-4 mb-6">
            <Button size="lg" className="flex items-center gap-2">
              <PlayCircle className="h-5 w-5" />
              Get it on Google Play
            </Button>
            <Button size="lg" variant="outline" className="flex items-center gap-2">
              <Apple className="h-5 w-5" />
              Download on App Store
            </Button>
          </div>
          
          <p className="text-sm text-muted-foreground">
            Free download • No subscription required • Works offline
          </p>
        </section>
      </div>
    </div>
  );
};

export default Mobile;