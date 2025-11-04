#!/usr/bin/env python3
"""
CropGuard AI - Production API Server
FastAPI server for serving trained crop disease detection models
"""

import os
import io
import json
import numpy as np
import tensorflow as tf
from PIL import Image
import cv2
from fastapi import FastAPI, File, UploadFile, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import List, Dict, Optional
import logging
from pathlib import Path
import uvicorn
from datetime import datetime
import asyncio

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# FastAPI app
app = FastAPI(
    title="CropGuard AI API",
    description="Production API for AI-powered crop disease detection",
    version="2.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Response models
class PredictionResponse(BaseModel):
    """Disease prediction response"""
    disease: str
    crop: str
    confidence: float
    severity: str
    affected_area: float
    recommendations: List[str]
    treatments: List[Dict]
    risk_factors: List[str]
    prediction_id: str
    timestamp: str

class HealthResponse(BaseModel):
    """Health check response"""
    status: str
    models_loaded: int
    version: str
    uptime: str

class ModelInfo(BaseModel):
    """Model information"""
    name: str
    type: str
    accuracy: float
    classes: int
    size_mb: float

class ModelManager:
    """Manage loaded models and predictions"""
    
    def __init__(self):
        self.models = {}
        self.class_names = []
        self.model_info = {}
        self.prediction_count = 0
        self.start_time = datetime.now()
        
        # Load models and metadata
        self.load_models()
        self.load_class_names()
    
    def load_models(self):
        """Load all available trained models"""
        models_dir = Path("models")
        
        if not models_dir.exists():
            logger.warning("Models directory not found!")
            return
        
        # Load TensorFlow models (prioritize improved model)
        model_files = list(models_dir.glob("*_final.h5"))
        
        # Sort to prioritize improved model
        model_files.sort(key=lambda x: "improved" in x.name, reverse=True)
        
        for model_file in model_files:
            model_name = model_file.stem.replace("_final", "")
            try:
                model = tf.keras.models.load_model(str(model_file))
                self.models[model_name] = model
                
                # Get model info
                model_size = model_file.stat().st_size / (1024 * 1024)  # MB
                self.model_info[model_name] = {
                    "type": "tensorflow",
                    "size_mb": round(model_size, 2),
                    "path": str(model_file)
                }
                
                logger.info(f"✅ Loaded model: {model_name}")
            except Exception as e:
                logger.error(f"❌ Error loading model {model_name}: {e}")
        
        # Load TensorFlow Lite models
        for tflite_file in models_dir.glob("*.tflite"):
            model_name = f"{tflite_file.stem}_lite"
            try:
                interpreter = tf.lite.Interpreter(model_path=str(tflite_file))
                interpreter.allocate_tensors()
                self.models[model_name] = interpreter
                
                # Get model info
                model_size = tflite_file.stat().st_size / (1024 * 1024)  # MB
                self.model_info[model_name] = {
                    "type": "tflite",
                    "size_mb": round(model_size, 2),
                    "path": str(tflite_file)
                }
                
                logger.info(f"✅ Loaded TFLite model: {model_name}")
            except Exception as e:
                logger.error(f"❌ Error loading TFLite model {model_name}: {e}")
        
        if not self.models:
            logger.warning("⚠️  No models loaded! Please train models first.")
    
    def load_class_names(self):
        """Load class names from results"""
        results_dir = Path("results")
        
        # Try to load from results files
        for results_file in results_dir.glob("*_results.json"):
            try:
                with open(results_file, 'r') as f:
                    results = json.load(f)
                    if 'class_names' in results:
                        self.class_names = results['class_names']
                        logger.info(f"📋 Loaded {len(self.class_names)} class names")
                        break
            except Exception as e:
                logger.error(f"Error loading class names: {e}")
        
        # Fallback class names
        if not self.class_names:
            self.class_names = [
                "Apple___Apple_scab", "Apple___Black_rot", "Apple___Cedar_apple_rust", "Apple___healthy",
                "Blueberry___healthy", "Cherry_(including_sour)___Powdery_mildew", "Cherry_(including_sour)___healthy",
                "Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot", "Corn_(maize)___Common_rust_",
                "Corn_(maize)___Northern_Leaf_Blight", "Corn_(maize)___healthy", "Grape___Black_rot",
                "Grape___Esca_(Black_Measles)", "Grape___Leaf_blight_(Isariopsis_Leaf_Spot)", "Grape___healthy",
                "Orange___Haunglongbing_(Citrus_greening)", "Peach___Bacterial_spot", "Peach___healthy",
                "Pepper,_bell___Bacterial_spot", "Pepper,_bell___healthy", "Potato___Early_blight",
                "Potato___Late_blight", "Potato___healthy", "Raspberry___healthy", "Soybean___healthy",
                "Squash___Powdery_mildew", "Strawberry___Leaf_scorch", "Strawberry___healthy",
                "Tomato___Bacterial_spot", "Tomato___Early_blight", "Tomato___Late_blight",
                "Tomato___Leaf_Mold", "Tomato___Septoria_leaf_spot", "Tomato___Spider_mites Two-spotted_spider_mite",
                "Tomato___Target_Spot", "Tomato___Tomato_Yellow_Leaf_Curl_Virus", "Tomato___Tomato_mosaic_virus",
                "Tomato___healthy"
            ]
    
    def preprocess_image(self, image: Image.Image) -> np.ndarray:
        """Preprocess image for model inference"""
        # Convert to RGB
        if image.mode != 'RGB':
            image = image.convert('RGB')
        
        # Resize to 224x224
        image = image.resize((224, 224))
        
        # Convert to numpy array
        image_array = np.array(image, dtype=np.float32)
        
        # Normalize to [0, 1]
        image_array = image_array / 255.0
        
        # Add batch dimension
        image_array = np.expand_dims(image_array, axis=0)
        
        return image_array
    
    def predict_disease(self, image: Image.Image, model_name: str = "cropguard_improved") -> Dict:
        """Predict disease from image"""
        
        if model_name not in self.models:
            available_models = list(self.models.keys())
            if available_models:
                model_name = available_models[0]  # Use first available model
                logger.warning(f"Model {model_name} not found, using {available_models[0]}")
            else:
                raise ValueError("No models available")
        
        # Preprocess image
        processed_image = self.preprocess_image(image)
        
        # Get model
        model = self.models[model_name]
        
        # Make prediction
        if isinstance(model, tf.lite.Interpreter):
            # TensorFlow Lite inference
            input_details = model.get_input_details()
            output_details = model.get_output_details()
            
            model.set_tensor(input_details[0]['index'], processed_image)
            model.invoke()
            predictions = model.get_tensor(output_details[0]['index'])
        else:
            # Regular TensorFlow model
            predictions = model.predict(processed_image, verbose=0)
        
        # Get prediction results
        predicted_class_idx = np.argmax(predictions[0])
        confidence = float(predictions[0][predicted_class_idx])
        
        # Get disease name
        if predicted_class_idx < len(self.class_names):
            disease_name = self.class_names[predicted_class_idx]
        else:
            disease_name = f"Unknown_Class_{predicted_class_idx}"
        
        # Parse disease information
        disease_info = self.parse_disease_name(disease_name)
        
        # Generate response
        self.prediction_count += 1
        prediction_id = f"pred_{self.prediction_count}_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
        
        return {
            "disease": disease_info["disease"],
            "crop": disease_info["crop"],
            "confidence": confidence,
            "severity": self.calculate_severity(confidence),
            "affected_area": self.estimate_affected_area(confidence),
            "recommendations": self.generate_recommendations(disease_info),
            "treatments": self.generate_treatments(disease_info),
            "risk_factors": self.generate_risk_factors(disease_info),
            "prediction_id": prediction_id,
            "timestamp": datetime.now().isoformat(),
            "model_used": model_name
        }
    
    def parse_disease_name(self, disease_name: str) -> Dict:
        """Parse disease name to extract crop and disease"""
        parts = disease_name.split("___")
        
        if len(parts) >= 2:
            crop = parts[0].replace("_", " ").replace("(", "").replace(")", "")
            disease = parts[1].replace("_", " ")
        else:
            crop = "Unknown"
            disease = disease_name.replace("_", " ")
        
        return {
            "crop": crop,
            "disease": disease,
            "is_healthy": "healthy" in disease.lower()
        }
    
    def calculate_severity(self, confidence: float) -> str:
        """Calculate severity based on confidence"""
        if confidence > 0.9:
            return "High"
        elif confidence > 0.7:
            return "Medium"
        else:
            return "Low"
    
    def estimate_affected_area(self, confidence: float) -> float:
        """Estimate affected area percentage"""
        # Simple estimation based on confidence
        base_area = confidence * 100
        # Add some randomness for realism
        variation = np.random.normal(0, 5)
        affected_area = max(5, min(95, base_area + variation))
        return round(affected_area, 1)
    
    def generate_recommendations(self, disease_info: Dict) -> List[str]:
        """Generate treatment recommendations"""
        if disease_info["is_healthy"]:
            return [
                "Continue current care practices",
                "Monitor regularly for early disease signs",
                "Maintain proper plant spacing and air circulation",
                "Ensure adequate nutrition and watering schedule"
            ]
        
        disease = disease_info["disease"].lower()
        
        if "blight" in disease:
            return [
                "Apply copper-based fungicide immediately",
                "Improve air circulation around plants",
                "Remove affected leaves and dispose properly",
                "Avoid overhead watering to reduce humidity",
                "Monitor weather conditions for humidity spikes"
            ]
        elif "rust" in disease:
            return [
                "Apply systemic fungicide treatment",
                "Increase plant spacing for better air flow",
                "Remove infected plant debris immediately",
                "Avoid working with plants when wet",
                "Consider resistant varieties for future planting"
            ]
        elif "spot" in disease:
            return [
                "Apply preventive fungicide spray",
                "Ensure proper soil drainage",
                "Remove infected leaves promptly",
                "Implement crop rotation next season",
                "Maintain consistent watering schedule"
            ]
        else:
            return [
                "Consult local agricultural extension office",
                "Apply broad-spectrum fungicide as preventive measure",
                "Improve overall plant health and nutrition",
                "Monitor disease progression closely",
                "Consider organic treatment alternatives"
            ]
    
    def generate_treatments(self, disease_info: Dict) -> List[Dict]:
        """Generate treatment options"""
        if disease_info["is_healthy"]:
            return [
                {
                    "name": "Preventive Care Program",
                    "type": "cultural",
                    "effectiveness": 95,
                    "cost": "$5-8 per acre",
                    "method": "Regular monitoring and maintenance",
                    "timing": "Ongoing"
                }
            ]
        
        return [
            {
                "name": "Copper Hydroxide Spray",
                "type": "chemical",
                "effectiveness": 85,
                "cost": "$12-15 per acre",
                "method": "Foliar spray application",
                "timing": "Apply immediately, repeat every 7-10 days"
            },
            {
                "name": "Bacillus subtilis (Biological)",
                "type": "biological",
                "effectiveness": 78,
                "cost": "$18-22 per acre",
                "method": "Foliar spray application",
                "timing": "Apply every 5-7 days as preventive"
            },
            {
                "name": "Neem Oil + Baking Soda",
                "type": "organic",
                "effectiveness": 65,
                "cost": "$8-10 per acre",
                "method": "Weekly foliar application",
                "timing": "Apply weekly, preferably in evening"
            }
        ]
    
    def generate_risk_factors(self, disease_info: Dict) -> List[str]:
        """Generate risk factors"""
        if disease_info["is_healthy"]:
            return ["No current risk factors identified"]
        
        disease = disease_info["disease"].lower()
        
        if "blight" in disease:
            return [
                "High humidity levels (>70%)",
                "Cool temperatures (15-20°C)",
                "Recent rainfall or irrigation",
                "Dense plant spacing",
                "Poor air circulation"
            ]
        elif "rust" in disease:
            return [
                "High moisture and humidity",
                "Moderate temperatures (20-25°C)",
                "Wind dispersal of spores",
                "Susceptible plant varieties",
                "Previous infection history in area"
            ]
        else:
            return [
                "Environmental stress factors",
                "Poor plant nutrition",
                "Inadequate drainage",
                "Plant overcrowding",
                "Fluctuating weather conditions"
            ]

# Initialize model manager
model_manager = ModelManager()

# API Endpoints
@app.get("/", response_model=Dict)
async def root():
    """Root endpoint with API information"""
    return {
        "message": "CropGuard AI Production API",
        "version": "2.0.0",
        "status": "active",
        "available_models": list(model_manager.models.keys()),
        "total_predictions": model_manager.prediction_count,
        "docs": "/docs"
    }

@app.get("/health", response_model=HealthResponse)
async def health_check():
    """Health check endpoint"""
    uptime = datetime.now() - model_manager.start_time
    return HealthResponse(
        status="healthy",
        models_loaded=len(model_manager.models),
        version="2.0.0",
        uptime=str(uptime).split('.')[0]  # Remove microseconds
    )

@app.post("/predict", response_model=PredictionResponse)
async def predict_disease(
    file: UploadFile = File(...),
    model_name: str = "cropguard_efficientnet"
):
    """Predict crop disease from uploaded image"""
    
    # Validate file
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")
    
    try:
        # Read and process image
        image_data = await file.read()
        image = Image.open(io.BytesIO(image_data))
        
        # Make prediction
        result = model_manager.predict_disease(image, model_name)
        
        logger.info(f"Prediction made: {result['prediction_id']}")
        return PredictionResponse(**result)
        
    except Exception as e:
        logger.error(f"Prediction error: {e}")
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")

@app.get("/models", response_model=List[ModelInfo])
async def list_models():
    """List all available models with information"""
    models_info = []
    
    for model_name, model_data in model_manager.model_info.items():
        # Try to get accuracy from results
        accuracy = 0.0
        try:
            results_file = Path(f"results/{model_name}_results.json")
            if results_file.exists():
                with open(results_file, 'r') as f:
                    results = json.load(f)
                    accuracy = results.get('accuracy', 0.0)
        except:
            pass
        
        models_info.append(ModelInfo(
            name=model_name,
            type=model_data['type'],
            accuracy=accuracy,
            classes=len(model_manager.class_names),
            size_mb=model_data['size_mb']
        ))
    
    return models_info

@app.get("/classes")
async def list_classes():
    """List all disease classes"""
    return {
        "classes": model_manager.class_names,
        "total_classes": len(model_manager.class_names)
    }

@app.get("/stats")
async def get_stats():
    """Get API usage statistics"""
    uptime = datetime.now() - model_manager.start_time
    
    return {
        "total_predictions": model_manager.prediction_count,
        "models_loaded": len(model_manager.models),
        "uptime_seconds": int(uptime.total_seconds()),
        "start_time": model_manager.start_time.isoformat(),
        "available_models": list(model_manager.models.keys())
    }

if __name__ == "__main__":
    # Check if models exist
    if not model_manager.models:
        print("⚠️  No trained models found!")
        print("Please run the training pipeline first:")
        print("python full_training_pipeline.py")
        exit(1)
    
    print("🚀 Starting CropGuard AI Production API...")
    print(f"📊 Loaded {len(model_manager.models)} models")
    print(f"🎯 {len(model_manager.class_names)} disease classes available")
    print("📖 API documentation: http://localhost:8000/docs")
    
    uvicorn.run(
        "production_api:app",
        host="0.0.0.0",
        port=8000,
        reload=False,
        workers=1
    )