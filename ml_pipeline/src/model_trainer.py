"""
CropGuard AI - Model Training Module
Handles model architecture, training, and optimization
"""

import os
import yaml
import numpy as np
import tensorflow as tf
from tensorflow import keras
from tensorflow.keras import layers, optimizers, callbacks
from tensorflow.keras.applications import (
    EfficientNetB4, ResNet50, MobileNetV3Large
)
import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import DataLoader
import wandb
from pathlib import Path
import logging
from typing import Dict, Tuple, Optional, List
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.metrics import classification_report, confusion_matrix
import json

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class ModelBuilder:
    """Build different model architectures"""
    
    def __init__(self, config: Dict):
        self.config = config
        self.num_classes = config['models']['efficientnet_b4']['num_classes']
        self.input_shape = tuple(config['models']['efficientnet_b4']['input_size'])
    
    def build_efficientnet_b4(self, pretrained: bool = True) -> keras.Model:
        """Build EfficientNet-B4 model"""
        # Base model
        base_model = EfficientNetB4(
            weights='imagenet' if pretrained else None,
            include_top=False,
            input_shape=self.input_shape
        )
        
        # Add custom head
        model = keras.Sequential([
            base_model,
            layers.GlobalAveragePooling2D(),
            layers.Dropout(0.3),
            layers.Dense(512, activation='relu'),
            layers.BatchNormalization(),
            layers.Dropout(0.5),
            layers.Dense(self.num_classes, activation='softmax', name='predictions')
        ])
        
        # Freeze base model initially
        if pretrained:
            base_model.trainable = False
        
        return model
    
    def build_resnet50(self, pretrained: bool = True) -> keras.Model:
        """Build ResNet-50 model"""
        base_model = ResNet50(
            weights='imagenet' if pretrained else None,
            include_top=False,
            input_shape=self.input_shape
        )
        
        model = keras.Sequential([
            base_model,
            layers.GlobalAveragePooling2D(),
            layers.Dropout(0.3),
            layers.Dense(256, activation='relu'),
            layers.BatchNormalization(),
            layers.Dropout(0.5),
            layers.Dense(self.num_classes, activation='softmax')
        ])
        
        if pretrained:
            base_model.trainable = False
        
        return model
    
    def build_mobilenet_v3(self, pretrained: bool = True) -> keras.Model:
        """Build MobileNet-V3 model for mobile deployment"""
        base_model = MobileNetV3Large(
            weights='imagenet' if pretrained else None,
            include_top=False,
            input_shape=self.input_shape
        )
        
        model = keras.Sequential([
            base_model,
            layers.GlobalAveragePooling2D(),
            layers.Dropout(0.2),
            layers.Dense(128, activation='relu'),
            layers.Dropout(0.3),
            layers.Dense(self.num_classes, activation='softmax')
        ])
        
        if pretrained:
            base_model.trainable = False
        
        return model

class CropDiseaseTrainer:
    """Main training class for crop disease models"""
    
    def __init__(self, config_path: str = "config/config.yaml"):
        with open(config_path, 'r') as f:
            self.config = yaml.safe_load(f)
        
        self.model_builder = ModelBuilder(self.config)
        
        # Setup directories
        self.models_dir = Path(self.config['paths']['models_dir'])
        self.logs_dir = Path(self.config['paths']['logs_dir'])
        self.checkpoints_dir = Path(self.config['paths']['checkpoints_dir'])
        
        for dir_path in [self.models_dir, self.logs_dir, self.checkpoints_dir]:
            dir_path.mkdir(parents=True, exist_ok=True)
        
        # Initialize Weights & Biases if enabled
        if self.config['logging']['wandb']['enabled']:
            wandb.init(
                project=self.config['logging']['wandb']['project'],
                entity=self.config['logging']['wandb']['entity'],
                config=self.config
            )
    
    def compile_model(self, model: keras.Model) -> keras.Model:
        """Compile model with optimizer and loss function"""
        
        # Setup optimizer
        optimizer_name = self.config['training']['optimizer'].lower()
        learning_rate = self.config['training']['learning_rate']
        
        if optimizer_name == 'adam':
            optimizer = optimizers.Adam(learning_rate=learning_rate)
        elif optimizer_name == 'sgd':
            optimizer = optimizers.SGD(learning_rate=learning_rate, momentum=0.9)
        elif optimizer_name == 'rmsprop':
            optimizer = optimizers.RMSprop(learning_rate=learning_rate)
        else:
            optimizer = optimizers.Adam(learning_rate=learning_rate)
        
        # Compile model
        model.compile(
            optimizer=optimizer,
            loss=self.config['training']['loss_function'],
            metrics=self.config['training']['metrics']
        )
        
        return model
    
    def setup_callbacks(self, model_name: str) -> List[keras.callbacks.Callback]:
        """Setup training callbacks"""
        callbacks_list = []
        
        # Model checkpoint
        checkpoint_path = self.checkpoints_dir / f"{model_name}_best.h5"
        callbacks_list.append(
            callbacks.ModelCheckpoint(
                filepath=str(checkpoint_path),
                monitor='val_accuracy',
                save_best_only=True,
                save_weights_only=False,
                verbose=1
            )
        )
        
        # Early stopping
        if self.config['training']['early_stopping']:
            callbacks_list.append(
                callbacks.EarlyStopping(
                    monitor=self.config['training']['early_stopping']['monitor'],
                    patience=self.config['training']['early_stopping']['patience'],
                    restore_best_weights=self.config['training']['early_stopping']['restore_best_weights'],
                    verbose=1
                )
            )
        
        # Learning rate scheduler
        if self.config['training']['lr_scheduler']:
            lr_config = self.config['training']['lr_scheduler']
            if lr_config['type'] == 'reduce_on_plateau':
                callbacks_list.append(
                    callbacks.ReduceLROnPlateau(
                        monitor='val_loss',
                        factor=lr_config['factor'],
                        patience=lr_config['patience'],
                        min_lr=lr_config['min_lr'],
                        verbose=1
                    )
                )
        
        # TensorBoard
        if self.config['logging']['tensorboard']['enabled']:
            tensorboard_dir = self.logs_dir / "tensorboard" / model_name
            callbacks_list.append(
                callbacks.TensorBoard(
                    log_dir=str(tensorboard_dir),
                    histogram_freq=1,
                    write_graph=True,
                    write_images=True
                )
            )
        
        # Weights & Biases
        if self.config['logging']['wandb']['enabled']:
            callbacks_list.append(wandb.keras.WandbCallback())
        
        return callbacks_list
    
    def train_model(self, model: keras.Model, train_dataset: tf.data.Dataset, 
                   val_dataset: tf.data.Dataset, model_name: str) -> keras.callbacks.History:
        """Train the model"""
        
        logger.info(f"Starting training for {model_name}")
        
        # Compile model
        model = self.compile_model(model)
        
        # Setup callbacks
        callbacks_list = self.setup_callbacks(model_name)
        
        # Train model
        history = model.fit(
            train_dataset,
            epochs=self.config['training']['epochs'],
            validation_data=val_dataset,
            callbacks=callbacks_list,
            verbose=1
        )
        
        # Save final model
        final_model_path = self.models_dir / f"{model_name}_final.h5"
        model.save(str(final_model_path))
        
        logger.info(f"Training completed for {model_name}")
        logger.info(f"Model saved to {final_model_path}")
        
        return history
    
    def fine_tune_model(self, model: keras.Model, train_dataset: tf.data.Dataset,
                       val_dataset: tf.data.Dataset, model_name: str) -> keras.callbacks.History:
        """Fine-tune the model with unfrozen base layers"""
        
        logger.info(f"Starting fine-tuning for {model_name}")
        
        # Unfreeze base model
        if hasattr(model, 'layers') and len(model.layers) > 0:
            base_model = model.layers[0]
            base_model.trainable = True
        
        # Use lower learning rate for fine-tuning
        fine_tune_lr = self.config['training']['learning_rate'] / 10
        
        model.compile(
            optimizer=optimizers.Adam(learning_rate=fine_tune_lr),
            loss=self.config['training']['loss_function'],
            metrics=self.config['training']['metrics']
        )
        
        # Setup callbacks for fine-tuning
        callbacks_list = self.setup_callbacks(f"{model_name}_finetune")
        
        # Fine-tune for fewer epochs
        fine_tune_epochs = self.config['training']['epochs'] // 2
        
        history = model.fit(
            train_dataset,
            epochs=fine_tune_epochs,
            validation_data=val_dataset,
            callbacks=callbacks_list,
            verbose=1
        )
        
        # Save fine-tuned model
        finetuned_model_path = self.models_dir / f"{model_name}_finetuned.h5"
        model.save(str(finetuned_model_path))
        
        logger.info(f"Fine-tuning completed for {model_name}")
        
        return history
    
    def evaluate_model(self, model: keras.Model, test_dataset: tf.data.Dataset,
                      class_names: List[str], model_name: str) -> Dict:
        """Evaluate model performance"""
        
        logger.info(f"Evaluating {model_name}")
        
        # Get predictions
        y_pred = model.predict(test_dataset)
        y_pred_classes = np.argmax(y_pred, axis=1)
        
        # Get true labels
        y_true = []
        for _, labels in test_dataset:
            y_true.extend(np.argmax(labels.numpy(), axis=1))
        y_true = np.array(y_true)
        
        # Calculate metrics
        test_loss, test_accuracy = model.evaluate(test_dataset, verbose=0)
        
        # Classification report
        class_report = classification_report(
            y_true, y_pred_classes, 
            target_names=class_names, 
            output_dict=True
        )
        
        # Confusion matrix
        cm = confusion_matrix(y_true, y_pred_classes)
        
        # Save results
        results = {
            'model_name': model_name,
            'test_loss': float(test_loss),
            'test_accuracy': float(test_accuracy),
            'classification_report': class_report,
            'confusion_matrix': cm.tolist()
        }
        
        results_path = self.models_dir / f"{model_name}_results.json"
        with open(results_path, 'w') as f:
            json.dump(results, f, indent=2)
        
        # Plot confusion matrix
        self.plot_confusion_matrix(cm, class_names, model_name)
        
        logger.info(f"Evaluation completed for {model_name}")
        logger.info(f"Test Accuracy: {test_accuracy:.4f}")
        
        return results
    
    def plot_confusion_matrix(self, cm: np.ndarray, class_names: List[str], 
                            model_name: str) -> None:
        """Plot and save confusion matrix"""
        
        plt.figure(figsize=(12, 10))
        sns.heatmap(
            cm, 
            annot=True, 
            fmt='d', 
            cmap='Blues',
            xticklabels=class_names,
            yticklabels=class_names
        )
        plt.title(f'Confusion Matrix - {model_name}')
        plt.xlabel('Predicted')
        plt.ylabel('Actual')
        plt.xticks(rotation=45)
        plt.yticks(rotation=0)
        plt.tight_layout()
        
        # Save plot
        plot_path = self.models_dir / f"{model_name}_confusion_matrix.png"
        plt.savefig(plot_path, dpi=300, bbox_inches='tight')
        plt.close()
    
    def convert_to_tflite(self, model_path: str, model_name: str) -> str:
        """Convert model to TensorFlow Lite for mobile deployment"""
        
        logger.info(f"Converting {model_name} to TensorFlow Lite")
        
        # Load model
        model = keras.models.load_model(model_path)
        
        # Convert to TensorFlow Lite
        converter = tf.lite.TFLiteConverter.from_keras_model(model)
        
        # Apply optimizations
        if self.config['optimization']['quantization']['enabled']:
            converter.optimizations = [tf.lite.Optimize.DEFAULT]
            
            if self.config['optimization']['quantization']['method'] == 'int8':
                converter.target_spec.supported_types = [tf.int8]
        
        tflite_model = converter.convert()
        
        # Save TensorFlow Lite model
        tflite_path = self.models_dir / f"{model_name}.tflite"
        with open(tflite_path, 'wb') as f:
            f.write(tflite_model)
        
        logger.info(f"TensorFlow Lite model saved to {tflite_path}")
        
        return str(tflite_path)

def main():
    """Main training pipeline"""
    
    # Initialize trainer
    trainer = CropDiseaseTrainer()
    
    # Load data (assuming data_loader.py has been run)
    from data_loader import CropDiseaseDataset
    
    dataset = CropDiseaseDataset()
    dataset.load_all_datasets()
    
    # Create data splits
    train_data, val_data, test_data = dataset.create_data_splits()
    
    # Create TensorFlow datasets
    batch_size = trainer.config['training']['batch_size']
    
    train_dataset = dataset.create_tf_dataset(
        train_data[0], train_data[1], 
        is_training=True, batch_size=batch_size
    )
    
    val_dataset = dataset.create_tf_dataset(
        val_data[0], val_data[1], 
        is_training=False, batch_size=batch_size
    )
    
    test_dataset = dataset.create_tf_dataset(
        test_data[0], test_data[1], 
        is_training=False, batch_size=batch_size
    )
    
    # Train different models
    models_to_train = ['efficientnet_b4', 'resnet50', 'mobilenet_v3']
    
    for model_name in models_to_train:
        logger.info(f"Training {model_name}")
        
        # Build model
        if model_name == 'efficientnet_b4':
            model = trainer.model_builder.build_efficientnet_b4()
        elif model_name == 'resnet50':
            model = trainer.model_builder.build_resnet50()
        elif model_name == 'mobilenet_v3':
            model = trainer.model_builder.build_mobilenet_v3()
        
        # Train model
        history = trainer.train_model(model, train_dataset, val_dataset, model_name)
        
        # Fine-tune model
        history_ft = trainer.fine_tune_model(model, train_dataset, val_dataset, model_name)
        
        # Evaluate model
        results = trainer.evaluate_model(
            model, test_dataset, dataset.class_names, model_name
        )
        
        # Convert to TensorFlow Lite
        model_path = trainer.models_dir / f"{model_name}_finetuned.h5"
        trainer.convert_to_tflite(str(model_path), model_name)
        
        logger.info(f"Completed training pipeline for {model_name}")
    
    logger.info("All models trained successfully!")

if __name__ == "__main__":
    main()