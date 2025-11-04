#!/bin/bash

# CropGuard AI - Environment Setup Script
# Sets up the complete ML pipeline environment

set -e

echo "🌾 Setting up CropGuard AI ML Pipeline Environment..."

# Create project structure
echo "📁 Creating project directories..."
mkdir -p data/{plantvillage,new_plant_diseases,plantdoc,rice_diseases}
mkdir -p models
mkdir -p logs/{tensorboard,training}
mkdir -p checkpoints
mkdir -p results
mkdir -p notebooks

# Create Python virtual environment
echo "🐍 Creating Python virtual environment..."
python3 -m venv cropguard_env

# Activate virtual environment
echo "🔄 Activating virtual environment..."
source cropguard_env/bin/activate

# Upgrade pip
echo "📦 Upgrading pip..."
pip install --upgrade pip

# Install requirements
echo "📚 Installing Python packages..."
pip install -r requirements.txt

# Setup Kaggle API
echo "🔑 Setting up Kaggle API..."
if [ ! -f ~/.kaggle/kaggle.json ]; then
    echo "⚠️  Kaggle API credentials not found!"
    echo "Please follow these steps:"
    echo "1. Go to https://www.kaggle.com/account"
    echo "2. Click 'Create New API Token'"
    echo "3. Save kaggle.json to ~/.kaggle/kaggle.json"
    echo "4. Run: chmod 600 ~/.kaggle/kaggle.json"
    echo ""
    read -p "Press Enter after setting up Kaggle credentials..."
fi

# Verify Kaggle setup
if command -v kaggle &> /dev/null; then
    echo "✅ Kaggle API configured successfully"
    kaggle --version
else
    echo "❌ Kaggle API setup failed"
fi

# Setup Weights & Biases (optional)
echo "📊 Setting up Weights & Biases..."
read -p "Do you want to setup Weights & Biases? (y/n): " setup_wandb
if [ "$setup_wandb" = "y" ]; then
    wandb login
    echo "✅ Weights & Biases configured"
else
    echo "⏭️  Skipping Weights & Biases setup"
fi

# Create .env file
echo "⚙️  Creating environment configuration..."
cat > .env << EOF
# CropGuard AI Environment Configuration

# Kaggle
KAGGLE_USERNAME=your_kaggle_username
KAGGLE_KEY=your_kaggle_key

# Weights & Biases
WANDB_API_KEY=your_wandb_api_key
WANDB_PROJECT=cropguard-ai

# Model Training
CUDA_VISIBLE_DEVICES=0
TF_CPP_MIN_LOG_LEVEL=2

# API Configuration
API_HOST=0.0.0.0
API_PORT=8000
EOF

echo "📝 Please edit .env file with your actual credentials"

# Download sample datasets
echo "📥 Downloading sample datasets..."
./cropguard_env/bin/python << EOF
import sys
sys.path.append('src')
from data_loader import DatasetDownloader

# Initialize downloader
downloader = DatasetDownloader()

# Download datasets
print("Downloading PlantVillage dataset...")
success = downloader.download_kaggle_dataset(
    "abdallahalidev/plantvillage-dataset",
    "data/plantvillage"
)

if success:
    print("✅ PlantVillage dataset downloaded successfully")
else:
    print("❌ Failed to download PlantVillage dataset")

print("Downloading New Plant Diseases dataset...")
success = downloader.download_kaggle_dataset(
    "vipoooool/new-plant-diseases-dataset", 
    "data/new_plant_diseases"
)

if success:
    print("✅ New Plant Diseases dataset downloaded successfully")
else:
    print("❌ Failed to download New Plant Diseases dataset")
EOF

# Create Jupyter notebook for exploration
echo "📓 Creating exploration notebook..."
cat > notebooks/data_exploration.ipynb << 'EOF'
{
 "cells": [
  {
   "cell_type": "markdown",
   "metadata": {},
   "source": [
    "# CropGuard AI - Data Exploration\n",
    "\n",
    "This notebook explores the crop disease datasets and visualizes the data distribution."
   ]
  },
  {
   "cell_type": "code",
   "execution_count": null,
   "metadata": {},
   "outputs": [],
   "source": [
    "import sys\n",
    "sys.path.append('../src')\n",
    "\n",
    "import numpy as np\n",
    "import pandas as pd\n",
    "import matplotlib.pyplot as plt\n",
    "import seaborn as sns\n",
    "from pathlib import Path\n",
    "import cv2\n",
    "from PIL import Image\n",
    "\n",
    "from data_loader import CropDiseaseDataset\n",
    "\n",
    "# Set style\n",
    "plt.style.use('seaborn-v0_8')\n",
    "sns.set_palette('husl')"
   ]
  },
  {
   "cell_type": "code",
   "execution_count": null,
   "metadata": {},
   "outputs": [],
   "source": [
    "# Load dataset\n",
    "dataset = CropDiseaseDataset()\n",
    "dataset.load_all_datasets()\n",
    "\n",
    "print(f\"Total images: {len(dataset.image_paths)}\")\n",
    "print(f\"Number of classes: {len(dataset.class_names)}\")\n",
    "print(f\"Classes: {dataset.class_names[:10]}...\")  # Show first 10 classes"
   ]
  },
  {
   "cell_type": "code",
   "execution_count": null,
   "metadata": {},
   "outputs": [],
   "source": [
    "# Visualize class distribution\n",
    "class_counts = pd.Series(dataset.labels).value_counts()\n",
    "\n",
    "plt.figure(figsize=(15, 8))\n",
    "class_counts.plot(kind='bar')\n",
    "plt.title('Disease Class Distribution')\n",
    "plt.xlabel('Disease Classes')\n",
    "plt.ylabel('Number of Images')\n",
    "plt.xticks(rotation=45, ha='right')\n",
    "plt.tight_layout()\n",
    "plt.show()"
   ]
  },
  {
   "cell_type": "code",
   "execution_count": null,
   "metadata": {},
   "outputs": [],
   "source": [
    "# Display sample images\n",
    "fig, axes = plt.subplots(2, 5, figsize=(20, 8))\n",
    "axes = axes.ravel()\n",
    "\n",
    "for i in range(10):\n",
    "    img_path = dataset.image_paths[i * 100]  # Sample every 100th image\n",
    "    label = dataset.labels[i * 100]\n",
    "    \n",
    "    img = Image.open(img_path)\n",
    "    axes[i].imshow(img)\n",
    "    axes[i].set_title(f'{label}', fontsize=10)\n",
    "    axes[i].axis('off')\n",
    "\n",
    "plt.tight_layout()\n",
    "plt.show()"
   ]
  }
 ],
 "metadata": {
  "kernelspec": {
   "display_name": "Python 3",
   "language": "python",
   "name": "python3"
  },
  "language_info": {
   "codemirror_mode": {
    "name": "ipython",
    "version": 3
   },
   "file_extension": ".py",
   "mimetype": "text/x-python",
   "name": "python",
   "nbconvert_exporter": "python",
   "pygments_lexer": "ipython3",
   "version": "3.8.10"
  }
 },
 "nbformat": 4,
 "nbformat_minor": 4
}
EOF

# Create training script
echo "🚀 Creating training script..."
cat > scripts/train_models.sh << 'EOF'
#!/bin/bash

# CropGuard AI - Model Training Script

echo "🌾 Starting CropGuard AI Model Training..."

# Activate virtual environment
source cropguard_env/bin/activate

# Set environment variables
export PYTHONPATH="${PYTHONPATH}:$(pwd)/src"
export TF_CPP_MIN_LOG_LEVEL=2

# Run training
echo "🔥 Training models..."
python src/model_trainer.py

echo "✅ Training completed!"
echo "📊 Check results in the models/ directory"
echo "📈 View training logs in logs/tensorboard/"

# Start API server
read -p "Do you want to start the API server? (y/n): " start_api
if [ "$start_api" = "y" ]; then
    echo "🚀 Starting API server..."
    python src/api_server.py
fi
EOF

chmod +x scripts/train_models.sh

# Create inference script
echo "🔮 Creating inference script..."
cat > scripts/test_inference.py << 'EOF'
#!/usr/bin/env python3

"""
Test script for CropGuard AI inference
"""

import requests
import sys
from pathlib import Path

def test_api_inference(image_path: str, api_url: str = "http://localhost:8000"):
    """Test API inference with a sample image"""
    
    # Check if image exists
    if not Path(image_path).exists():
        print(f"❌ Image not found: {image_path}")
        return
    
    # Test health endpoint
    try:
        response = requests.get(f"{api_url}/health")
        if response.status_code == 200:
            print("✅ API server is healthy")
            print(f"📊 {response.json()}")
        else:
            print("❌ API server health check failed")
            return
    except requests.exceptions.ConnectionError:
        print("❌ Cannot connect to API server. Make sure it's running.")
        return
    
    # Test prediction endpoint
    try:
        with open(image_path, 'rb') as f:
            files = {'file': f}
            response = requests.post(f"{api_url}/predict", files=files)
        
        if response.status_code == 200:
            result = response.json()
            print("\n🎯 Prediction Results:")
            print(f"Disease: {result['disease']}")
            print(f"Confidence: {result['confidence']:.2%}")
            print(f"Severity: {result['severity']}")
            print(f"Affected Area: {result['affected_area']:.1f}%")
            print(f"Recommendations: {len(result['recommendations'])} items")
            print(f"Treatments: {len(result['treatments'])} options")
        else:
            print(f"❌ Prediction failed: {response.text}")
    
    except Exception as e:
        print(f"❌ Error during prediction: {e}")

if __name__ == "__main__":
    if len(sys.argv) > 1:
        image_path = sys.argv[1]
    else:
        # Use a sample image from the dataset
        sample_images = list(Path("data").rglob("*.jpg"))
        if sample_images:
            image_path = str(sample_images[0])
            print(f"Using sample image: {image_path}")
        else:
            print("❌ No sample images found. Please provide an image path.")
            sys.exit(1)
    
    test_api_inference(image_path)
EOF

chmod +x scripts/test_inference.py

echo ""
echo "🎉 CropGuard AI ML Pipeline setup completed!"
echo ""
echo "📋 Next steps:"
echo "1. Edit .env file with your credentials"
echo "2. Run: source cropguard_env/bin/activate"
echo "3. Run: ./scripts/train_models.sh"
echo "4. Test inference: python scripts/test_inference.py [image_path]"
echo ""
echo "📚 Additional resources:"
echo "- Explore data: jupyter notebook notebooks/data_exploration.ipynb"
echo "- Monitor training: tensorboard --logdir logs/tensorboard"
echo "- API docs: http://localhost:8000/docs (after starting server)"
echo ""
echo "🌾 Happy farming with AI! 🚀"