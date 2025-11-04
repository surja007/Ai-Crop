import { Card, CardContent } from "@/components/ui/card";
import { BarChart3, Users, Leaf, Award } from "lucide-react";

const StatsSection = () => {
  const stats = [
    {
      icon: Users,
      value: "50,000+",
      label: "Farmers Protected",
      color: "text-primary"
    },
    {
      icon: Leaf,
      value: "2M+",
      label: "Crops Analyzed",
      color: "text-accent"
    },
    {
      icon: BarChart3,
      value: "98.5%",
      label: "Detection Accuracy",
      color: "text-primary"
    },
    {
      icon: Award,
      value: "45%",
      label: "Yield Improvement",
      color: "text-accent"
    }
  ];

  return (
    <section className="bg-gradient-to-r from-primary to-accent py-16 text-primary-foreground">
      <div className="container mx-auto px-4">
        <div className="mb-12 text-center">
          <h2 className="mb-4 text-4xl font-bold">
            Trusted by Farmers Worldwide
          </h2>
          <p className="mx-auto max-w-2xl text-lg opacity-90">
            Real impact on real farms, protecting crops and increasing yields
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, index) => (
            <Card key={index} className="border-none bg-primary-foreground/10 backdrop-blur">
              <CardContent className="p-6 text-center">
                <div className="mb-4 flex justify-center">
                  <div className="rounded-full bg-primary-foreground/20 p-3">
                    <stat.icon className="h-8 w-8 text-primary-foreground" />
                  </div>
                </div>
                <div className="text-4xl font-bold text-primary-foreground">{stat.value}</div>
                <div className="mt-2 text-sm text-primary-foreground/80">{stat.label}</div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default StatsSection;
