#!/usr/bin/env python3
"""
Test the current model to see what's wrong
"""

import numpy as np
import tensorflow as tf
from pathlib import Path
import json

def test_current_model():
    """Test the current model performance"""
    
    print("🔍 Testing Current Model Performance")
    print("=" * 40)
    
    # Check what models exist
    models_dir = Path("models")
    if not models_dir.exists():
        print("❌ No models directory found!")
        return
    
    model_files = list(models_dir.glob("*.h5"))
    print(f"📁 Found {len(model_files)} model files:")
    for model_file in model_files:
        size_mb = model_file.stat().st_size / (1024 * 1024)
        print(f"   - {model_file.name} ({size_mb:.1f} MB)")
    
    # Check results
    results_dir = Path("results")
    if results_dir.exists():
        result_files = list(results_dir.glob("*_results.json"))
        print(f"\n📊 Found {len(result_files)} result files:")
        
        for result_file in result_files:
            try:
                with open(result_file, 'r') as f:
                    results = json.load(f)
                    accuracy = results.get('accuracy', 0)
                    model_name = results.get('model_name', 'unknown')
                    
                    print(f"   - {model_name}: {accuracy:.1%} accuracy")
                    
                    if accuracy < 0.5:
                        print(f"     ❌ Poor performance - model not learning properly")
                    elif accuracy < 0.8:
                        print(f"     ⚠️  Moderate performance - could be better")
                    else:
                        print(f"     ✅ Good performance!")
                        
            except Exception as e:
                print(f"   - {result_file.name}: Error reading results - {e}")
    
    # Test model loading
    print(f"\n🧪 Testing Model Loading:")
    
    for model_file in model_files:
        try:
            print(f"   Loading {model_file.name}...")
            model = tf.keras.models.load_model(str(model_file))
            
            # Get model info
            input_shape = model.input_shape
            output_shape = model.output_shape
            num_params = model.count_params()
            
            print(f"     ✅ Loaded successfully")
            print(f"     📐 Input shape: {input_shape}")
            print(f"     📐 Output shape: {output_shape}")
            print(f"     🔢 Parameters: {num_params:,}")
            
            # Test prediction with dummy data
            dummy_input = np.random.random((1, 224, 224, 3))
            prediction = model.predict(dummy_input, verbose=0)
            
            print(f"     🎯 Prediction shape: {prediction.shape}")
            print(f"     📊 Prediction sum: {np.sum(prediction):.3f}")
            
            # Check if model is working
            if np.sum(prediction) < 0.1 or np.sum(prediction) > 1.1:
                print(f"     ❌ Model output looks wrong!")
            else:
                print(f"     ✅ Model output looks normal")
                
        except Exception as e:
            print(f"     ❌ Failed to load: {e}")
    
    print(f"\n💡 Recommendations:")
    
    # Check if we have a good model
    has_good_model = False
    if results_dir.exists():
        for result_file in results_dir.glob("*_results.json"):
            try:
                with open(result_file, 'r') as f:
                    results = json.load(f)
                    if results.get('accuracy', 0) > 0.8:
                        has_good_model = True
                        break
            except:
                pass
    
    if not has_good_model:
        print("❌ No good models found (>80% accuracy)")
        print("🔧 Run: python train_improved.py")
        print("   This will create a model that actually works!")
    else:
        print("✅ Good model found!")
        print("🚀 Run: python production_api.py")
        print("   Your model is ready for use!")

if __name__ == "__main__":
    test_current_model()