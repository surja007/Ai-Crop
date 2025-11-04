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
