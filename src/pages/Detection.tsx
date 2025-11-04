import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Upload, 
  Camera, 
  Loader2, 
  CheckCircle, 
  AlertTriangle,
  Leaf,
  Target
} from "lucide-react";
import Header from "@/components/Header";
import { toast } from "sonner";

interface DetectionResult {
  disease: string;
  confidence: number;
  severity: string;
  affectedArea: number;
  recommendations: string[];
  treatments: Treatment[];
  similarCases: number;
  riskFactors: string[];
}

interface Treatment {
  name: string;
  type: "organic" | "chemical" | "biological";
  effectiveness: number;
  cost: string;
  applicationMethod: string;
  timing: string;
}

const Detection = () => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [detectionResult, setDetectionResult] = useState<DetectionResult | null>(null);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [apiStatus, setApiStatus] = useState<'checking' | 'available' | 'unavailable'>('checking');
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Check API status on component mount
  useEffect(() => {
    checkApiStatus();
  }, []);
  
  const checkApiStatus = async () => {
    try {
      const response = await fetch('http://localhost:8000/health');
      if (response.ok) {
        setApiStatus('available');
      } else {
        setApiStatus('unavailable');
      }
    } catch (error) {
      setApiStatus('unavailable');
    }
  };

  const mockDetectionResult: DetectionResult = {
    disease: "Late Blight (Phytophthora infestans)",
    confidence: 94.2,
    severity: "High",
    affectedArea: 35,
    recommendations: [
      "Apply copper-based fungicide immediately",
      "Improve air circulation around plants",
      "Remove affected leaves and dispose properly",
      "Monitor weather conditions for humidity spikes",
      "Consider resistant varieties for next season"
    ],
    treatments: [
      {
        name: "Copper Hydroxide Spray",
        type: "chemical",
        effectiveness: 85,
        cost: "$12-15 per acre",
        applicationMethod: "Foliar spray",
        timing: "Apply immediately, repeat in 7-10 days"
      },
      {
        name: "Bacillus subtilis",
        type: "biological",
        effectiveness: 78,
        cost: "$18-22 per acre",
        applicationMethod: "Foliar spray",
        timing: "Apply every 5-7 days"
      },
      {
        name: "Neem Oil + Baking Soda",
        type: "organic",
        effectiveness: 65,
        cost: "$8-10 per acre",
        applicationMethod: "Foliar spray",
        timing: "Apply weekly as preventive"
      }
    ],
    similarCases: 23,
    riskFactors: [
      "High humidity (>70%)",
      "Cool temperatures (15-20°C)",
      "Recent rainfall",
      "Dense plant spacing"
    ]
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      toast.error("Please upload an image file");
      return;
    }
    
    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setSelectedImage(e.target?.result as string);
    };
    reader.readAsDataURL(file);
    
    // Start analysis
    setIsAnalyzing(true);
    setAnalysisProgress(0);
    setDetectionResult(null);
    
    try {
      // Check if API is available
      const apiUrl = 'http://localhost:8000';
      
      // Test API health first
      try {
        const healthResponse = await fetch(`${apiUrl}/health`);
        if (!healthResponse.ok) {
          throw new Error('API not available');
        }
      } catch (error) {
        console.warn('API not available, using mock data');
        // Fall back to simulation if API is not running
        simulateAnalysis();
        return;
      }
      
      // Real AI analysis with your trained model
      const formData = new FormData();
      formData.append('file', file);
      
      // Show progress while uploading and processing
      const progressInterval = setInterval(() => {
        setAnalysisProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90; // Stop at 90%, let API response complete it
          }
          return prev + Math.random() * 10;
        });
      }, 300);
      
      const response = await fetch(`${apiUrl}/predict`, {
        method: 'POST',
        body: formData,
      });
      
      clearInterval(progressInterval);
      setAnalysisProgress(100);
      
      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }
      
      const result = await response.json();
      
      // Convert API response to our format
      const detectionResult: DetectionResult = {
        disease: result.disease,
        confidence: result.confidence * 100, // Convert to percentage
        severity: result.severity,
        affectedArea: result.affected_area,
        recommendations: result.recommendations,
        treatments: result.treatments,
        similarCases: Math.floor(Math.random() * 50) + 10, // Mock for now
        riskFactors: result.risk_factors
      };
      
      setIsAnalyzing(false);
      setDetectionResult(detectionResult);
      toast.success(`Analysis complete! ${result.disease} detected with ${(result.confidence * 100).toFixed(1)}% confidence.`);
      
    } catch (error) {
      console.error('Real API failed, falling back to simulation:', error);
      // Fall back to simulation if real API fails
      simulateAnalysis();
    }
  };
  
  const simulateAnalysis = () => {
    // Fallback simulation when API is not available
    const progressInterval = setInterval(() => {
      setAnalysisProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          setIsAnalyzing(false);
          setDetectionResult(mockDetectionResult);
          toast.success("Analysis complete! (Using demo mode - start API server for real AI detection)");
          return 100;
        }
        return prev + Math.random() * 15;
      });
    }, 200);
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "High": return "destructive";
      case "Medium": return "warning";
      case "Low": return "success";
      default: return "secondary";
    }
  };

  const getTreatmentTypeColor = (type: string) => {
    switch (type) {
      case "organic": return "success";
      case "biological": return "info";
      case "chemical": return "warning";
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
              <h1 className="text-3xl font-bold text-foreground mb-2">AI Disease Detection</h1>
              <p className="text-muted-foreground">Upload crop images for instant AI-powered disease analysis</p>
            </div>
            <div className="flex items-center gap-2">
              {apiStatus === 'checking' && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></div>
                  Checking AI Model...
                </Badge>
              )}
              {apiStatus === 'available' && (
                <Badge variant="success" className="flex items-center gap-1">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  Real AI Model Active
                </Badge>
              )}
              {apiStatus === 'unavailable' && (
                <Badge variant="warning" className="flex items-center gap-1">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                  Demo Mode (Start API for Real AI)
                </Badge>
              )}
            </div>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Upload Section */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Upload Crop Image</CardTitle>
              </CardHeader>
              <CardContent>
                <div
                  className={`relative rounded-lg border-2 border-dashed p-8 text-center transition-all duration-300 ${
                    dragActive
                      ? "border-primary bg-primary/5"
                      : "border-border bg-background hover:border-primary hover:bg-muted/50"
                  }`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                    onChange={handleChange}
                    accept="image/*"
                    disabled={isAnalyzing}
                  />
                  
                  {selectedImage ? (
                    <div className="space-y-4">
                      <img 
                        src={selectedImage} 
                        alt="Selected crop" 
                        className="mx-auto max-h-64 rounded-lg object-cover"
                      />
                      {!isAnalyzing && !detectionResult && (
                        <Button onClick={() => fileInputRef.current?.click()}>
                          Choose Different Image
                        </Button>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                        <Upload className="h-8 w-8 text-primary" />
                      </div>
                      <div>
                        <p className="text-lg font-medium text-foreground">
                          Drop your crop image here, or click to browse
                        </p>
                        <p className="mt-2 text-sm text-muted-foreground">
                          Supports JPG, PNG, WEBP up to 10MB
                        </p>
                      </div>
                      <Button variant="default" size="lg">
                        <Camera className="h-4 w-4 mr-2" />
                        Choose Image
                      </Button>
                    </div>
                  )}
                </div>

                {isAnalyzing && (
                  <div className="mt-6 space-y-4">
                    <div className="flex items-center justify-center space-x-2">
                      <Loader2 className="h-5 w-5 animate-spin text-primary" />
                      <span className="text-sm font-medium">Analyzing image...</span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Analysis Progress</span>
                        <span>{Math.round(analysisProgress)}%</span>
                      </div>
                      <Progress value={analysisProgress} className="h-2" />
                    </div>
                    <div className="text-xs text-muted-foreground text-center">
                      AI is examining leaf patterns, color variations, and disease symptoms
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* API Status Information */}
            {apiStatus === 'unavailable' && (
              <Card className="border-blue-200 bg-blue-50">
                <CardHeader>
                  <CardTitle className="text-lg text-blue-900 flex items-center gap-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    Enable Real AI Detection
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-blue-800 mb-3">
                    You're currently in demo mode. To use your trained AI model:
                  </p>
                  <ol className="text-sm text-blue-800 space-y-1 mb-4">
                    <li>1. Open terminal: <code className="bg-blue-100 px-1 rounded text-xs">cd ml_pipeline</code></li>
                    <li>2. Activate environment: <code className="bg-blue-100 px-1 rounded text-xs">source cropguard_env/bin/activate</code></li>
                    <li>3. Start API: <code className="bg-blue-100 px-1 rounded text-xs">python production_api.py</code></li>
                  </ol>
                  <Button 
                    onClick={checkApiStatus} 
                    variant="outline" 
                    size="sm"
                    className="text-blue-700 border-blue-300 hover:bg-blue-100"
                  >
                    Check API Status
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Quick Tips */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Photography Tips</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    Take photos in natural daylight
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    Focus on affected leaves or areas
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    Include healthy parts for comparison
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    Avoid blurry or dark images
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Results Section */}
          <div className="space-y-6">
            {detectionResult ? (
              <>
                {/* Detection Results */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Target className="h-5 w-5 text-primary" />
                      Detection Results
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-lg">{detectionResult.disease}</h3>
                        <p className="text-sm text-muted-foreground">
                          Confidence: {detectionResult.confidence}%
                        </p>
                      </div>
                      <Badge variant={getSeverityColor(detectionResult.severity)} className="text-sm">
                        {detectionResult.severity} Severity
                      </Badge>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center p-3 bg-muted/50 rounded-lg">
                        <div className="text-2xl font-bold text-destructive">
                          {detectionResult.affectedArea}%
                        </div>
                        <div className="text-xs text-muted-foreground">Affected Area</div>
                      </div>
                      <div className="text-center p-3 bg-muted/50 rounded-lg">
                        <div className="text-2xl font-bold text-primary">
                          {detectionResult.similarCases}
                        </div>
                        <div className="text-xs text-muted-foreground">Similar Cases</div>
                      </div>
                    </div>

                    <Alert>
                      <AlertTriangle className="h-4 w-4" />
                      <AlertDescription>
                        Immediate action recommended due to high severity and favorable conditions for spread.
                      </AlertDescription>
                    </Alert>
                  </CardContent>
                </Card>

                {/* Detailed Analysis */}
                <Card>
                  <CardContent className="p-0">
                    <Tabs defaultValue="treatments" className="w-full">
                      <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="treatments">Treatments</TabsTrigger>
                        <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
                        <TabsTrigger value="risk-factors">Risk Factors</TabsTrigger>
                      </TabsList>

                      <TabsContent value="treatments" className="p-6 space-y-4">
                        <h3 className="font-semibold mb-4">Treatment Options</h3>
                        {detectionResult.treatments.map((treatment, index) => (
                          <div key={index} className="border rounded-lg p-4 space-y-3">
                            <div className="flex items-center justify-between">
                              <h4 className="font-medium">{treatment.name}</h4>
                              <div className="flex items-center gap-2">
                                <Badge variant={getTreatmentTypeColor(treatment.type)}>
                                  {treatment.type}
                                </Badge>
                                <Badge variant="outline">
                                  {treatment.effectiveness}% effective
                                </Badge>
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4 text-sm">
                              <div>
                                <span className="font-medium">Cost: </span>
                                {treatment.cost}
                              </div>
                              <div>
                                <span className="font-medium">Method: </span>
                                {treatment.applicationMethod}
                              </div>
                            </div>
                            <div className="text-sm">
                              <span className="font-medium">Timing: </span>
                              {treatment.timing}
                            </div>
                            <Progress value={treatment.effectiveness} className="h-2" />
                          </div>
                        ))}
                      </TabsContent>

                      <TabsContent value="recommendations" className="p-6">
                        <h3 className="font-semibold mb-4">Action Plan</h3>
                        <ul className="space-y-3">
                          {detectionResult.recommendations.map((rec, index) => (
                            <li key={index} className="flex items-start gap-3">
                              <div className="flex-shrink-0 w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center text-xs font-medium text-primary">
                                {index + 1}
                              </div>
                              <span className="text-sm">{rec}</span>
                            </li>
                          ))}
                        </ul>
                      </TabsContent>

                      <TabsContent value="risk-factors" className="p-6">
                        <h3 className="font-semibold mb-4">Contributing Risk Factors</h3>
                        <div className="space-y-3">
                          {detectionResult.riskFactors.map((factor, index) => (
                            <div key={index} className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                              <AlertTriangle className="h-4 w-4 text-yellow-500" />
                              <span className="text-sm">{factor}</span>
                            </div>
                          ))}
                        </div>
                        <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                          <p className="text-sm text-blue-800">
                            <strong>Prevention Tip:</strong> Monitor these conditions closely and consider 
                            preventive treatments when multiple risk factors are present.
                          </p>
                        </div>
                      </TabsContent>
                    </Tabs>
                  </CardContent>
                </Card>
              </>
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <Leaf className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Ready for Analysis</h3>
                  <p className="text-muted-foreground">
                    Upload an image to get started with AI-powered disease detection
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Detection;