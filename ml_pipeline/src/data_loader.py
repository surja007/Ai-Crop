"""
CropGuard AI - Data Loading and Preprocessing Module
Handles dataset downloading, preprocessing, and augmentation
"""

import os
import zipfile
import requests
import kaggle
import pandas as pd
import numpy as np
from pathlib import Path
from typing import Tuple, List, Dict, Optional
import yaml
import cv2
from PIL import Image
import tensorflow as tf
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
import albumentations as A
from tqdm import tqdm
import logging

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class DatasetDownloader:
    """Download and manage crop disease datasets"""
    
    def __init__(self, config_path: str = "config/config.yaml"):
        with open(config_path, 'r') as f:
            self.config = yaml.safe_load(f)
        
        self.data_dir = Path(self.config['paths']['data_dir'])
        self.data_dir.mkdir(exist_ok=True)
    
    def download_kaggle_dataset(self, dataset_name: str, output_path: str) -> bool:
        """Download dataset from Kaggle"""
        try:
            logger.info(f"Downloading {dataset_name} from Kaggle...")
            kaggle.api.dataset_download_files(
                dataset_name, 
                path=output_path, 
                unzip=True
            )
            logger.info(f"Successfully downloaded {dataset_name}")
            return True
        except Exception as e:
            logger.error(f"Error downloading {dataset_name}: {e}")
            return False
    
    def download_github_dataset(self, repo_url: str, output_path: str) -> bool:
        """Download dataset from GitHub"""
        try:
            logger.info(f"Downloading from GitHub: {repo_url}")
            # Implementation for GitHub dataset download
            # This would typically involve git clone or direct file download
            return True
        except Exception as e:
            logger.error(f"Error downloading from GitHub: {e}")
            return False
    
    def download_all_datasets(self) -> Dict[str, bool]:
        """Download all configured datasets"""
        results = {}
        
        for dataset_key, dataset_config in self.config['datasets'].items():
            output_path = self.data_dir / dataset_config['local_path']
            output_path.mkdir(parents=True, exist_ok=True)
            
            if 'kaggle_dataset' in dataset_config:
                results[dataset_key] = self.download_kaggle_dataset(
                    dataset_config['kaggle_dataset'],
                    str(output_path)
                )
            elif 'github_url' in dataset_config:
                results[dataset_key] = self.download_github_dataset(
                    dataset_config['github_url'],
                    str(output_path)
                )
        
        return results

class ImagePreprocessor:
    """Handle image preprocessing and augmentation"""
    
    def __init__(self, config: Dict):
        self.config = config
        self.image_size = tuple(config['datasets']['plantvillage']['image_size'])
        
        # Setup augmentation pipeline
        self.train_transform = self._create_train_transforms()
        self.val_transform = self._create_val_transforms()
    
    def _create_train_transforms(self) -> A.Compose:
        """Create training data augmentation pipeline"""
        transforms = []
        
        for aug_config in self.config['advanced_augmentation']:
            aug_name = aug_config['name']
            aug_params = {k: v for k, v in aug_config.items() if k != 'name'}
            
            if aug_name == "RandomRotate90":
                transforms.append(A.RandomRotate90(**aug_params))
            elif aug_name == "HorizontalFlip":
                transforms.append(A.HorizontalFlip(**aug_params))
            elif aug_name == "RandomBrightnessContrast":
                transforms.append(A.RandomBrightnessContrast(**aug_params))
            elif aug_name == "GaussNoise":
                transforms.append(A.GaussNoise(**aug_params))
            elif aug_name == "ColorJitter":
                transforms.append(A.ColorJitter(**aug_params))
        
        transforms.extend([
            A.Resize(self.image_size[0], self.image_size[1]),
            A.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
        ])
        
        return A.Compose(transforms)
    
    def _create_val_transforms(self) -> A.Compose:
        """Create validation data transforms (no augmentation)"""
        return A.Compose([
            A.Resize(self.image_size[0], self.image_size[1]),
            A.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
        ])
    
    def preprocess_image(self, image_path: str, is_training: bool = True) -> np.ndarray:
        """Preprocess a single image"""
        try:
            # Load image
            image = cv2.imread(image_path)
            image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
            
            # Apply transforms
            if is_training:
                transformed = self.train_transform(image=image)
            else:
                transformed = self.val_transform(image=image)
            
            return transformed['image']
        
        except Exception as e:
            logger.error(f"Error preprocessing image {image_path}: {e}")
            return None

class CropDiseaseDataset:
    """Main dataset class for crop disease detection"""
    
    def __init__(self, config_path: str = "config/config.yaml"):
        with open(config_path, 'r') as f:
            self.config = yaml.safe_load(f)
        
        self.preprocessor = ImagePreprocessor(self.config)
        self.label_encoder = LabelEncoder()
        
        # Dataset paths
        self.data_dir = Path(self.config['paths']['data_dir'])
        
        # Initialize data containers
        self.image_paths = []
        self.labels = []
        self.class_names = []
    
    def load_plantvillage_dataset(self) -> Tuple[List[str], List[str]]:
        """Load PlantVillage dataset"""
        dataset_path = self.data_dir / self.config['datasets']['plantvillage']['local_path']
        
        image_paths = []
        labels = []
        
        # Scan directory structure
        for class_dir in dataset_path.iterdir():
            if class_dir.is_dir():
                class_name = class_dir.name
                
                for image_file in class_dir.glob("*.jpg"):
                    image_paths.append(str(image_file))
                    labels.append(class_name)
        
        logger.info(f"Loaded {len(image_paths)} images from PlantVillage dataset")
        return image_paths, labels
    
    def load_all_datasets(self) -> None:
        """Load and combine all datasets"""
        all_image_paths = []
        all_labels = []
        
        # Load PlantVillage
        if (self.data_dir / self.config['datasets']['plantvillage']['local_path']).exists():
            pv_paths, pv_labels = self.load_plantvillage_dataset()
            all_image_paths.extend(pv_paths)
            all_labels.extend(pv_labels)
        
        # Load other datasets similarly...
        # (Implementation for other datasets would follow similar pattern)
        
        self.image_paths = all_image_paths
        self.labels = all_labels
        
        # Encode labels
        self.encoded_labels = self.label_encoder.fit_transform(self.labels)
        self.class_names = self.label_encoder.classes_
        
        logger.info(f"Total dataset size: {len(self.image_paths)} images")
        logger.info(f"Number of classes: {len(self.class_names)}")
    
    def create_data_splits(self) -> Tuple[Tuple, Tuple, Tuple]:
        """Create train/validation/test splits"""
        # First split: train + val vs test
        X_temp, X_test, y_temp, y_test = train_test_split(
            self.image_paths, 
            self.encoded_labels,
            test_size=self.config['training']['test_split'],
            stratify=self.encoded_labels,
            random_state=42
        )
        
        # Second split: train vs val
        val_size = self.config['training']['val_split'] / (1 - self.config['training']['test_split'])
        X_train, X_val, y_train, y_val = train_test_split(
            X_temp,
            y_temp,
            test_size=val_size,
            stratify=y_temp,
            random_state=42
        )
        
        logger.info(f"Train set: {len(X_train)} images")
        logger.info(f"Validation set: {len(X_val)} images")
        logger.info(f"Test set: {len(X_test)} images")
        
        return (X_train, y_train), (X_val, y_val), (X_test, y_test)
    
    def create_tf_dataset(self, image_paths: List[str], labels: List[int], 
                         is_training: bool = True, batch_size: int = 32) -> tf.data.Dataset:
        """Create TensorFlow dataset"""
        
        def preprocess_fn(image_path, label):
            # Load and preprocess image
            image = tf.py_function(
                func=lambda path: self.preprocessor.preprocess_image(
                    path.numpy().decode('utf-8'), is_training
                ),
                inp=[image_path],
                Tout=tf.float32
            )
            image.set_shape([self.preprocessor.image_size[0], 
                           self.preprocessor.image_size[1], 3])
            
            # One-hot encode label
            label = tf.one_hot(label, depth=len(self.class_names))
            
            return image, label
        
        # Create dataset
        dataset = tf.data.Dataset.from_tensor_slices((image_paths, labels))
        dataset = dataset.map(preprocess_fn, num_parallel_calls=tf.data.AUTOTUNE)
        
        if is_training:
            dataset = dataset.shuffle(buffer_size=1000)
        
        dataset = dataset.batch(batch_size)
        dataset = dataset.prefetch(tf.data.AUTOTUNE)
        
        return dataset

def main():
    """Main function to test data loading"""
    # Download datasets
    downloader = DatasetDownloader()
    download_results = downloader.download_all_datasets()
    
    print("Download Results:")
    for dataset, success in download_results.items():
        status = "✓" if success else "✗"
        print(f"{status} {dataset}")
    
    # Load and preprocess data
    dataset = CropDiseaseDataset()
    dataset.load_all_datasets()
    
    # Create data splits
    train_data, val_data, test_data = dataset.create_data_splits()
    
    # Create TensorFlow datasets
    train_dataset = dataset.create_tf_dataset(
        train_data[0], train_data[1], 
        is_training=True, 
        batch_size=32
    )
    
    val_dataset = dataset.create_tf_dataset(
        val_data[0], val_data[1], 
        is_training=False, 
        batch_size=32
    )
    
    print(f"Training dataset: {train_dataset}")
    print(f"Validation dataset: {val_dataset}")

if __name__ == "__main__":
    main()