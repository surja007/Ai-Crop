# 🔧 CropGuard AI - Troubleshooting Guide

## 🌐 **Web Application Issues**

### **Issue: ENOSPC - File watcher limit reached**
```bash
# Error: System limit for number of file watchers reached
# This happens when ml_pipeline/data/ contains many files

# Solution 1: Use the fix script
./fix-file-watchers.sh

# Solution 2: Manual fix
sudo sysctl fs.inotify.max_user_watches=524288
echo 'fs.inotify.max_user_watches=524288' | sudo tee -a /etc/sysctl.conf

# Solution 3: Exclude directories (already done in vite.config.ts)
# The Vite config now ignores ml_pipeline directory
```

### **Issue: npm install fails**
```bash
# Clear cache and reinstall
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

### **Issue: Development server won't start**
```bash
# Check if port is in use
lsof -i :5173
# Kill process if needed
kill -9 <PID>
# Restart server
npm run dev
```

### **Issue: Build fails**
```bash
# Check TypeScript errors
npm run build 2>&1 | grep error
# Fix errors and rebuild
```

## 🤖 **ML Pipeline Issues**

### **Issue: TensorFlow version error**
```bash
# Update to compatible version
pip install tensorflow>=2.16.0
```

### **Issue: Kaggle API error**
```bash
# Check credentials
ls -la ~/.kaggle/kaggle.json
chmod 600 ~/.kaggle/kaggle.json
# Test connection
python -c "import kaggle; print('Kaggle ready!')"
```

### **Issue: Out of memory during training**
```bash
# Reduce batch size in config
# Edit ml_pipeline/config/config.yaml:
# training:
#   batch_size: 16  # Reduce from 32
```

### **Issue: CUDA not found**
```bash
# Check GPU availability
python -c "import tensorflow as tf; print('GPUs:', tf.config.list_physical_devices('GPU'))"
# Training will use CPU if no GPU (slower but works)
```

### **Issue: Model loading fails**
```bash
# Check model files exist
ls -la ml_pipeline/models/
# Test model loading
python -c "import tensorflow as tf; model = tf.keras.models.load_model('ml_pipeline/models/cropguard_fixed_final.h5'); print('Model loaded!')"
```

## 🚀 **API Issues**

### **Issue: API server won't start**
```bash
# Check if models exist
ls -la ml_pipeline/models/
# Train models first if missing
cd ml_pipeline && python train_fixed.py
```

### **Issue: Prediction fails**
```bash
# Check API health
curl http://localhost:8000/health
# Check model loading
curl http://localhost:8000/models
```

### **Issue: CORS errors**
```bash
# API allows all origins by default
# Check browser console for specific errors
```

## 📱 **Integration Issues**

### **Issue: Frontend can't connect to API**
```bash
# Ensure API is running
curl http://localhost:8000/health
# Check network connectivity
# Update API URL in frontend if needed
```

### **Issue: Image upload fails**
```bash
# Check file size (max 10MB)
# Ensure file is valid image format
# Check browser console for errors
```

## 🔍 **General Debugging**

### **Check Logs**
```bash
# Web app console (browser dev tools)
# API logs (terminal output)
# Training logs (ml_pipeline/logs/)
```

### **Verify Installation**
```bash
# Node.js version
node --version  # Should be 18+

# Python version
python3 --version  # Should be 3.8+

# Package versions
npm list
pip list
```

### **Clean Installation**
```bash
# Web app
rm -rf node_modules package-lock.json
npm install

# ML pipeline
rm -rf ml_pipeline/cropguard_env
cd ml_pipeline && ./quick_setup.sh
```

## 📞 **Getting Help**

If issues persist:

1. Check the error message carefully
2. Search for similar issues online
3. Verify system requirements
4. Try a clean installation
5. Check GitHub issues for known problems

## 🐛 **Common Error Messages**

### **"Module not found"**
- Install missing dependencies
- Check import paths
- Verify virtual environment activation

### **"Permission denied"**
- Check file permissions
- Use sudo if needed (carefully)
- Verify user has write access

### **"Port already in use"**
- Kill existing process
- Use different port
- Check for background services

### **"Out of memory"**
- Reduce batch size
- Close other applications
- Use smaller dataset for testing