#!/bin/bash

# E-commerce Backend Startup Script

echo "🚀 Starting E-commerce Backend Server..."

# Check if .env file exists
if [ ! -f .env ]; then
    echo "⚠️  .env file not found. Please copy env.example to .env and configure it."
    echo "   cp env.example .env"
    exit 1
fi

# Check if MongoDB is running
echo "🔍 Checking MongoDB connection..."
if ! mongosh --eval "db.runCommand('ping')" > /dev/null 2>&1; then
    echo "❌ MongoDB is not running. Please start MongoDB first."
    echo "   On macOS: brew services start mongodb-community"
    echo "   On Ubuntu: sudo systemctl start mongod"
    echo "   On Windows: net start MongoDB"
    exit 1
fi

echo "✅ MongoDB is running"

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Check if database is seeded (optional)
echo "🌱 Checking if database needs seeding..."
if [ "$1" = "--seed" ]; then
    echo "🌱 Seeding database..."
    npm run seed
fi

# Start the server
echo "🚀 Starting server..."
if [ "$NODE_ENV" = "production" ]; then
    npm start
else
    npm run dev
fi
