# 🔧 CropGuard AI - Setup Fix Guide

## 🚨 **Current Issues Fixed**

### **Issue 1: TensorFlow Version Error**
- ❌ `tensorflow==2.13.0` no longer available
- ✅ **Fixed**: Updated to `tensorflow>=2.16.0`

### **Issue 2: Python Command Not Found**
- ❌ `python` command not available (Ubuntu uses `python3`)
- ✅ **Fixed**: All scripts now use `python3`

## 🚀 **Quick Fix - 3 Steps**

### **Step 1: Clean Previous Setup**
```bash
# Remove old virtual environment if it exists
rm -rf cropguard_env

# Go to ml_pipeline directory
cd ml_pipeline
```

### **Step 2: Run Fixed Setup**
```bash
# Use the new fixed setup script
./quick_setup.sh
```

### **Step 3: Test Installation**
```bash
# Activate environment
source cropguard_env/bin/activate

# Test all packages
python3 test_setup.py
```

## 📦 **Alternative Manual Setup**

If the script still has issues, here's the manual approach:

### **1. Create Virtual Environment**
```bash
cd ml_pipeline
python3 -m venv cropguard_env
source cropguard_env/bin/activate
```

### **2. Install Packages One by One**
```bash
# Core ML packages
pip install tensorflow numpy pandas scikit-learn

# Image processing
pip install opencv-python Pillow matplotlib seaborn

# Data handling
pip install kaggle requests tqdm

# API packages
pip install fastapi uvicorn pydantic python-multipart

# Utilities
pip install python-dotenv pyyaml albumentations tensorboard

# Optional: Experiment tracking
pip install wandb
```

### **3. Setup Kaggle Credentials**
```bash
# Create Kaggle directory
mkdir -p ~/.kaggle

# Download your kaggle.json from https://www.kaggle.com/account
# Copy it to ~/.kaggle/kaggle.json
# Then set permissions:
chmod 600 ~/.kaggle/kaggle.json
```

### **4. Test Installation**
```bash
python3 -c "import tensorflow as tf; print(f'TensorFlow {tf.__version__} installed successfully!')"
python3 -c "import kaggle; print('Kaggle API ready!')"
```

## 🎯 **Simple Training Test**

Once setup is complete, test with this simple script:

```python
# Create test_model.py
cat > test_model.py << 'EOF'
import tensorflow as tf
import numpy as np

print("🌾 CropGuard AI - Simple Model Test")
print(f"TensorFlow version: {tf.__version__}")

# Create a simple model
model = tf.keras.Sequential([
    tf.keras.layers.Dense(10, activation='relu', input_shape=(4,)),
    tf.keras.layers.Dense(3, activation='softmax')
])

model.compile(optimizer='adam', loss='sparse_categorical_crossentropy')

# Test with dummy data
X = np.random.random((100, 4))
y = np.random.randint(0, 3, (100,))

print("🔥 Training simple model...")
model.fit(X, y, epochs=5, verbose=1)
print("✅ Model training successful!")
EOF

# Run test
python3 test_model.py
```

## 📥 **Download Sample Dataset**

```python
# Create download_sample.py
cat > download_sample.py << 'EOF'
import kaggle
import os

print("📥 Downloading sample dataset...")

try:
    # Create data directory
    os.makedirs("data/plantvillage", exist_ok=True)
    
    # Download PlantVillage dataset
    kaggle.api.dataset_download_files(
        "abdallahalidev/plantvillage-dataset",
        path="data/plantvillage",
        unzip=True
    )
    print("✅ Dataset downloaded successfully!")
    
    # Check downloaded files
    import os
    files = os.listdir("data/plantvillage")
    print(f"📁 Found {len(files)} items in dataset")
    
except Exception as e:
    print(f"❌ Download failed: {e}")
    print("Please check your Kaggle credentials")
EOF

# Run download
python3 download_sample.py
```

## 🔍 **Troubleshooting Common Issues**

### **Issue: Permission Denied**
```bash
# Fix permissions
chmod +x *.sh
chmod +x *.py
```

### **Issue: Kaggle Authentication**
```bash
# Check Kaggle setup
ls -la ~/.kaggle/
cat ~/.kaggle/kaggle.json

# Should show your username and key
```

### **Issue: GPU Not Detected**
```bash
# Check GPU availability
python3 -c "import tensorflow as tf; print('GPUs:', tf.config.list_physical_devices('GPU'))"

# If no GPU, training will use CPU (slower but works)
```

### **Issue: Out of Memory**
```bash
# Reduce batch size in config
# Edit config/config.yaml:
# training:
#   batch_size: 16  # Reduce from 32
```

## ✅ **Verification Checklist**

- [ ] Python 3.8+ installed
- [ ] Virtual environment created and activated
- [ ] TensorFlow installed (version 2.16+)
- [ ] Kaggle API configured
- [ ] Sample dataset downloaded
- [ ] Simple model test passed

## 🚀 **Ready to Train!**

Once all checks pass:

```bash
# Activate environment
source cropguard_env/bin/activate

# Start simple training
python3 train_simple.py

# Or run full pipeline
python3 src/model_trainer.py
```

## 📞 **Still Having Issues?**

### **Check System Requirements:**
- Ubuntu 18.04+ / macOS 10.14+ / Windows 10+
- Python 3.8+
- 8GB RAM minimum
- 20GB free disk space

### **Alternative Approaches:**
1. **Google Colab**: Upload notebooks to Colab for cloud training
2. **Docker**: Use containerized environment
3. **Conda**: Use Anaconda instead of pip

### **Minimal Working Example:**
```python
# Just test TensorFlow installation
python3 -c "
import tensorflow as tf
print('TensorFlow version:', tf.__version__)
print('GPU available:', len(tf.config.list_physical_devices('GPU')) > 0)

# Create simple model
model = tf.keras.Sequential([tf.keras.layers.Dense(1)])
print('✅ TensorFlow working correctly!')
"
```

---

**The setup is now fixed and should work on your Ubuntu system! 🐧🚀**