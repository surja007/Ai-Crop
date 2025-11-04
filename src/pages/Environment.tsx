import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Thermometer,
  Droplets,
  Wind,
  CloudRain,
  Sun,
  Eye,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Activity,
  MapPin,
  Calendar,
  Wifi,
  WifiOff
} from "lucide-react";
import Header from "@/components/Header";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";

interface SensorData {
  id: string;
  name: string;
  location: string;
  status: "online" | "offline" | "warning";
  lastUpdate: string;
  readings: {
    temperature: number;
    humidity: number;
    soilMoisture: number;
    lightIntensity: number;
    windSpeed: number;
    rainfall: number;
  };
}

interface WeatherForecast {
  date: string;
  temperature: { min: number; max: number };
  humidity: number;
  rainfall: number;
  windSpeed: number;
  conditions: string;
  diseaseRisk: "low" | "medium" | "high";
}

const Environment = () => {
  const [selectedSensor, setSelectedSensor] = useState<string>("sensor-1");
  const [isConnected, setIsConnected] = useState(true);

  const sensors: SensorData[] = [
    {
      id: "sensor-1",
      name: "Field A - North",
      location: "Tomato Field A1",
      status: "online",
      lastUpdate: "2 minutes ago",
      readings: {
        temperature: 24.5,
        humidity: 68,
        soilMoisture: 45,
        lightIntensity: 850,
        windSpeed: 12,
        rainfall: 2.3
      }
    },
    {
      id: "sensor-2",
      name: "Field B - Center",
      location: "Wheat Field B3",
      status: "online",
      lastUpdate: "1 minute ago",
      readings: {
        temperature: 26.2,
        humidity: 72,
        soilMoisture: 38,
        lightIntensity: 920,
        windSpeed: 8,
        rainfall: 1.8
      }
    },
    {
      id: "sensor-3",
      name: "Field C - South",
      location: "Corn Field C2",
      status: "warning",
      lastUpdate: "15 minutes ago",
      readings: {
        temperature: 28.1,
        humidity: 85,
        soilMoisture: 52,
        lightIntensity: 780,
        windSpeed: 15,
        rainfall: 4.2
      }
    }
  ];

  const forecast: WeatherForecast[] = [
    {
      date: "Today",
      temperature: { min: 18, max: 26 },
      humidity: 70,
      rainfall: 2.5,
      windSpeed: 12,
      conditions: "Partly Cloudy",
      diseaseRisk: "medium"
    },
    {
      date: "Tomorrow",
      temperature: { min: 20, max: 28 },
      humidity: 75,
      rainfall: 5.2,
      windSpeed: 8,
      conditions: "Light Rain",
      diseaseRisk: "high"
    },
    {
      date: "Day 3",
      temperature: { min: 19, max: 25 },
      humidity: 65,
      rainfall: 0.8,
      windSpeed: 15,
      conditions: "Sunny",
      diseaseRisk: "low"
    },
    {
      date: "Day 4",
      temperature: { min: 22, max: 29 },
      humidity: 68,
      rainfall: 1.2,
      windSpeed: 10,
      conditions: "Partly Cloudy",
      diseaseRisk: "medium"
    },
    {
      date: "Day 5",
      temperature: { min: 21, max: 27 },
      humidity: 72,
      rainfall: 3.1,
      windSpeed: 14,
      conditions: "Overcast",
      diseaseRisk: "medium"
    }
  ];

  const historicalData = [
    { time: "00:00", temperature: 22, humidity: 65, soilMoisture: 42 },
    { time: "04:00", temperature: 20, humidity: 70, soilMoisture: 43 },
    { time: "08:00", temperature: 23, humidity: 68, soilMoisture: 41 },
    { time: "12:00", temperature: 26, humidity: 65, soilMoisture: 40 },
    { time: "16:00", temperature: 28, humidity: 62, soilMoisture: 38 },
    { time: "20:00", temperature: 25, humidity: 68, soilMoisture: 42 },
  ];

  const selectedSensorData = sensors.find(s => s.id === selectedSensor) || sensors[0];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "online": return "success";
      case "warning": return "warning";
      case "offline": return "destructive";
      default: return "secondary";
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case "low": return "text-green-600";
      case "medium": return "text-yellow-600";
      case "high": return "text-red-600";
      default: return "text-gray-600";
    }
  };

  const getRiskBadgeColor = (risk: string) => {
    switch (risk) {
      case "low": return "success";
      case "medium": return "warning";
      case "high": return "destructive";
      default: return "secondary";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">Environmental Monitoring</h1>
              <p className="text-muted-foreground">
                Real-time sensor data and weather forecasting for optimal crop management
              </p>
            </div>
            <div className="flex items-center gap-2">
              {isConnected ? (
                <Badge variant="success" className="flex items-center gap-1">
                  <Wifi className="h-3 w-3" />
                  Connected
                </Badge>
              ) : (
                <Badge variant="destructive" className="flex items-center gap-1">
                  <WifiOff className="h-3 w-3" />
                  Disconnected
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* Alerts */}
        <div className="mb-6 space-y-4">
          <Alert className="border-red-200 bg-red-50">
            <AlertTriangle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-800">
              High humidity detected in Field C - Increased disease risk for fungal infections
            </AlertDescription>
          </Alert>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Sensor Selection */}
          <div className="lg:col-span-1 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Active Sensors</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {sensors.map((sensor) => (
                  <div
                    key={sensor.id}
                    className={`p-3 rounded-lg border cursor-pointer transition-all ${
                      selectedSensor === sensor.id 
                        ? "border-primary bg-primary/5" 
                        : "border-border hover:border-primary/50"
                    }`}
                    onClick={() => setSelectedSensor(sensor.id)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-sm">{sensor.name}</h4>
                      <Badge variant={getStatusColor(sensor.status)} className="text-xs">
                        {sensor.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mb-1">{sensor.location}</p>
                    <p className="text-xs text-muted-foreground">Updated {sensor.lastUpdate}</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Current Conditions Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Current Conditions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="text-center p-3 bg-muted/50 rounded-lg">
                    <Thermometer className="h-6 w-6 mx-auto mb-1 text-red-500" />
                    <div className="text-lg font-bold">{selectedSensorData.readings.temperature}°C</div>
                    <div className="text-xs text-muted-foreground">Temperature</div>
                  </div>
                  <div className="text-center p-3 bg-muted/50 rounded-lg">
                    <Droplets className="h-6 w-6 mx-auto mb-1 text-blue-500" />
                    <div className="text-lg font-bold">{selectedSensorData.readings.humidity}%</div>
                    <div className="text-xs text-muted-foreground">Humidity</div>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Soil Moisture</span>
                      <span>{selectedSensorData.readings.soilMoisture}%</span>
                    </div>
                    <Progress value={selectedSensorData.readings.soilMoisture} className="h-2" />
                  </div>
                  
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Light Intensity</span>
                      <span>{selectedSensorData.readings.lightIntensity} lux</span>
                    </div>
                    <Progress value={(selectedSensorData.readings.lightIntensity / 1000) * 100} className="h-2" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <Tabs defaultValue="realtime" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="realtime">Real-time Data</TabsTrigger>
                <TabsTrigger value="forecast">Weather Forecast</TabsTrigger>
                <TabsTrigger value="analytics">Analytics</TabsTrigger>
              </TabsList>

              <TabsContent value="realtime" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>24-Hour Trends - {selectedSensorData.name}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={historicalData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="time" />
                        <YAxis />
                        <Tooltip />
                        <Line type="monotone" dataKey="temperature" stroke="hsl(0 84% 60%)" strokeWidth={2} name="Temperature (°C)" />
                        <Line type="monotone" dataKey="humidity" stroke="hsl(199 89% 48%)" strokeWidth={2} name="Humidity (%)" />
                        <Line type="monotone" dataKey="soilMoisture" stroke="hsl(142 71% 45%)" strokeWidth={2} name="Soil Moisture (%)" />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <div className="grid gap-4 md:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Wind & Weather</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Wind className="h-5 w-5 text-gray-500" />
                          <span className="text-sm">Wind Speed</span>
                        </div>
                        <span className="font-semibold">{selectedSensorData.readings.windSpeed} km/h</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <CloudRain className="h-5 w-5 text-blue-500" />
                          <span className="text-sm">Rainfall (24h)</span>
                        </div>
                        <span className="font-semibold">{selectedSensorData.readings.rainfall} mm</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Sun className="h-5 w-5 text-yellow-500" />
                          <span className="text-sm">Light Intensity</span>
                        </div>
                        <span className="font-semibold">{selectedSensorData.readings.lightIntensity} lux</span>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Disease Risk Assessment</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="text-center">
                        <div className="text-3xl font-bold text-yellow-600 mb-2">Medium</div>
                        <p className="text-sm text-muted-foreground">Current Risk Level</p>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Late Blight</span>
                          <span className="text-red-600">High</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Powdery Mildew</span>
                          <span className="text-yellow-600">Medium</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Root Rot</span>
                          <span className="text-green-600">Low</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="forecast" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>5-Day Weather Forecast</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {forecast.map((day, index) => (
                        <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                          <div className="flex items-center space-x-4">
                            <div className="text-center min-w-[80px]">
                              <div className="font-medium">{day.date}</div>
                              <div className="text-sm text-muted-foreground">{day.conditions}</div>
                            </div>
                            <div className="grid grid-cols-4 gap-6 text-sm">
                              <div>
                                <div className="text-muted-foreground">Temp</div>
                                <div className="font-medium">{day.temperature.min}°-{day.temperature.max}°C</div>
                              </div>
                              <div>
                                <div className="text-muted-foreground">Humidity</div>
                                <div className="font-medium">{day.humidity}%</div>
                              </div>
                              <div>
                                <div className="text-muted-foreground">Rain</div>
                                <div className="font-medium">{day.rainfall}mm</div>
                              </div>
                              <div>
                                <div className="text-muted-foreground">Wind</div>
                                <div className="font-medium">{day.windSpeed}km/h</div>
                              </div>
                            </div>
                          </div>
                          <Badge variant={getRiskBadgeColor(day.diseaseRisk)}>
                            {day.diseaseRisk} risk
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="analytics" className="space-y-6">
                <div className="grid gap-6 md:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardTitle>Environmental Trends</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={250}>
                        <AreaChart data={historicalData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="time" />
                          <YAxis />
                          <Tooltip />
                          <Area type="monotone" dataKey="humidity" stackId="1" stroke="hsl(199 89% 48%)" fill="hsl(199 89% 48% / 0.3)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Optimization Recommendations</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg">
                        <TrendingUp className="h-4 w-4 text-green-600 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium text-green-800">Irrigation Timing</p>
                          <p className="text-xs text-green-700">Reduce watering by 15% based on soil moisture levels</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3 p-3 bg-yellow-50 rounded-lg">
                        <AlertTriangle className="h-4 w-4 text-yellow-600 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium text-yellow-800">Ventilation Alert</p>
                          <p className="text-xs text-yellow-700">Increase air circulation in Field C to reduce humidity</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                        <Activity className="h-4 w-4 text-blue-600 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium text-blue-800">Preventive Treatment</p>
                          <p className="text-xs text-blue-700">Apply fungicide before expected rainfall tomorrow</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Environment;