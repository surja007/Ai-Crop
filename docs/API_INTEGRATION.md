# 🔗 CropGuard AI - API Integration Guide

## 🎯 **Using Your Trained Model in the Web App**

The Detection page now automatically connects to your trained AI model when the API server is running.

## 🚀 **Quick Setup**

### **1. Start Your Trained Model API**
```bash
# Navigate to ML pipeline
cd ml_pipeline

# Activate environment
source cropguard_env/bin/activate

# Start the API server with your trained model
python production_api.py
```

### **2. Verify API is Running**
- Visit: http://localhost:8000/health
- Should show: `{"status": "healthy", "models_loaded": X}`

### **3. Use Real AI Detection**
- Go to: http://localhost:5173/detection
- You'll see: "Real AI Model Active" badge
- Upload crop images for real AI analysis!

## 🎨 **Web App Integration Features**

### **✅ Automatic Detection**
- Web app automatically detects if API is running
- Shows status badge: "Real AI Model Active" or "Demo Mode"
- Seamlessly switches between real AI and demo

### **✅ Real-time Status**
- Green badge: Your trained model is active
- Yellow badge: Demo mode (API not running)
- "Check API Status" button to refresh

### **✅ Error Handling**
- Falls back to demo mode if API fails
- Shows helpful instructions to start API
- No crashes or broken functionality

## 🔄 **API Response Format**

Your trained model returns:
```json
{
  "disease": "Tomato___Late_blight",
  "crop": "Tomato",
  "confidence": 0.942,
  "severity": "High", 
  "affected_area": 35.2,
  "recommendations": [...],
  "treatments": [...],
  "risk_factors": [...]
}
```

Web app automatically converts this to the UI format.

## 🎯 **Model Performance in Web App**

### **Real AI Model (API Running)**
- Uses your actual trained model
- Real disease detection from images
- Confidence scores from your model
- Treatment recommendations based on detected disease

### **Demo Mode (API Not Running)**
- Simulated analysis for demonstration
- Shows UI functionality
- Helpful instructions to enable real AI

## 🔧 **Troubleshooting**

### **"Demo Mode" Badge Showing**
```bash
# Check if API is running
curl http://localhost:8000/health

# If not running, start it:
cd ml_pipeline
source cropguard_env/bin/activate
python production_api.py
```

### **API Connection Errors**
```bash
# Check API logs for errors
# Ensure models are trained:
ls -la ml_pipeline/models/

# If no models, train them:
python train_fixed.py
```

### **CORS Issues**
The API is configured to allow all origins for development:
```python
# In production_api.py
allow_origins=["*"]  # Allows web app connection
```

## 📊 **Model Information**

### **Available Models**
- Check: http://localhost:8000/models
- Shows: Model names, accuracy, size

### **Disease Classes**
- Check: http://localhost:8000/classes  
- Shows: All detectable diseases

### **API Documentation**
- Visit: http://localhost:8000/docs
- Interactive API documentation

## 🎉 **Success Indicators**

### **✅ Real AI Working When:**
- Green "Real AI Model Active" badge
- Actual disease names in results
- Confidence scores from your model
- Fast analysis (< 3 seconds)

### **⚠️ Demo Mode When:**
- Yellow "Demo Mode" badge
- Generic mock results
- Instructions to start API
- Still functional for UI testing

## 🚀 **Next Steps**

1. **Train Better Models**: Use `full_training_pipeline.py` with real datasets
2. **Deploy to Cloud**: Host API on AWS/GCP for production
3. **Mobile Integration**: Use TensorFlow Lite models for offline mobile app
4. **Continuous Learning**: Collect user feedback to improve models

Your trained AI model is now seamlessly integrated into the CropGuard AI web application! 🌾🤖