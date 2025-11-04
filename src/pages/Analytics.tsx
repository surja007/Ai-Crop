import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  TrendingUp,
  BarChart3,
  Download,
  Target,
  DollarSign,
  Bug,
  Activity,
  AlertTriangle,
  Shield,
  Leaf
} from "lucide-react";
import Header from "@/components/Header";
import ErrorBoundary from "@/components/ErrorBoundary";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  BarChart, 
  Bar,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  ComposedChart
} from "recharts";

interface AnalyticsData {
  diseaseDetections: any[];
  treatmentEffectiveness: any[];
  cropHealth: any[];
  costSavings: any[];
  yieldImpact: any[];
  seasonalTrends: any[];
}

const Analytics = () => {
  const [timeRange, setTimeRange] = useState("30d");
  const [selectedMetric, setSelectedMetric] = useState("detections");

  const diseaseDetectionData = [
    { month: "Jan", detections: 12, prevented: 8, treated: 4 },
    { month: "Feb", detections: 8, prevented: 6, treated: 2 },
    { month: "Mar", detections: 15, prevented: 10, treated: 5 },
    { month: "Apr", detections: 22, prevented: 18, treated: 4 },
    { month: "May", detections: 18, prevented: 14, treated: 4 },
    { month: "Jun", detections: 25, prevented: 20, treated: 5 },
  ];

  const treatmentEffectivenessData = [
    { treatment: "Copper Spray", effectiveness: 85, cost: 120, usage: 45 },
    { treatment: "Bacillus subtilis", effectiveness: 78, cost: 180, usage: 32 },
    { treatment: "Neem Oil", effectiveness: 65, cost: 80, usage: 28 },
    { treatment: "Cultural Control", effectiveness: 70, cost: 40, usage: 15 },
  ];

  const cropHealthTrends = [
    { week: "W1", tomato: 85, wheat: 88, corn: 82, overall: 85 },
    { week: "W2", tomato: 88, wheat: 90, corn: 85, overall: 88 },
    { week: "W3", tomato: 82, wheat: 87, corn: 80, overall: 83 },
    { week: "W4", tomato: 90, wheat: 92, corn: 88, overall: 90 },
    { week: "W5", tomato: 87, wheat: 89, corn: 85, overall: 87 },
    { week: "W6", tomato: 92, wheat: 94, corn: 90, overall: 92 },
  ];

  const diseaseDistribution = [
    { name: "Late Blight", value: 35, color: "#ef4444" },
    { name: "Powdery Mildew", value: 25, color: "#f97316" },
    { name: "Rust", value: 20, color: "#eab308" },
    { name: "Root Rot", value: 12, color: "#22c55e" },
    { name: "Others", value: 8, color: "#6b7280" },
  ];

  const costBenefitData = [
    { month: "Jan", investment: 2400, savings: 3200, roi: 133 },
    { month: "Feb", investment: 1800, savings: 2800, roi: 156 },
    { month: "Mar", investment: 2200, savings: 3600, roi: 164 },
    { month: "Apr", investment: 2800, savings: 4200, roi: 150 },
    { month: "May", investment: 2600, savings: 4800, roi: 185 },
    { month: "Jun", investment: 3000, savings: 5400, roi: 180 },
  ];

  const yieldImpactData = [
    { field: "Field A-1", baseline: 100, withAI: 123, improvement: 23 },
    { field: "Field A-2", baseline: 100, withAI: 118, improvement: 18 },
    { field: "Field B-1", baseline: 100, withAI: 127, improvement: 27 },
    { field: "Field B-2", baseline: 100, withAI: 115, improvement: 15 },
    { field: "Field C-1", baseline: 100, withAI: 132, improvement: 32 },
    { field: "Field C-2", baseline: 100, withAI: 121, improvement: 21 },
  ];

  const performanceMetrics = {
    totalDetections: 156,
    accuracyRate: 94.2,
    falsePositives: 8,
    earlyDetections: 142,
    treatmentSuccess: 87.5,
    costSavings: 28400,
    yieldIncrease: 23.4,
    fieldsMonitored: 12
  };

  const getMetricIcon = (metric: string) => {
    switch (metric) {
      case "detections": return Bug;
      case "treatments": return Shield;
      case "health": return Leaf;
      case "costs": return DollarSign;
      default: return BarChart3;
    }
  };

  const exportReport = () => {
    // Implementation for exporting analytics report
    console.log("Exporting analytics report...");
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background">
        <Header />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">Analytics & Reports</h1>
              <p className="text-muted-foreground">
                Comprehensive insights into crop health, disease patterns, and system performance
              </p>
            </div>
            <div className="flex items-center gap-4">
              <Select value={timeRange} onValueChange={setTimeRange}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7d">Last 7 days</SelectItem>
                  <SelectItem value="30d">Last 30 days</SelectItem>
                  <SelectItem value="90d">Last 3 months</SelectItem>
                  <SelectItem value="1y">Last year</SelectItem>
                </SelectContent>
              </Select>
              <Button onClick={exportReport} className="flex items-center gap-2">
                <Download className="h-4 w-4" />
                Export Report
              </Button>
            </div>
          </div>
        </div>

        {/* Key Performance Indicators */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Detections</CardTitle>
              <Bug className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{performanceMetrics.totalDetections}</div>
              <p className="text-xs text-muted-foreground">
                <span className="text-green-600">+12%</span> from last month
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Accuracy Rate</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{performanceMetrics.accuracyRate}%</div>
              <p className="text-xs text-muted-foreground">
                <span className="text-green-600">+2.1%</span> improvement
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Cost Savings</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${performanceMetrics.costSavings.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">
                <span className="text-green-600">+18%</span> vs traditional methods
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Yield Increase</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{performanceMetrics.yieldIncrease}%</div>
              <p className="text-xs text-muted-foreground">
                Average across all fields
              </p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="diseases">Disease Analysis</TabsTrigger>
            <TabsTrigger value="treatments">Treatment Performance</TabsTrigger>
            <TabsTrigger value="financial">Financial Impact</TabsTrigger>
            <TabsTrigger value="predictions">Predictions</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Disease Detection Trends</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <ComposedChart data={diseaseDetectionData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="prevented" fill="hsl(142 71% 45%)" name="Prevented" />
                      <Bar dataKey="treated" fill="hsl(199 89% 48%)" name="Treated" />
                      <Line type="monotone" dataKey="detections" stroke="hsl(0 84% 60%)" strokeWidth={2} name="Total Detections" />
                    </ComposedChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Crop Health Score Trends</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={cropHealthTrends}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="week" />
                      <YAxis domain={[70, 100]} />
                      <Tooltip />
                      <Line type="monotone" dataKey="tomato" stroke="hsl(0 84% 60%)" strokeWidth={2} name="Tomato" />
                      <Line type="monotone" dataKey="wheat" stroke="hsl(38 92% 50%)" strokeWidth={2} name="Wheat" />
                      <Line type="monotone" dataKey="corn" stroke="hsl(142 71% 45%)" strokeWidth={2} name="Corn" />
                      <Line type="monotone" dataKey="overall" stroke="hsl(199 89% 48%)" strokeWidth={3} name="Overall" />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
              <Card>
                <CardHeader>
                  <CardTitle>System Performance</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Early Detection Rate</span>
                    <span className="font-semibold">91%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">False Positive Rate</span>
                    <span className="font-semibold">5.8%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Treatment Success Rate</span>
                    <span className="font-semibold">87.5%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Average Response Time</span>
                    <span className="font-semibold">2.3 hours</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Field Coverage</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Total Fields Monitored</span>
                    <span className="font-semibold">12</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Active Sensors</span>
                    <span className="font-semibold">24</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Coverage Area</span>
                    <span className="font-semibold">450 acres</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Uptime</span>
                    <span className="font-semibold">99.2%</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Recent Achievements</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Badge variant="success" className="text-xs">New</Badge>
                    <span className="text-sm">Zero false negatives this month</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="info" className="text-xs">Milestone</Badge>
                    <span className="text-sm">1000+ successful detections</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="warning" className="text-xs">Record</Badge>
                    <span className="text-sm">Fastest outbreak containment: 4 hours</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="diseases" className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Disease Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <RechartsPieChart>
                      <Pie
                        data={diseaseDistribution}
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      >
                        {diseaseDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </RechartsPieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Seasonal Disease Patterns</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={diseaseDetectionData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Area type="monotone" dataKey="detections" stackId="1" stroke="hsl(0 84% 60%)" fill="hsl(0 84% 60% / 0.3)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Disease Hotspots Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="p-4 border rounded-lg">
                    <h4 className="font-semibold mb-2">Field A Sector</h4>
                    <p className="text-sm text-muted-foreground mb-2">High risk zone for Late Blight</p>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Risk Level</span>
                        <Badge variant="destructive">High</Badge>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Recent Cases</span>
                        <span>8 in last 30 days</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-4 border rounded-lg">
                    <h4 className="font-semibold mb-2">Field B Sector</h4>
                    <p className="text-sm text-muted-foreground mb-2">Moderate risk for Powdery Mildew</p>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Risk Level</span>
                        <Badge variant="warning">Medium</Badge>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Recent Cases</span>
                        <span>3 in last 30 days</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-4 border rounded-lg">
                    <h4 className="font-semibold mb-2">Field C Sector</h4>
                    <p className="text-sm text-muted-foreground mb-2">Low risk, well maintained</p>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Risk Level</span>
                        <Badge variant="success">Low</Badge>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Recent Cases</span>
                        <span>1 in last 30 days</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="treatments" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Treatment Effectiveness Comparison</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={treatmentEffectivenessData} layout="horizontal">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis dataKey="treatment" type="category" width={120} />
                    <Tooltip />
                    <Bar dataKey="effectiveness" fill="hsl(142 71% 45%)" name="Effectiveness %" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Treatment Cost Analysis</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {treatmentEffectivenessData.map((treatment, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <h4 className="font-medium">{treatment.treatment}</h4>
                          <p className="text-sm text-muted-foreground">
                            {treatment.effectiveness}% effective • ${treatment.cost}/acre
                          </p>
                        </div>
                        <Badge variant="outline">{treatment.usage}% usage</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Treatment Timeline</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">Preventive Treatment Applied</p>
                        <p className="text-xs text-muted-foreground">Field A-1 • 2 days ago</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">Disease Detected & Treated</p>
                        <p className="text-xs text-muted-foreground">Field B-3 • 5 days ago</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-yellow-50 rounded-lg">
                      <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">Follow-up Treatment Scheduled</p>
                        <p className="text-xs text-muted-foreground">Field C-2 • Tomorrow</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="financial" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Cost-Benefit Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <ComposedChart data={costBenefitData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="investment" fill="hsl(0 84% 60%)" name="Investment ($)" />
                    <Bar dataKey="savings" fill="hsl(142 71% 45%)" name="Savings ($)" />
                    <Line type="monotone" dataKey="roi" stroke="hsl(199 89% 48%)" strokeWidth={2} name="ROI %" />
                  </ComposedChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <div className="grid gap-6 lg:grid-cols-3">
              <Card>
                <CardHeader>
                  <CardTitle>Total Investment</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-red-600 mb-2">$15,800</div>
                  <p className="text-sm text-muted-foreground">System + treatments (6 months)</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Total Savings</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-green-600 mb-2">$28,400</div>
                  <p className="text-sm text-muted-foreground">Prevented losses + efficiency gains</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Net ROI</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-blue-600 mb-2">180%</div>
                  <p className="text-sm text-muted-foreground">Return on investment</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="predictions" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Yield Impact Projections</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={yieldImpactData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="field" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="baseline" fill="hsl(0 0% 60%)" name="Baseline Yield" />
                    <Bar dataKey="withAI" fill="hsl(142 71% 45%)" name="With AI System" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Predictive Insights</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <h4 className="font-semibold text-blue-800 mb-2">Weather-Based Predictions</h4>
                    <p className="text-sm text-blue-700">
                      High humidity expected next week may increase late blight risk by 40% in tomato fields.
                    </p>
                  </div>
                  <div className="p-4 bg-green-50 rounded-lg">
                    <h4 className="font-semibold text-green-800 mb-2">Seasonal Forecast</h4>
                    <p className="text-sm text-green-700">
                      Current prevention measures should reduce disease incidence by 25% compared to last season.
                    </p>
                  </div>
                  <div className="p-4 bg-yellow-50 rounded-lg">
                    <h4 className="font-semibold text-yellow-800 mb-2">Resource Optimization</h4>
                    <p className="text-sm text-yellow-700">
                      Adjusting treatment schedule could save $2,400 while maintaining 95% effectiveness.
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Recommended Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-red-100 rounded-full flex items-center justify-center text-xs font-medium text-red-600">
                      1
                    </div>
                    <div>
                      <p className="text-sm font-medium">Increase monitoring in Field A</p>
                      <p className="text-xs text-muted-foreground">High risk period approaching</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-yellow-100 rounded-full flex items-center justify-center text-xs font-medium text-yellow-600">
                      2
                    </div>
                    <div>
                      <p className="text-sm font-medium">Apply preventive treatment</p>
                      <p className="text-xs text-muted-foreground">Before expected rainfall</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center text-xs font-medium text-green-600">
                      3
                    </div>
                    <div>
                      <p className="text-sm font-medium">Optimize irrigation schedule</p>
                      <p className="text-xs text-muted-foreground">Reduce humidity levels</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
      </div>
    </ErrorBoundary>
  );
};

export default Analytics;