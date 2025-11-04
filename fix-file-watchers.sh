#!/bin/bash

# Fix ENOSPC: System limit for number of file watchers reached

echo "🔧 Fixing file watcher limit issue..."

# Check current limit
echo "📊 Current file watcher limit:"
cat /proc/sys/fs/inotify/max_user_watches

# Increase the limit temporarily
echo "⬆️  Increasing file watcher limit temporarily..."
sudo sysctl fs.inotify.max_user_watches=524288

# Make it permanent
echo "💾 Making the change permanent..."
echo 'fs.inotify.max_user_watches=524288' | sudo tee -a /etc/sysctl.conf

# Verify the change
echo "✅ New file watcher limit:"
cat /proc/sys/fs/inotify/max_user_watches

echo ""
echo "🎉 File watcher limit increased!"
echo "You can now run 'npm run dev' without issues."