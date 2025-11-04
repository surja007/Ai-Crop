import { useState } from "react";
import { Upload, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";

const UploadSection = () => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [dragActive, setDragActive] = useState(false);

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

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      toast.error("Please upload an image file");
      return;
    }
    
    setIsAnalyzing(true);
    
    // Simulate AI analysis
    setTimeout(() => {
      setIsAnalyzing(false);
      toast.success("Analysis complete! Disease detected with 94% confidence.");
    }, 3000);
  };

  return (
    <section className="py-20">
      <div className="container mx-auto px-4">
        <div className="mb-12 text-center">
          <h2 className="mb-4 text-4xl font-bold text-foreground">
            Try Disease Detection Now
          </h2>
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
            Upload a photo of your crop to get instant AI-powered disease analysis
          </p>
        </div>

        <Card className="mx-auto max-w-2xl">
          <CardContent className="p-8">
            <div
              className={`relative rounded-lg border-2 border-dashed p-12 text-center transition-all duration-300 ${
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
                type="file"
                id="file-upload"
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                onChange={handleChange}
                accept="image/*"
                disabled={isAnalyzing}
              />
              
              {isAnalyzing ? (
                <div className="space-y-4">
                  <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />
                  <div>
                    <p className="text-lg font-medium text-foreground">Analyzing your crop...</p>
                    <p className="text-sm text-muted-foreground">Our AI is examining the image for disease signs</p>
                  </div>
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
                  <Button variant="default" size="lg" className="mt-4">
                    Choose Image
                  </Button>
                </div>
              )}
            </div>

            {/* Sample Results Preview */}
            {!isAnalyzing && (
              <div className="mt-8 rounded-lg bg-muted/50 p-6">
                <p className="mb-4 text-sm font-medium text-muted-foreground">
                  You'll receive:
                </p>
                <ul className="space-y-2 text-sm text-foreground">
                  <li className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-primary"></div>
                    Disease identification with confidence score
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-primary"></div>
                    Severity assessment and affected area analysis
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-primary"></div>
                    Treatment recommendations and prevention tips
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-primary"></div>
                    Similar cases and outbreak alerts in your region
                  </li>
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </section>
  );
};

export default UploadSection;
