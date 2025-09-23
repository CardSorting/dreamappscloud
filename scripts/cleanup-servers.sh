#!/bin/bash
# Cleanup script for DreamFast servers

echo "🧹 Cleaning up DreamFast servers..."

# Kill processes on ports
lsof -ti:3000 | xargs kill -9 2>/dev/null || true
lsof -ti:8000 | xargs kill -9 2>/dev/null || true

# Kill specific processes
pkill -f "next dev" 2>/dev/null || true
pkill -f "manage.py runserver" 2>/dev/null || true

# Remove PID files
rm -f .backend.pid .frontend.pid

echo "✅ Cleanup completed"
