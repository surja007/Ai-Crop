import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Bell,
  AlertTriangle,
  CheckCircle,
  Clock,
  Settings,
  Smartphone,
  Mail,
  Droplets,
  Bug,
  Leaf,
  MapPin
} from "lucide-react";
import Header from "@/components/Header";
import ErrorBoundary from "@/components/ErrorBoundary";

interface AlertItem {
  id: string;
  type: "critical" | "warning" | "info" | "success";
  category: "disease" | "weather" | "sensor" | "treatment" | "system";
  title: string;
  description: string;
  location?: string;
  timestamp: string;
  isRead: boolean;
  actionRequired: boolean;
  relatedData?: any;
}

interface NotificationSettings {
  email: boolean;
  sms: boolean;
  push: boolean;
  categories: {
    disease: boolean;
    weather: boolean;
    sensor: boolean;
    treatment: boolean;
    system: boolean;
  };
  thresholds: {
    temperature: { min: number; max: number };
    humidity: { max: number };
    soilMoisture: { min: number };
    diseaseRisk: string;
  };
}

const Alerts = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);

  const [notifications, setNotifications] = useState<NotificationSettings>({
    email: true,
    sms: false,
    push: true,
    categories: {
      disease: true,
      weather: true,
      sensor: true,
      treatment: false,
      system: true
    },
    thresholds: {
      temperature: { min: 15, max: 30 },
      humidity: { max: 80 },
      soilMoisture: { min: 30 },
      diseaseRisk: "medium"
    }
  });

  const alerts: AlertItem[] = [
    {
      id: "1",
      type: "critical",
      category: "disease",
      title: "High Disease Risk Detected",
      description: "Late blight conditions favorable in Field A. Immediate treatment recommended.",
      location: "Field A-1",
      timestamp: "2024-11-03T10:30:00Z",
      isRead: false,
      actionRequired: true,
      relatedData: { diseaseType: "Late Blight", riskLevel: 85 }
    },
    {
      id: "2",
      type: "warning",
      category: "weather",
      title: "Heavy Rainfall Expected",
      description: "15mm rainfall predicted in next 6 hours. Monitor drainage systems.",
      location: "All Fields",
      timestamp: "2024-11-03T09:15:00Z",
      isRead: false,
      actionRequired: true,
      relatedData: { rainfall: 15, duration: 6 }
    },
    {
      id: "3",
      type: "warning",
      category: "sensor",
      title: "Sensor Connectivity Issue",
      description: "Field C sensor offline for 20 minutes. Check power and network connection.",
      location: "Field C-2",
      timestamp: "2024-11-03T08:45:00Z",
      isRead: true,
      actionRequired: true,
      relatedData: { sensorId: "sensor-3", offlineDuration: 20 }
    },
    {
      id: "4",
      type: "info",
      category: "treatment",
      title: "Treatment Schedule Reminder",
      description: "Copper spray application due for tomato fields tomorrow morning.",
      location: "Field A-1, A-2",
      timestamp: "2024-11-03T07:00:00Z",
      isRead: true,
      actionRequired: false,
      relatedData: { treatmentType: "Copper Spray", scheduledTime: "2024-11-04T06:00:00Z" }
    },
    {
      id: "5",
      type: "success",
      category: "disease",
      title: "Disease Treatment Effective",
      description: "Powdery mildew symptoms reduced by 70% after biological treatment.",
      location: "Field B-3",
      timestamp: "2024-11-02T16:20:00Z",
      isRead: true,
      actionRequired: false,
      relatedData: { improvement: 70, treatmentType: "Bacillus subtilis" }
    },
    {
      id: "6",
      type: "warning",
      category: "weather",
      title: "Temperature Threshold Exceeded",
      description: "Field temperature reached 32°C. Consider additional irrigation.",
      location: "Field C-2",
      timestamp: "2024-11-02T14:30:00Z",
      isRead: true,
      actionRequired: false,
      relatedData: { temperature: 32, threshold: 30 }
    }
  ];

  const filteredAlerts = alerts.filter(alert => {
    const categoryMatch = selectedCategory === "all" || alert.category === selectedCategory;
    const readMatch = !showUnreadOnly || !alert.isRead;
    return categoryMatch && readMatch;
  });

  const getAlertTypeColor = (type: string) => {
    switch (type) {
      case "critical": return "destructive";
      case "warning": return "warning";
      case "info": return "info";
      case "success": return "success";
      default: return "secondary";
    }
  };

  const getAlertIcon = (category: string) => {
    switch (category) {
      case "disease": return Bug;
      case "weather": return Droplets;
      case "sensor": return Settings;
      case "treatment": return Leaf;
      case "system": return Bell;
      default: return Bell;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "disease": return "text-red-500";
      case "weather": return "text-blue-500";
      case "sensor": return "text-purple-500";
      case "treatment": return "text-green-500";
      case "system": return "text-gray-500";
      default: return "text-gray-500";
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  const markAsRead = (alertId: string) => {
    // Implementation would update alert read status
    console.log(`Marking alert ${alertId} as read`);
  };

  const unreadCount = alerts.filter(alert => !alert.isRead).length;
  const criticalCount = alerts.filter(alert => alert.type === "critical").length;

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background">
        <Header />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">Alerts & Notifications</h1>
              <p className="text-muted-foreground">
                Stay informed about critical events and system status
              </p>
            </div>
            <div className="flex items-center gap-4">
              <Badge variant="destructive" className="flex items-center gap-1">
                <AlertTriangle className="h-3 w-3" />
                {criticalCount} Critical
              </Badge>
              <Badge variant="secondary" className="flex items-center gap-1">
                <Bell className="h-3 w-3" />
                {unreadCount} Unread
              </Badge>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-4">
          {/* Sidebar Filters */}
          <div className="lg:col-span-1 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Filters</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Category</label>
                  <div className="space-y-2">
                    {["all", "disease", "weather", "sensor", "treatment", "system"].map((category) => (
                      <button
                        key={category}
                        onClick={() => setSelectedCategory(category)}
                        className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                          selectedCategory === category
                            ? "bg-primary text-primary-foreground"
                            : "hover:bg-muted"
                        }`}
                      >
                        {category.charAt(0).toUpperCase() + category.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">Unread only</label>
                  <Switch
                    checked={showUnreadOnly}
                    onCheckedChange={setShowUnreadOnly}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Alert Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Critical</span>
                  <Badge variant="destructive">{alerts.filter(a => a.type === "critical").length}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Warning</span>
                  <Badge variant="warning">{alerts.filter(a => a.type === "warning").length}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Info</span>
                  <Badge variant="info">{alerts.filter(a => a.type === "info").length}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Success</span>
                  <Badge variant="success">{alerts.filter(a => a.type === "success").length}</Badge>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <Tabs defaultValue="alerts" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="alerts">Active Alerts</TabsTrigger>
                <TabsTrigger value="settings">Notification Settings</TabsTrigger>
              </TabsList>

              <TabsContent value="alerts" className="space-y-4">
                {filteredAlerts.length === 0 ? (
                  <Card>
                    <CardContent className="p-8 text-center">
                      <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold mb-2">All Clear!</h3>
                      <p className="text-muted-foreground">No alerts match your current filters</p>
                    </CardContent>
                  </Card>
                ) : (
                  filteredAlerts.map((alert) => {
                    const IconComponent = getAlertIcon(alert.category);
                    return (
                      <Card key={alert.id} className={`${!alert.isRead ? "border-l-4 border-l-primary" : ""}`}>
                        <CardContent className="p-6">
                          <div className="flex items-start justify-between">
                            <div className="flex items-start space-x-4 flex-1">
                              <div className={`p-2 rounded-lg ${getCategoryColor(alert.category)} bg-current/10`}>
                                <IconComponent className={`h-5 w-5 ${getCategoryColor(alert.category)}`} />
                              </div>
                              
                              <div className="flex-1 space-y-2">
                                <div className="flex items-center gap-2">
                                  <h3 className="font-semibold">{alert.title}</h3>
                                  <Badge variant={getAlertTypeColor(alert.type)} className="text-xs">
                                    {alert.type}
                                  </Badge>
                                  {!alert.isRead && (
                                    <Badge variant="outline" className="text-xs">New</Badge>
                                  )}
                                </div>
                                
                                <p className="text-sm text-muted-foreground">{alert.description}</p>
                                
                                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                  {alert.location && (
                                    <div className="flex items-center gap-1">
                                      <MapPin className="h-3 w-3" />
                                      {alert.location}
                                    </div>
                                  )}
                                  <div className="flex items-center gap-1">
                                    <Clock className="h-3 w-3" />
                                    {formatTimestamp(alert.timestamp)}
                                  </div>
                                </div>
                                
                                {alert.actionRequired && (
                                  <div className="flex gap-2 pt-2">
                                    <Button size="sm" variant="default">
                                      Take Action
                                    </Button>
                                    <Button size="sm" variant="outline">
                                      View Details
                                    </Button>
                                  </div>
                                )}
                              </div>
                            </div>
                            
                            {!alert.isRead && (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => markAsRead(alert.id)}
                              >
                                Mark Read
                              </Button>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })
                )}
              </TabsContent>

              <TabsContent value="settings" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Notification Channels</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Mail className="h-5 w-5 text-blue-500" />
                        <div>
                          <p className="font-medium">Email Notifications</p>
                          <p className="text-sm text-muted-foreground">Receive alerts via email</p>
                        </div>
                      </div>
                      <Switch
                        checked={notifications.email}
                        onCheckedChange={(checked) => 
                          setNotifications(prev => ({ ...prev, email: checked }))
                        }
                      />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Smartphone className="h-5 w-5 text-green-500" />
                        <div>
                          <p className="font-medium">SMS Notifications</p>
                          <p className="text-sm text-muted-foreground">Receive critical alerts via SMS</p>
                        </div>
                      </div>
                      <Switch
                        checked={notifications.sms}
                        onCheckedChange={(checked) => 
                          setNotifications(prev => ({ ...prev, sms: checked }))
                        }
                      />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Bell className="h-5 w-5 text-purple-500" />
                        <div>
                          <p className="font-medium">Push Notifications</p>
                          <p className="text-sm text-muted-foreground">Browser and mobile app notifications</p>
                        </div>
                      </div>
                      <Switch
                        checked={notifications.push}
                        onCheckedChange={(checked) => 
                          setNotifications(prev => ({ ...prev, push: checked }))
                        }
                      />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Alert Categories</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {Object.entries(notifications.categories).map(([category, enabled]) => (
                      <div key={category} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          {React.createElement(getAlertIcon(category), { 
                            className: `h-5 w-5 ${getCategoryColor(category)}` 
                          })}
                          <div>
                            <p className="font-medium capitalize">{category} Alerts</p>
                            <p className="text-sm text-muted-foreground">
                              {category === "disease" && "Disease detection and risk alerts"}
                              {category === "weather" && "Weather condition warnings"}
                              {category === "sensor" && "Sensor status and connectivity"}
                              {category === "treatment" && "Treatment schedules and reminders"}
                              {category === "system" && "System status and maintenance"}
                            </p>
                          </div>
                        </div>
                        <Switch
                          checked={enabled}
                          onCheckedChange={(checked) => 
                            setNotifications(prev => ({ 
                              ...prev, 
                              categories: { ...prev.categories, [category]: checked }
                            }))
                          }
                        />
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Alert Thresholds</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium">Min Temperature (°C)</label>
                        <input 
                          type="number" 
                          value={notifications.thresholds.temperature.min}
                          className="w-full mt-1 px-3 py-2 border rounded-lg"
                          onChange={(e) => setNotifications(prev => ({
                            ...prev,
                            thresholds: {
                              ...prev.thresholds,
                              temperature: { ...prev.thresholds.temperature, min: Number(e.target.value) }
                            }
                          }))}
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium">Max Temperature (°C)</label>
                        <input 
                          type="number" 
                          value={notifications.thresholds.temperature.max}
                          className="w-full mt-1 px-3 py-2 border rounded-lg"
                          onChange={(e) => setNotifications(prev => ({
                            ...prev,
                            thresholds: {
                              ...prev.thresholds,
                              temperature: { ...prev.thresholds.temperature, max: Number(e.target.value) }
                            }
                          }))}
                        />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium">Max Humidity (%)</label>
                        <input 
                          type="number" 
                          value={notifications.thresholds.humidity.max}
                          className="w-full mt-1 px-3 py-2 border rounded-lg"
                          onChange={(e) => setNotifications(prev => ({
                            ...prev,
                            thresholds: {
                              ...prev.thresholds,
                              humidity: { max: Number(e.target.value) }
                            }
                          }))}
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium">Min Soil Moisture (%)</label>
                        <input 
                          type="number" 
                          value={notifications.thresholds.soilMoisture.min}
                          className="w-full mt-1 px-3 py-2 border rounded-lg"
                          onChange={(e) => setNotifications(prev => ({
                            ...prev,
                            thresholds: {
                              ...prev.thresholds,
                              soilMoisture: { min: Number(e.target.value) }
                            }
                          }))}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
      </div>
    </ErrorBoundary>
  );
};

export default Alerts;