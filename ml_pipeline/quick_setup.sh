#!/bin/bash

# CropGuard AI - Quick Setup Script (Fixed Version)
# Simplified setup with better compatibility

set -e

echo "🌾 CropGuard AI - Quick Setup (Fixed Version)"
echo "=============================================="

# Check Python version
echo "🐍 Checking Python version..."
python3 --version

# Create virtual environment
echo "📦 Creating virtual environment..."
python3 -m venv cropguard_env

# Activate virtual environment
echo "🔄 Activating virtual environment..."
source cropguard_env/bin/activate

# Upgrade pip
echo "⬆️  Upgrading pip..."
./cropguard_env/bin/pip install --upgrade pip

# Install minimal requirements first
echo "📚 Installing core packages..."
./cropguard_env/bin/pip install tensorflow numpy pandas scikit-learn

echo "📚 Installing image processing packages..."
./cropguard_env/bin/pip install opencv-python Pillow matplotlib seaborn

echo "📚 Installing ML utilities..."
./cropguard_env/bin/pip install kaggle tqdm requests

echo "📚 Installing API packages..."
./cropguard_env/bin/pip install fastapi uvicorn pydantic python-multipart

echo "📚 Installing additional packages..."
./cropguard_env/bin/pip install python-dotenv pyyaml albumentations tensorboard

# Optional: Install wandb if user wants it
read -p "Do you want to install Weights & Biases for experiment tracking? (y/n): " install_wandb
if [ "$install_wandb" = "y" ]; then
    ./cropguard_env/bin/pip install wandb
    echo "✅ Weights & Biases installed"
else
    echo "⏭️  Skipping Weights & Biases"
fi

# Create directories
echo "📁 Creating project directories..."
mkdir -p data/{plantvillage,new_plant_diseases,plantdoc,rice_diseases}
mkdir -p models logs checkpoints results notebooks

# Create .env file
echo "⚙️  Creating environment file..."
cat > .env << EOF
# CropGuard AI Environment Configuration

# Kaggle API (Get from https://www.kaggle.com/account)
KAGGLE_USERNAME=your_kaggle_username
KAGGLE_KEY=your_kaggle_key

# Weights & Biases (Optional)
WANDB_API_KEY=your_wandb_api_key
WANDB_PROJECT=cropguard-ai

# Training Configuration
CUDA_VISIBLE_DEVICES=0
TF_CPP_MIN_LOG_LEVEL=2

# API Configuration
API_HOST=0.0.0.0
API_PORT=8000
EOF

# Check Kaggle setup
echo "🔑 Checking Kaggle setup..."
if [ -f ~/.kaggle/kaggle.json ]; then
    echo "✅ Kaggle credentials found"
else
    echo "⚠️  Kaggle credentials not found!"
    echo "Please follow these steps:"
    echo "1. Go to https://www.kaggle.com/account"
    echo "2. Click 'Create New API Token'"
    echo "3. Save kaggle.json to ~/.kaggle/kaggle.json"
    echo "4. Run: chmod 600 ~/.kaggle/kaggle.json"
    echo ""
fi

# Create simple training script
echo "🚀 Creating simple training launcher..."
cat > train_simple.py << 'EOF'
#!/usr/bin/env python3
"""
Simple training script for CropGuard AI
"""

import os
import sys
from pathlib import Path

def main():
    print("🌾 CropGuard AI - Simple Training")
    print("=" * 40)
    
    # Check environment
    try:
        import tensorflow as tf
        print(f"✅ TensorFlow {tf.__version__} installed")
    except ImportError:
        print("❌ TensorFlow not found! Please run setup first.")
        return
    
    try:
        import kaggle
        print("✅ Kaggle API available")
    except ImportError:
        print("❌ Kaggle not found! Please run setup first.")
        return
    
    # Check for datasets
    data_dir = Path("data")
    if not data_dir.exists():
        print("📁 Creating data directory...")
        data_dir.mkdir()
    
    # Simple dataset download
    print("📥 Downloading sample dataset...")
    try:
        import kaggle
        kaggle.api.dataset_download_files(
            "abdallahalidev/plantvillage-dataset",
            path="data/plantvillage",
            unzip=True
        )
        print("✅ Dataset downloaded successfully!")
    except Exception as e:
        print(f"⚠️  Dataset download failed: {e}")
        print("You can download manually from Kaggle")
    
    print("\n🎯 Next steps:")
    print("1. Configure Kaggle credentials in ~/.kaggle/kaggle.json")
    print("2. Edit .env file with your settings")
    print("3. Run the full training pipeline")
    print("\n✅ Setup completed!")

if __name__ == "__main__":
    main()
EOF

chmod +x train_simple.py

# Create test script
echo "🧪 Creating test script..."
cat > test_setup.py << 'EOF'
#!/usr/bin/env python3
"""
Test script to verify setup
"""

def test_imports():
    """Test if all required packages are installed"""
    
    packages = [
        'tensorflow', 'numpy', 'pandas', 'sklearn',
        'cv2', 'PIL', 'matplotlib', 'seaborn',
        'kaggle', 'requests', 'tqdm',
        'fastapi', 'uvicorn', 'pydantic'
    ]
    
    print("🧪 Testing package imports...")
    
    for package in packages:
        try:
            if package == 'cv2':
                import cv2
            elif package == 'PIL':
                import PIL
            elif package == 'sklearn':
                import sklearn
            else:
                __import__(package)
            print(f"✅ {package}")
        except ImportError as e:
            print(f"❌ {package}: {e}")
    
    # Test TensorFlow GPU
    try:
        import tensorflow as tf
        print(f"\n🔥 TensorFlow version: {tf.__version__}")
        print(f"🖥️  GPU available: {tf.config.list_physical_devices('GPU')}")
    except Exception as e:
        print(f"⚠️  TensorFlow issue: {e}")

if __name__ == "__main__":
    test_imports()
EOF

chmod +x test_setup.py

echo ""
echo "🎉 Quick setup completed!"
echo ""
echo "📋 Next steps:"
echo "1. Activate environment: source cropguard_env/bin/activate"
echo "2. Test setup: python3 test_setup.py"
echo "3. Configure Kaggle: Edit ~/.kaggle/kaggle.json"
echo "4. Simple training: python3 train_simple.py"
echo ""
echo "🌾 Ready to start training! 🚀"