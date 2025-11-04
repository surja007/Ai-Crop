# 🚀 CropGuard AI - Complete Setup Guide

## 📋 **Prerequisites**

- Node.js 18+ and npm
- Python 3.8+
- Git
- 8GB RAM minimum
- 20GB free disk space

## 🌐 **Web Application Setup**

### **1. Install Dependencies**
```bash
npm install
```

### **2. Start Development Server**
```bash
npm run dev
```

### **3. Build for Production**
```bash
npm run build
```

## 🤖 **ML Pipeline Setup**

### **1. Navigate to ML Pipeline**
```bash
cd ml_pipeline
```

### **2. Run Setup Script**
```bash
./quick_setup.sh
```

### **3. Start Training**
```bash
# Activate environment
source cropguard_env/bin/activate

# Quick training with synthetic data
python train_fixed.py

# Full training with real datasets (requires Kaggle)
python full_training_pipeline.py
```

## 🔑 **Kaggle Setup (Optional)**

For real dataset training:

1. Go to https://www.kaggle.com/account
2. Click "Create New API Token"
3. Download kaggle.json
4. Setup credentials:
```bash
mkdir -p ~/.kaggle
cp ~/Downloads/kaggle.json ~/.kaggle/kaggle.json
chmod 600 ~/.kaggle/kaggle.json
```

## 🚀 **API Deployment**

```bash
cd ml_pipeline
source cropguard_env/bin/activate
python production_api.py
```

API will be available at: http://localhost:8000

## ✅ **Verification**

### **Web App**
- Visit: http://localhost:5173
- Check all pages load correctly
- Test image upload functionality

### **ML Pipeline**
- Models saved in `ml_pipeline/models/`
- Results in `ml_pipeline/results/`
- API responds at `http://localhost:8000/health`

## 🔧 **Troubleshooting**

See [TROUBLESHOOTING.md](TROUBLESHOOTING.md) for common issues and solutions.