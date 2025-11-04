import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Search,
  Filter,
  Leaf,
  Droplets,
  Zap,
  Shield,
  Calendar,
  DollarSign,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Clock,
  Beaker
} from "lucide-react";
import Header from "@/components/Header";

interface Treatment {
  id: string;
  name: string;
  type: "organic" | "chemical" | "biological" | "cultural";
  targetDiseases: string[];
  effectiveness: number;
  cost: {
    min: number;
    max: number;
    unit: string;
  };
  applicationMethod: string[];
  timing: string;
  safetyRating: number;
  environmentalImpact: "low" | "medium" | "high";
  resistanceRisk: "low" | "medium" | "high";
  description: string;
  activeIngredients?: string[];
  precautions: string[];
  benefits: string[];
  limitations: string[];
}

const Treatments = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState<string>("all");
  const [selectedDisease, setSelectedDisease] = useState<string>("all");

  const treatments: Treatment[] = [
    {
      id: "1",
      name: "Copper Hydroxide Spray",
      type: "chemical",
      targetDiseases: ["Late Blight", "Early Blight", "Bacterial Spot", "Downy Mildew"],
      effectiveness: 85,
      cost: { min: 12, max: 15, unit: "per acre" },
      applicationMethod: ["Foliar Spray", "Soil Drench"],
      timing: "Apply at first sign of disease, repeat every 7-10 days",
      safetyRating: 7,
      environmentalImpact: "medium",
      resistanceRisk: "low",
      description: "Broad-spectrum fungicide effective against bacterial and fungal diseases",
      activeIngredients: ["Copper Hydroxide 53.8%"],
      precautions: [
        "Avoid application during bloom to protect pollinators",
        "Do not apply when temperatures exceed 85°F",
        "Wear protective equipment during application"
      ],
      benefits: [
        "Broad spectrum disease control",
        "Low resistance development",
        "Can be used in organic production"
      ],
      limitations: [
        "Can cause phytotoxicity in sensitive crops",
        "May accumulate in soil over time",
        "Not effective against viral diseases"
      ]
    },
    {
      id: "2",
      name: "Bacillus subtilis QST 713",
      type: "biological",
      targetDiseases: ["Powdery Mildew", "Gray Mold", "Root Rot", "Damping Off"],
      effectiveness: 78,
      cost: { min: 18, max: 22, unit: "per acre" },
      applicationMethod: ["Foliar Spray", "Soil Application", "Seed Treatment"],
      timing: "Apply preventively every 5-7 days or at first disease symptoms",
      safetyRating: 9,
      environmentalImpact: "low",
      resistanceRisk: "low",
      description: "Beneficial bacteria that colonizes plant surfaces and suppresses disease pathogens",
      activeIngredients: ["Bacillus subtilis strain QST 713"],
      precautions: [
        "Store in cool, dry place",
        "Use within 2 years of manufacture date",
        "Compatible with most other biological products"
      ],
      benefits: [
        "Safe for beneficial insects",
        "No pre-harvest interval",
        "Enhances plant immune system",
        "Can be tank-mixed with fertilizers"
      ],
      limitations: [
        "Slower action than chemical fungicides",
        "Requires consistent application",
        "Sensitive to UV light degradation"
      ]
    },
    {
      id: "3",
      name: "Neem Oil + Potassium Bicarbonate",
      type: "organic",
      targetDiseases: ["Powdery Mildew", "Aphids", "Whiteflies", "Spider Mites"],
      effectiveness: 65,
      cost: { min: 8, max: 12, unit: "per acre" },
      applicationMethod: ["Foliar Spray"],
      timing: "Apply weekly as preventive, every 3-4 days for active infestations",
      safetyRating: 9,
      environmentalImpact: "low",
      resistanceRisk: "low",
      description: "Natural oil-based treatment with multiple modes of action against pests and diseases",
      activeIngredients: ["Neem Oil 70%", "Potassium Bicarbonate 85%"],
      precautions: [
        "Apply in early morning or evening to avoid leaf burn",
        "Test on small area first",
        "Do not apply to drought-stressed plants"
      ],
      benefits: [
        "OMRI listed for organic production",
        "Controls both insects and diseases",
        "Biodegradable and non-toxic to mammals",
        "Systemic action in plants"
      ],
      limitations: [
        "May require frequent applications",
        "Can cause leaf burn in hot weather",
        "Strong odor during application"
      ]
    },
    {
      id: "4",
      name: "Crop Rotation & Sanitation",
      type: "cultural",
      targetDiseases: ["Soil-borne Pathogens", "Nematodes", "Fungal Diseases", "Bacterial Diseases"],
      effectiveness: 70,
      cost: { min: 0, max: 5, unit: "per acre" },
      applicationMethod: ["Field Management"],
      timing: "Implement between growing seasons",
      safetyRating: 10,
      environmentalImpact: "low",
      resistanceRisk: "low",
      description: "Preventive cultural practices to break disease cycles and improve soil health",
      precautions: [
        "Plan rotation carefully to avoid related crops",
        "Ensure proper disposal of infected plant material",
        "Clean equipment between fields"
      ],
      benefits: [
        "No chemical inputs required",
        "Improves soil health and structure",
        "Reduces pest and disease pressure",
        "Cost-effective long-term strategy"
      ],
      limitations: [
        "Requires long-term planning",
        "May limit crop choices",
        "Results not immediately visible"
      ]
    }
  ];

  const diseases = [
    "Late Blight", "Early Blight", "Powdery Mildew", "Downy Mildew", 
    "Gray Mold", "Root Rot", "Bacterial Spot", "Damping Off"
  ];

  const filteredTreatments = treatments.filter(treatment => {
    const matchesSearch = treatment.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         treatment.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === "all" || treatment.type === selectedType;
    const matchesDisease = selectedDisease === "all" || 
                          treatment.targetDiseases.some(disease => 
                            disease.toLowerCase().includes(selectedDisease.toLowerCase())
                          );
    
    return matchesSearch && matchesType && matchesDisease;
  });

  const getTypeColor = (type: string) => {
    switch (type) {
      case "organic": return "success";
      case "biological": return "info";
      case "chemical": return "warning";
      case "cultural": return "secondary";
      default: return "secondary";
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case "low": return "text-green-600";
      case "medium": return "text-yellow-600";
      case "high": return "text-red-600";
      default: return "text-gray-600";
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

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Treatment Database</h1>
          <p className="text-muted-foreground">
            Comprehensive treatment options with effectiveness ratings and application guidelines
          </p>
        </div>

        {/* Filters */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="grid gap-4 md:grid-cols-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search treatments..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              
              <Select value={selectedType} onValueChange={setSelectedType}>
                <SelectTrigger>
                  <SelectValue placeholder="Treatment Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="organic">Organic</SelectItem>
                  <SelectItem value="biological">Biological</SelectItem>
                  <SelectItem value="chemical">Chemical</SelectItem>
                  <SelectItem value="cultural">Cultural</SelectItem>
                </SelectContent>
              </Select>

              <Select value={selectedDisease} onValueChange={setSelectedDisease}>
                <SelectTrigger>
                  <SelectValue placeholder="Target Disease" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Diseases</SelectItem>
                  {diseases.map(disease => (
                    <SelectItem key={disease} value={disease}>{disease}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button variant="outline" className="w-full">
                <Filter className="h-4 w-4 mr-2" />
                Advanced Filters
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Treatment Cards */}
        <div className="grid gap-6 lg:grid-cols-2">
          {filteredTreatments.map((treatment) => (
            <Card key={treatment.id} className="h-fit">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{treatment.name}</CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">
                      {treatment.description}
                    </p>
                  </div>
                  <Badge variant={getTypeColor(treatment.type)}>
                    {treatment.type}
                  </Badge>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-6">
                {/* Key Metrics */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-3 bg-muted/50 rounded-lg">
                    <div className="text-xl font-bold text-primary">
                      {treatment.effectiveness}%
                    </div>
                    <div className="text-xs text-muted-foreground">Effectiveness</div>
                  </div>
                  <div className="text-center p-3 bg-muted/50 rounded-lg">
                    <div className="text-xl font-bold text-green-600">
                      ${treatment.cost.min}-{treatment.cost.max}
                    </div>
                    <div className="text-xs text-muted-foreground">{treatment.cost.unit}</div>
                  </div>
                  <div className="text-center p-3 bg-muted/50 rounded-lg">
                    <div className="text-xl font-bold text-blue-600">
                      {treatment.safetyRating}/10
                    </div>
                    <div className="text-xs text-muted-foreground">Safety Rating</div>
                  </div>
                </div>

                {/* Target Diseases */}
                <div>
                  <h4 className="font-medium mb-2 flex items-center gap-2">
                    <Shield className="h-4 w-4" />
                    Target Diseases
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {treatment.targetDiseases.map((disease, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {disease}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Application Details */}
                <Tabs defaultValue="application" className="w-full">
                  <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="application" className="text-xs">Application</TabsTrigger>
                    <TabsTrigger value="benefits" className="text-xs">Benefits</TabsTrigger>
                    <TabsTrigger value="precautions" className="text-xs">Precautions</TabsTrigger>
                    <TabsTrigger value="impact" className="text-xs">Impact</TabsTrigger>
                  </TabsList>

                  <TabsContent value="application" className="space-y-3">
                    <div>
                      <h5 className="font-medium text-sm mb-1">Application Methods</h5>
                      <div className="flex flex-wrap gap-1">
                        {treatment.applicationMethod.map((method, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {method}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h5 className="font-medium text-sm mb-1 flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        Timing
                      </h5>
                      <p className="text-xs text-muted-foreground">{treatment.timing}</p>
                    </div>
                    {treatment.activeIngredients && (
                      <div>
                        <h5 className="font-medium text-sm mb-1 flex items-center gap-1">
                          <Beaker className="h-3 w-3" />
                          Active Ingredients
                        </h5>
                        <ul className="text-xs text-muted-foreground">
                          {treatment.activeIngredients.map((ingredient, index) => (
                            <li key={index}>• {ingredient}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="benefits" className="space-y-2">
                    {treatment.benefits.map((benefit, index) => (
                      <div key={index} className="flex items-start gap-2">
                        <CheckCircle className="h-3 w-3 text-green-500 mt-0.5 flex-shrink-0" />
                        <span className="text-xs">{benefit}</span>
                      </div>
                    ))}
                  </TabsContent>

                  <TabsContent value="precautions" className="space-y-2">
                    {treatment.precautions.map((precaution, index) => (
                      <div key={index} className="flex items-start gap-2">
                        <AlertCircle className="h-3 w-3 text-yellow-500 mt-0.5 flex-shrink-0" />
                        <span className="text-xs">{precaution}</span>
                      </div>
                    ))}
                    {treatment.limitations.length > 0 && (
                      <div className="mt-3">
                        <h5 className="font-medium text-sm mb-1">Limitations</h5>
                        {treatment.limitations.map((limitation, index) => (
                          <div key={index} className="flex items-start gap-2">
                            <AlertCircle className="h-3 w-3 text-red-500 mt-0.5 flex-shrink-0" />
                            <span className="text-xs">{limitation}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="impact" className="space-y-3">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <h5 className="font-medium text-sm mb-1">Environmental Impact</h5>
                        <span className={`text-sm font-medium ${getImpactColor(treatment.environmentalImpact)}`}>
                          {treatment.environmentalImpact.charAt(0).toUpperCase() + treatment.environmentalImpact.slice(1)}
                        </span>
                      </div>
                      <div>
                        <h5 className="font-medium text-sm mb-1">Resistance Risk</h5>
                        <span className={`text-sm font-medium ${getRiskColor(treatment.resistanceRisk)}`}>
                          {treatment.resistanceRisk.charAt(0).toUpperCase() + treatment.resistanceRisk.slice(1)}
                        </span>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>

                <div className="flex gap-2 pt-4 border-t">
                  <Button size="sm" className="flex-1">
                    <Calendar className="h-3 w-3 mr-1" />
                    Schedule Application
                  </Button>
                  <Button size="sm" variant="outline" className="flex-1">
                    <TrendingUp className="h-3 w-3 mr-1" />
                    View Efficacy Data
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredTreatments.length === 0 && (
          <Card>
            <CardContent className="p-8 text-center">
              <Leaf className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No treatments found</h3>
              <p className="text-muted-foreground">
                Try adjusting your search criteria or filters
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default Treatments;