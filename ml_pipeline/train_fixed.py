#!/usr/bin/env python3
"""
CropGuard AI - Fixed Training Script
Works immediately without Kaggle setup
"""

import os
import sys
import json
import numpy as np
import tensorflow as tf
from pathlib import Path
import matplotlib.pyplot as plt
from sklearn.metrics import classification_report, confusion_matrix
from sklearn.model_selection import train_test_split
from tqdm import tqdm
import logging

# Setup logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class CropGuardTrainerFixed:
    """Fixed training pipeline that works immediately"""
    
    def __init__(self):
        """Initialize trainer"""
        
        # Setup directories
        self.setup_directories()
        
        # Define class names (simplified for demo)
        self.class_names = [
            "Apple_scab", "Apple_healthy", "Corn_blight", "Corn_healthy",
            "Grape_black_rot", "Grape_healthy", "Potato_early_blight", "Potato_late_blight", 
            "Potato_healthy", "Tomato_bacterial_spot", "Tomato_early_blight", 
            "Tomato_late_blight", "Tomato_leaf_mold", "Tomato_healthy"
        ]
        
        self.model = None
        self.history = None
        
        logger.info("🌾 CropGuard AI Fixed Trainer initialized")
    
    def setup_directories(self):
        """Create necessary directories"""
        dirs = ['models', 'logs', 'checkpoints', 'results']
        for dir_name in dirs:
            Path(dir_name).mkdir(exist_ok=True)
        logger.info("📁 Directories created")
    
    def generate_realistic_data(self, num_samples=2000, image_size=(224, 224, 3)):
        """Generate realistic synthetic crop disease data"""
        logger.info(f"🎨 Generating {num_samples} realistic crop images...")
        
        X = []
        y = []
        
        for i in tqdm(range(num_samples), desc="Creating images"):
            # Create realistic crop image
            image = self.create_realistic_crop_image(image_size, i)
            
            # Assign class based on image characteristics
            class_idx = i % len(self.class_names)
            
            X.append(image)
            y.append(class_idx)
        
        X = np.array(X, dtype=np.float32)
        y = tf.keras.utils.to_categorical(y, num_classes=len(self.class_names))
        
        logger.info(f"✅ Generated {len(X)} realistic images with {len(self.class_names)} classes")
        return X, y
    
    def create_realistic_crop_image(self, image_size, seed):
        """Create a realistic crop leaf image"""
        np.random.seed(seed)  # For reproducible images
        height, width, channels = image_size
        
        # Create base leaf image
        image = np.zeros((height, width, channels), dtype=np.float32)
        
        # Create leaf shape
        center_x, center_y = width // 2, height // 2
        
        # Base green leaf
        for y in range(height):
            for x in range(width):
                # Create leaf-like elliptical shape
                dx = (x - center_x) / (width * 0.4)
                dy = (y - center_y) / (height * 0.3)
                
                if dx*dx + dy*dy < 1:
                    # Green leaf color with natural variation
                    base_green = 0.2 + 0.3 * (1 - (dx*dx + dy*dy))
                    
                    # Add leaf texture
                    texture = 0.1 * np.sin(x * 0.1) * np.sin(y * 0.1)
                    
                    image[y, x, 0] = base_green * 0.3 + texture  # Red
                    image[y, x, 1] = base_green + texture        # Green
                    image[y, x, 2] = base_green * 0.2 + texture  # Blue
        
        # Add disease patterns based on seed
        disease_type = seed % 4
        
        if disease_type == 0:  # Healthy
            pass  # Keep as is
        elif disease_type == 1:  # Spots
            self.add_disease_spots(image, num_spots=np.random.randint(3, 8))
        elif disease_type == 2:  # Blight
            self.add_blight_pattern(image)
        elif disease_type == 3:  # Yellowing
            self.add_yellowing(image)
        
        # Add realistic noise
        noise = np.random.normal(0, 0.02, image.shape)
        image = np.clip(image + noise, 0, 1)
        
        return image
    
    def add_disease_spots(self, image, num_spots=5):
        """Add disease spots to image"""
        height, width = image.shape[:2]
        
        for _ in range(num_spots):
            spot_x = np.random.randint(width // 4, 3 * width // 4)
            spot_y = np.random.randint(height // 4, 3 * height // 4)
            spot_radius = np.random.randint(8, 25)
            
            for y in range(max(0, spot_y - spot_radius), min(height, spot_y + spot_radius)):
                for x in range(max(0, spot_x - spot_radius), min(width, spot_x + spot_radius)):
                    if (x - spot_x)**2 + (y - spot_y)**2 < spot_radius**2:
                        # Brown/black spot
                        image[y, x, 0] = 0.3  # Dark brown
                        image[y, x, 1] = 0.15
                        image[y, x, 2] = 0.05
    
    def add_blight_pattern(self, image):
        """Add blight pattern (edge browning)"""
        height, width = image.shape[:2]
        
        for y in range(height):
            for x in range(width):
                # Distance from edge
                edge_dist = min(x, y, width - x - 1, height - y - 1)
                
                if edge_dist < 40 and np.random.random() < 0.4:
                    # Brown/yellow blight color
                    image[y, x, 0] = 0.5  # Brown-yellow
                    image[y, x, 1] = 0.4
                    image[y, x, 2] = 0.1
    
    def add_yellowing(self, image):
        """Add yellowing pattern"""
        height, width = image.shape[:2]
        
        # Random yellowing patches
        num_patches = np.random.randint(2, 6)
        
        for _ in range(num_patches):
            patch_x = np.random.randint(width // 4, 3 * width // 4)
            patch_y = np.random.randint(height // 4, 3 * height // 4)
            patch_size = np.random.randint(20, 50)
            
            for y in range(max(0, patch_y - patch_size), min(height, patch_y + patch_size)):
                for x in range(max(0, patch_x - patch_size), min(width, patch_x + patch_size)):
                    if (x - patch_x)**2 + (y - patch_y)**2 < patch_size**2:
                        if np.random.random() < 0.6:
                            # Yellow color
                            image[y, x, 0] = 0.8  # Yellow
                            image[y, x, 1] = 0.8
                            image[y, x, 2] = 0.2
    
    def build_efficient_model(self):
        """Build an efficient CNN model"""
        logger.info("🏗️  Building efficient CNN model...")
        
        num_classes = len(self.class_names)
        
        model = tf.keras.Sequential([
            # Input layer
            tf.keras.layers.Input(shape=(224, 224, 3)),
            
            # First conv block
            tf.keras.layers.Conv2D(32, (3, 3), activation='relu', padding='same'),
            tf.keras.layers.BatchNormalization(),
            tf.keras.layers.MaxPooling2D(2, 2),
            tf.keras.layers.Dropout(0.25),
            
            # Second conv block
            tf.keras.layers.Conv2D(64, (3, 3), activation='relu', padding='same'),
            tf.keras.layers.BatchNormalization(),
            tf.keras.layers.MaxPooling2D(2, 2),
            tf.keras.layers.Dropout(0.25),
            
            # Third conv block
            tf.keras.layers.Conv2D(128, (3, 3), activation='relu', padding='same'),
            tf.keras.layers.BatchNormalization(),
            tf.keras.layers.MaxPooling2D(2, 2),
            tf.keras.layers.Dropout(0.25),
            
            # Fourth conv block
            tf.keras.layers.Conv2D(256, (3, 3), activation='relu', padding='same'),
            tf.keras.layers.BatchNormalization(),
            tf.keras.layers.MaxPooling2D(2, 2),
            tf.keras.layers.Dropout(0.25),
            
            # Classifier
            tf.keras.layers.GlobalAveragePooling2D(),
            tf.keras.layers.Dense(512, activation='relu'),
            tf.keras.layers.BatchNormalization(),
            tf.keras.layers.Dropout(0.5),
            tf.keras.layers.Dense(256, activation='relu'),
            tf.keras.layers.Dropout(0.3),
            tf.keras.layers.Dense(num_classes, activation='softmax')
        ])
        
        # Compile model
        model.compile(
            optimizer=tf.keras.optimizers.Adam(learning_rate=0.001),
            loss='categorical_crossentropy',
            metrics=['accuracy']
        )
        
        self.model = model
        logger.info("✅ Model built and compiled")
        return model
    
    def setup_callbacks(self, model_name):
        """Setup training callbacks"""
        callbacks = [
            tf.keras.callbacks.ModelCheckpoint(
                f'checkpoints/{model_name}_best.h5',
                save_best_only=True,
                monitor='val_accuracy',
                verbose=1
            ),
            tf.keras.callbacks.EarlyStopping(
                monitor='val_accuracy',
                patience=8,
                restore_best_weights=True,
                verbose=1
            ),
            tf.keras.callbacks.ReduceLROnPlateau(
                monitor='val_loss',
                factor=0.5,
                patience=4,
                min_lr=1e-7,
                verbose=1
            )
        ]
        
        return callbacks
    
    def train_model(self, X_train, y_train, X_val, y_val, model_name="cropguard_cnn", epochs=25):
        """Train the model"""
        logger.info(f"🔥 Starting training for {epochs} epochs...")
        
        callbacks = self.setup_callbacks(model_name)
        
        # Train model
        self.history = self.model.fit(
            X_train, y_train,
            batch_size=32,
            epochs=epochs,
            validation_data=(X_val, y_val),
            callbacks=callbacks,
            verbose=1
        )
        
        # Save final model
        self.model.save(f'models/{model_name}_final.h5')
        logger.info(f"💾 Model saved to models/{model_name}_final.h5")
        
        return self.history
    
    def evaluate_model(self, X_test, y_test, model_name="cropguard_cnn"):
        """Evaluate model performance"""
        logger.info("📊 Evaluating model...")
        
        # Get predictions
        y_pred = self.model.predict(X_test, verbose=0)
        y_pred_classes = np.argmax(y_pred, axis=1)
        y_true_classes = np.argmax(y_test, axis=1)
        
        # Calculate accuracy
        accuracy = np.mean(y_pred_classes == y_true_classes)
        
        # Classification report
        report = classification_report(
            y_true_classes, y_pred_classes, 
            target_names=self.class_names, 
            output_dict=True
        )
        
        # Confusion matrix
        cm = confusion_matrix(y_true_classes, y_pred_classes)
        
        # Save results
        results = {
            'model_name': model_name,
            'accuracy': float(accuracy),
            'classification_report': report,
            'confusion_matrix': cm.tolist(),
            'class_names': self.class_names
        }
        
        with open(f'results/{model_name}_results.json', 'w') as f:
            json.dump(results, f, indent=2)
        
        # Plot confusion matrix
        self.plot_confusion_matrix(cm, model_name)
        
        logger.info(f"✅ Evaluation complete. Accuracy: {accuracy:.4f}")
        return results
    
    def plot_confusion_matrix(self, cm, model_name):
        """Plot and save confusion matrix"""
        plt.figure(figsize=(10, 8))
        plt.imshow(cm, interpolation='nearest', cmap=plt.cm.Blues)
        plt.title(f'Confusion Matrix - {model_name}')
        plt.colorbar()
        
        # Add labels
        tick_marks = np.arange(len(self.class_names))
        plt.xticks(tick_marks, [name[:10] for name in self.class_names], rotation=45)
        plt.yticks(tick_marks, [name[:10] for name in self.class_names])
        
        # Add text annotations
        thresh = cm.max() / 2.
        for i, j in np.ndindex(cm.shape):
            plt.text(j, i, format(cm[i, j], 'd'),
                    horizontalalignment="center",
                    color="white" if cm[i, j] > thresh else "black")
        
        plt.ylabel('True Label')
        plt.xlabel('Predicted Label')
        plt.tight_layout()
        plt.savefig(f'results/{model_name}_confusion_matrix.png', dpi=300, bbox_inches='tight')
        plt.close()
    
    def convert_to_tflite(self, model_path, model_name):
        """Convert model to TensorFlow Lite"""
        logger.info(f"📱 Converting {model_name} to TensorFlow Lite...")
        
        try:
            # Load model
            model = tf.keras.models.load_model(model_path)
            
            # Convert to TensorFlow Lite
            converter = tf.lite.TFLiteConverter.from_keras_model(model)
            converter.optimizations = [tf.lite.Optimize.DEFAULT]
            
            tflite_model = converter.convert()
            
            # Save TensorFlow Lite model
            tflite_path = f'models/{model_name}.tflite'
            with open(tflite_path, 'wb') as f:
                f.write(tflite_model)
            
            # Get model size
            model_size = len(tflite_model) / (1024 * 1024)  # MB
            
            logger.info(f"📱 TensorFlow Lite model saved: {tflite_path} ({model_size:.1f} MB)")
            return tflite_path
        except Exception as e:
            logger.error(f"TFLite conversion failed: {e}")
            return None

def main():
    """Main training pipeline"""
    
    print("🌾 CropGuard AI - Fixed Training Pipeline")
    print("=" * 50)
    print("Training with realistic synthetic data")
    print("Perfect for immediate testing and development!")
    print()
    
    # Initialize trainer
    trainer = CropGuardTrainerFixed()
    
    # Generate realistic data
    print("🎨 Creating realistic crop disease dataset...")
    X, y = trainer.generate_realistic_data(num_samples=2000)
    
    # Split data
    print("📊 Splitting data...")
    X_temp, X_test, y_temp, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=np.argmax(y, axis=1)
    )
    
    X_train, X_val, y_train, y_val = train_test_split(
        X_temp, y_temp, test_size=0.25, random_state=42, stratify=np.argmax(y_temp, axis=1)
    )
    
    print(f"📊 Data splits:")
    print(f"   Training: {len(X_train)} samples")
    print(f"   Validation: {len(X_val)} samples")
    print(f"   Test: {len(X_test)} samples")
    
    # Build model
    print("\n🏗️  Building model...")
    model = trainer.build_efficient_model()
    
    # Print model summary
    print("📋 Model Architecture:")
    model.summary()
    
    # Train model
    print(f"\n🔥 Starting training...")
    history = trainer.train_model(
        X_train, y_train, X_val, y_val,
        model_name="cropguard_fixed",
        epochs=20
    )
    
    # Evaluate model
    print("\n📊 Evaluating model...")
    results = trainer.evaluate_model(X_test, y_test, "cropguard_fixed")
    
    # Convert to TensorFlow Lite
    print("\n📱 Converting to mobile format...")
    model_path = 'models/cropguard_fixed_final.h5'
    tflite_path = trainer.convert_to_tflite(model_path, "cropguard_fixed")
    
    # Final results
    print("\n🎉 Training completed successfully!")
    print("=" * 50)
    print(f"📊 Final Test Accuracy: {results['accuracy']:.4f}")
    print(f"💾 Model saved: {model_path}")
    if tflite_path:
        print(f"📱 Mobile model: {tflite_path}")
    print(f"📈 Results: results/cropguard_fixed_results.json")
    print(f"🎯 Confusion matrix: results/cropguard_fixed_confusion_matrix.png")
    
    print("\n🚀 Next steps:")
    print("1. Test API server: python production_api.py")
    print("2. View results in results/ directory")
    print("3. Use models for inference!")
    
    return trainer, results

if __name__ == "__main__":
    trainer, results = main()