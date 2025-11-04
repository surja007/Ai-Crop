#!/usr/bin/env python3
"""
CropGuard AI - Full Production Training Pipeline
Complete training system with real datasets and advanced features
"""

import os
import sys
import json
import yaml
import numpy as np
import pandas as pd
import tensorflow as tf
from pathlib import Path
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.metrics import classification_report, confusion_matrix
from sklearn.model_selection import train_test_split
import cv2
from PIL import Image
import kaggle
from tqdm import tqdm
import logging

# Setup logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class CropGuardTrainer:
    """Complete training pipeline for CropGuard AI"""
    
    def __init__(self, config_path="config/config.yaml"):
        """Initialize trainer with configuration"""
        
        # Load configuration
        with open(config_path, 'r') as f:
            self.config = yaml.safe_load(f)
        
        # Setup directories
        self.setup_directories()
        
        # Initialize variables
        self.class_names = []
        self.model = None
        self.history = None
        
        logger.info("🌾 CropGuard AI Trainer initialized")
    
    def setup_directories(self):
        """Create necessary directories"""
        dirs = ['data', 'models', 'logs', 'checkpoints', 'results']
        for dir_name in dirs:
            Path(dir_name).mkdir(exist_ok=True)
        logger.info("📁 Directories created")
    
    def download_datasets(self):
        """Download all configured datasets"""
        logger.info("📥 Starting dataset downloads...")
        
        datasets_downloaded = []
        
        # PlantVillage Dataset
        try:
            logger.info("Downloading PlantVillage dataset...")
            kaggle.api.dataset_download_files(
                "abdallahalidev/plantvillage-dataset",
                path="data/plantvillage",
                unzip=True
            )
            datasets_downloaded.append("PlantVillage")
            logger.info("✅ PlantVillage dataset downloaded")
        except Exception as e:
            logger.error(f"❌ PlantVillage download failed: {e}")
        
        # New Plant Diseases Dataset
        try:
            logger.info("Downloading New Plant Diseases dataset...")
            kaggle.api.dataset_download_files(
                "vipoooool/new-plant-diseases-dataset",
                path="data/new_plant_diseases",
                unzip=True
            )
            datasets_downloaded.append("New Plant Diseases")
            logger.info("✅ New Plant Diseases dataset downloaded")
        except Exception as e:
            logger.error(f"❌ New Plant Diseases download failed: {e}")
        
        return datasets_downloaded
    
    def load_dataset(self, dataset_path, max_samples_per_class=None):
        """Load dataset from directory structure"""
        logger.info(f"📂 Loading dataset from {dataset_path}")
        
        image_paths = []
        labels = []
        
        dataset_dir = Path(dataset_path)
        if not dataset_dir.exists():
            logger.warning(f"Dataset directory {dataset_path} not found")
            return [], []
        
        # Scan directory structure
        class_dirs = [d for d in dataset_dir.iterdir() if d.is_dir()]
        
        for class_dir in tqdm(class_dirs, desc="Loading classes"):
            class_name = class_dir.name
            
            # Get image files
            image_files = []
            for ext in ['*.jpg', '*.jpeg', '*.png', '*.JPG', '*.JPEG', '*.PNG']:
                image_files.extend(class_dir.glob(ext))
            
            # Limit samples per class if specified
            if max_samples_per_class and len(image_files) > max_samples_per_class:
                image_files = image_files[:max_samples_per_class]
            
            for image_file in image_files:
                image_paths.append(str(image_file))
                labels.append(class_name)
        
        logger.info(f"📊 Loaded {len(image_paths)} images from {len(set(labels))} classes")
        return image_paths, labels
    
    def preprocess_image(self, image_path, target_size=(224, 224)):
        """Preprocess single image"""
        try:
            # Load image
            image = cv2.imread(image_path)
            if image is None:
                return None
            
            # Convert BGR to RGB
            image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
            
            # Resize
            image = cv2.resize(image, target_size)
            
            # Normalize
            image = image.astype(np.float32) / 255.0
            
            return image
        except Exception as e:
            logger.error(f"Error processing {image_path}: {e}")
            return None
    
    def create_data_generators(self, image_paths, labels, batch_size=32, validation_split=0.2):
        """Create data generators for training"""
        logger.info("🔄 Creating data generators...")
        
        # Create label encoder
        unique_labels = sorted(list(set(labels)))
        self.class_names = unique_labels
        label_to_idx = {label: idx for idx, label in enumerate(unique_labels)}
        
        # Convert labels to indices
        label_indices = [label_to_idx[label] for label in labels]
        
        # Split data
        X_train_paths, X_val_paths, y_train, y_val = train_test_split(
            image_paths, label_indices, 
            test_size=validation_split, 
            stratify=label_indices, 
            random_state=42
        )
        
        logger.info(f"📊 Training samples: {len(X_train_paths)}")
        logger.info(f"📊 Validation samples: {len(X_val_paths)}")
        
        # Create TensorFlow datasets
        def load_and_preprocess_image(path, label):
            image = tf.py_function(
                func=lambda x: self.preprocess_image(x.numpy().decode('utf-8')),
                inp=[path],
                Tout=tf.float32
            )
            image.set_shape([224, 224, 3])
            label = tf.one_hot(label, depth=len(self.class_names))
            return image, label
        
        # Training dataset with augmentation
        train_dataset = tf.data.Dataset.from_tensor_slices((X_train_paths, y_train))
        train_dataset = train_dataset.map(load_and_preprocess_image, num_parallel_calls=tf.data.AUTOTUNE)
        train_dataset = train_dataset.shuffle(1000).batch(batch_size).prefetch(tf.data.AUTOTUNE)
        
        # Validation dataset
        val_dataset = tf.data.Dataset.from_tensor_slices((X_val_paths, y_val))
        val_dataset = val_dataset.map(load_and_preprocess_image, num_parallel_calls=tf.data.AUTOTUNE)
        val_dataset = val_dataset.batch(batch_size).prefetch(tf.data.AUTOTUNE)
        
        return train_dataset, val_dataset
    
    def build_model(self, model_type="efficientnet"):
        """Build model architecture"""
        logger.info(f"🏗️  Building {model_type} model...")
        
        num_classes = len(self.class_names)
        
        if model_type == "efficientnet":
            base_model = tf.keras.applications.EfficientNetB4(
                weights='imagenet',
                include_top=False,
                input_shape=(224, 224, 3)
            )
            base_model.trainable = False
            
            model = tf.keras.Sequential([
                base_model,
                tf.keras.layers.GlobalAveragePooling2D(),
                tf.keras.layers.Dropout(0.3),
                tf.keras.layers.Dense(512, activation='relu'),
                tf.keras.layers.BatchNormalization(),
                tf.keras.layers.Dropout(0.5),
                tf.keras.layers.Dense(num_classes, activation='softmax')
            ])
            
        elif model_type == "resnet":
            base_model = tf.keras.applications.ResNet50(
                weights='imagenet',
                include_top=False,
                input_shape=(224, 224, 3)
            )
            base_model.trainable = False
            
            model = tf.keras.Sequential([
                base_model,
                tf.keras.layers.GlobalAveragePooling2D(),
                tf.keras.layers.Dropout(0.3),
                tf.keras.layers.Dense(256, activation='relu'),
                tf.keras.layers.BatchNormalization(),
                tf.keras.layers.Dropout(0.5),
                tf.keras.layers.Dense(num_classes, activation='softmax')
            ])
            
        else:  # Simple CNN
            model = tf.keras.Sequential([
                tf.keras.layers.Conv2D(32, (3, 3), activation='relu', input_shape=(224, 224, 3)),
                tf.keras.layers.MaxPooling2D(2, 2),
                tf.keras.layers.Conv2D(64, (3, 3), activation='relu'),
                tf.keras.layers.MaxPooling2D(2, 2),
                tf.keras.layers.Conv2D(128, (3, 3), activation='relu'),
                tf.keras.layers.MaxPooling2D(2, 2),
                tf.keras.layers.Flatten(),
                tf.keras.layers.Dropout(0.5),
                tf.keras.layers.Dense(512, activation='relu'),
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
                patience=10,
                restore_best_weights=True,
                verbose=1
            ),
            tf.keras.callbacks.ReduceLROnPlateau(
                monitor='val_loss',
                factor=0.5,
                patience=5,
                min_lr=1e-7,
                verbose=1
            ),
            tf.keras.callbacks.CSVLogger(f'logs/{model_name}_training.csv')
        ]
        
        return callbacks
    
    def train_model(self, train_dataset, val_dataset, model_name="cropguard_model", epochs=50):
        """Train the model"""
        logger.info(f"🔥 Starting training for {epochs} epochs...")
        
        callbacks = self.setup_callbacks(model_name)
        
        # Initial training with frozen base
        self.history = self.model.fit(
            train_dataset,
            epochs=epochs // 2,
            validation_data=val_dataset,
            callbacks=callbacks,
            verbose=1
        )
        
        # Fine-tuning with unfrozen base (if using transfer learning)
        if hasattr(self.model.layers[0], 'trainable'):
            logger.info("🔧 Starting fine-tuning...")
            self.model.layers[0].trainable = True
            
            # Lower learning rate for fine-tuning
            self.model.compile(
                optimizer=tf.keras.optimizers.Adam(learning_rate=0.0001),
                loss='categorical_crossentropy',
                metrics=['accuracy', 'top_5_accuracy']
            )
            
            # Continue training
            history_ft = self.model.fit(
                train_dataset,
                epochs=epochs // 2,
                validation_data=val_dataset,
                callbacks=callbacks,
                verbose=1,
                initial_epoch=len(self.history.history['loss'])
            )
            
            # Combine histories
            for key in self.history.history:
                self.history.history[key].extend(history_ft.history[key])
        
        # Save final model
        self.model.save(f'models/{model_name}_final.h5')
        logger.info(f"💾 Model saved to models/{model_name}_final.h5")
        
        return self.history
    
    def evaluate_model(self, val_dataset, model_name="cropguard_model"):
        """Evaluate model performance"""
        logger.info("📊 Evaluating model...")
        
        # Get predictions
        y_pred = []
        y_true = []
        
        for batch_x, batch_y in val_dataset:
            pred = self.model.predict(batch_x, verbose=0)
            y_pred.extend(np.argmax(pred, axis=1))
            y_true.extend(np.argmax(batch_y.numpy(), axis=1))
        
        # Calculate metrics
        accuracy = np.mean(np.array(y_pred) == np.array(y_true))
        
        # Classification report
        report = classification_report(
            y_true, y_pred, 
            target_names=self.class_names, 
            output_dict=True
        )
        
        # Confusion matrix
        cm = confusion_matrix(y_true, y_pred)
        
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
        plt.figure(figsize=(12, 10))
        sns.heatmap(cm, annot=True, fmt='d', cmap='Blues')
        plt.title(f'Confusion Matrix - {model_name}')
        plt.xlabel('Predicted')
        plt.ylabel('Actual')
        plt.tight_layout()
        plt.savefig(f'results/{model_name}_confusion_matrix.png', dpi=300)
        plt.close()
    
    def plot_training_history(self, model_name):
        """Plot training history"""
        if self.history is None:
            return
        
        fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(15, 5))
        
        # Accuracy
        ax1.plot(self.history.history['accuracy'], label='Training Accuracy')
        ax1.plot(self.history.history['val_accuracy'], label='Validation Accuracy')
        ax1.set_title('Model Accuracy')
        ax1.set_xlabel('Epoch')
        ax1.set_ylabel('Accuracy')
        ax1.legend()
        
        # Loss
        ax2.plot(self.history.history['loss'], label='Training Loss')
        ax2.plot(self.history.history['val_loss'], label='Validation Loss')
        ax2.set_title('Model Loss')
        ax2.set_xlabel('Epoch')
        ax2.set_ylabel('Loss')
        ax2.legend()
        
        plt.tight_layout()
        plt.savefig(f'results/{model_name}_training_history.png', dpi=300)
        plt.close()
    
    def convert_to_tflite(self, model_path, model_name):
        """Convert model to TensorFlow Lite"""
        logger.info(f"📱 Converting {model_name} to TensorFlow Lite...")
        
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
        
        logger.info(f"📱 TensorFlow Lite model saved to {tflite_path}")
        return tflite_path

def main():
    """Main training pipeline"""
    
    # Initialize trainer
    trainer = CropGuardTrainer()
    
    # Download datasets
    print("🌾 CropGuard AI - Full Training Pipeline")
    print("=" * 50)
    
    response = input("Do you want to download datasets? (y/n): ")
    if response.lower() == 'y':
        datasets = trainer.download_datasets()
        print(f"✅ Downloaded datasets: {datasets}")
    
    # Load dataset
    print("\n📂 Loading datasets...")
    
    # Try to load PlantVillage first
    image_paths, labels = trainer.load_dataset("data/plantvillage", max_samples_per_class=1000)
    
    if len(image_paths) == 0:
        print("⚠️  No real dataset found. Using dummy data for testing...")
        # Generate dummy data
        image_paths = [f"dummy_image_{i}.jpg" for i in range(1000)]
        labels = [f"class_{i%10}" for i in range(1000)]
    
    # Create data generators
    train_dataset, val_dataset = trainer.create_data_generators(
        image_paths, labels, batch_size=32
    )
    
    # Build and train models
    models_to_train = ['efficientnet', 'resnet', 'cnn']
    
    for model_type in models_to_train:
        print(f"\n🏗️  Training {model_type} model...")
        
        # Build model
        model = trainer.build_model(model_type)
        
        # Train model
        history = trainer.train_model(
            train_dataset, val_dataset, 
            model_name=f"cropguard_{model_type}",
            epochs=20  # Reduced for testing
        )
        
        # Evaluate model
        results = trainer.evaluate_model(val_dataset, f"cropguard_{model_type}")
        
        # Plot training history
        trainer.plot_training_history(f"cropguard_{model_type}")
        
        # Convert to TensorFlow Lite
        model_path = f'models/cropguard_{model_type}_final.h5'
        trainer.convert_to_tflite(model_path, f"cropguard_{model_type}")
        
        print(f"✅ {model_type} model training completed!")
    
    print("\n🎉 All models trained successfully!")
    print("📊 Check results in the results/ directory")
    print("💾 Models saved in the models/ directory")

if __name__ == "__main__":
    main()