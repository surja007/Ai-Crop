# 📁 CropGuard AI - Project Structure

## 🏗️ **Root Directory**
```
cropguard-ai/
├── 📱 src/                    # React web application
├── 🤖 ml_pipeline/           # Machine learning training pipeline
├── 📚 docs/                  # Documentation
├── 🌐 public/               # Static assets
├── ⚙️  Configuration files   # Package.json, vite.config.ts, etc.
└── 📖 README.md             # Main project documentation
```

## 📱 **Web Application (`src/`)**
```
src/
├── 📄 pages/                 # Application pages
│   ├── Index.tsx            # Landing page
│   ├── Dashboard.tsx        # Main dashboard
│   ├── Detection.tsx        # Disease detection
│   ├── Treatments.tsx       # Treatment database
│   ├── Environment.tsx      # Environmental monitoring
│   ├── Alerts.tsx          # Notifications & alerts
│   ├── Analytics.tsx       # Performance analytics
│   └── Mobile.tsx          # Mobile app info
├── 🧩 components/           # Reusable components
│   ├── ui/                 # UI primitives
│   ├── Header.tsx          # Navigation header
│   ├── HeroSection.tsx     # Landing hero
│   ├── FeaturesSection.tsx # Feature showcase
│   └── ...                 # Other components
├── 🎨 assets/              # Images and media
├── 🔧 hooks/               # Custom React hooks
├── 📚 lib/                 # Utility functions
├── 🎯 App.tsx              # Main app component
└── 🚀 main.tsx             # Application entry point
```

## 🤖 **ML Pipeline (`ml_pipeline/`)**
```
ml_pipeline/
├── 🐍 src/                  # Python source code
│   ├── data_loader.py      # Dataset handling
│   ├── model_trainer.py    # Training logic
│   └── ...
├── ⚙️  config/              # Configuration files
│   └── config.yaml         # Training parameters
├── 📜 scripts/             # Setup and utility scripts
│   ├── setup_environment.sh
│   └── quick_setup.sh
├── 🎯 Training Scripts      # Main training files
│   ├── train_fixed.py      # Quick training (recommended)
│   ├── full_training_pipeline.py  # Complete pipeline
│   └── production_api.py   # API server
├── 📊 Data Directories     # Created during training
│   ├── data/              # Datasets
│   ├── models/            # Trained models
│   ├── results/           # Evaluation results
│   ├── logs/              # Training logs
│   └── checkpoints/       # Model checkpoints
└── 📖 README.md           # ML pipeline documentation
```

## 📚 **Documentation (`docs/`)**
```
docs/
├── 📖 README.md            # Documentation index
├── 🚀 SETUP_GUIDE.md       # Complete setup instructions
├── 🔧 TROUBLESHOOTING.md   # Common issues & solutions
├── 🎯 TRAINING_GUIDE.md    # ML training guide
└── 🔧 ML_SETUP_FIX.md     # ML setup troubleshooting
```

## 🌐 **Public Assets (`public/`)**
```
public/
├── 📄 robots.txt           # SEO robots file
└── 🎨 placeholder.svg      # Placeholder image
```

## ⚙️ **Configuration Files**
```
Root/
├── 📦 package.json         # Node.js dependencies
├── ⚡ vite.config.ts       # Vite configuration
├── 🎨 tailwind.config.ts   # Tailwind CSS config
├── 📝 tsconfig.json       # TypeScript config
├── 🔍 eslint.config.js    # ESLint configuration
├── 🎯 components.json     # shadcn/ui config
└── 🚫 .gitignore          # Git ignore rules
```

## 🎯 **Key Features by Directory**

### **📱 Web Application Features**
- **Landing Page** - Hero section, features, upload demo
- **Dashboard** - Real-time monitoring, alerts, analytics
- **Detection** - AI-powered image analysis
- **Treatments** - Comprehensive treatment database
- **Environment** - Weather & sensor monitoring
- **Analytics** - Performance metrics & insights

### **🤖 ML Pipeline Features**
- **Data Loading** - Automatic dataset download
- **Model Training** - Multiple architectures (CNN, ResNet, EfficientNet)
- **Evaluation** - Comprehensive performance analysis
- **Deployment** - API server & mobile optimization
- **Monitoring** - Training logs & visualization

### **📚 Documentation Features**
- **Setup Guides** - Step-by-step instructions
- **Troubleshooting** - Common issues & solutions
- **API Documentation** - Endpoint references
- **Development Guides** - Contribution guidelines

## 🔄 **Data Flow**

```
User Upload → Web App → API Server → ML Model → Prediction → Web App → User
     ↓
Training Data → ML Pipeline → Trained Models → API Server
     ↓
Evaluation → Results → Documentation → User Insights
```

## 🚀 **Development Workflow**

1. **Frontend Development**: Work in `src/` directory
2. **ML Development**: Work in `ml_pipeline/` directory  
3. **Documentation**: Update `docs/` directory
4. **Testing**: Use both web app and API endpoints
5. **Deployment**: Build web app, deploy API server

## 📊 **File Size Overview**

- **Web App**: ~50MB (with node_modules)
- **ML Pipeline**: ~3.5GB (with datasets)
- **Trained Models**: ~100-200MB
- **Documentation**: ~5MB
- **Total Project**: ~4GB (full setup)

This organized structure separates concerns, makes development easier, and provides clear documentation for all components of the CropGuard AI system.