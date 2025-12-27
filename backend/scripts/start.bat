@echo off
REM E-commerce Backend Startup Script for Windows

echo 🚀 Starting E-commerce Backend Server...

REM Check if .env file exists
if not exist .env (
    echo ⚠️  .env file not found. Please copy env.example to .env and configure it.
    echo    copy env.example .env
    pause
    exit /b 1
)

REM Check if MongoDB is running
echo 🔍 Checking MongoDB connection...
mongosh --eval "db.runCommand('ping')" >nul 2>&1
if errorlevel 1 (
    echo ❌ MongoDB is not running. Please start MongoDB first.
    echo    On Windows: net start MongoDB
    pause
    exit /b 1
)

echo ✅ MongoDB is running

REM Install dependencies if node_modules doesn't exist
if not exist node_modules (
    echo 📦 Installing dependencies...
    npm install
)

REM Check if database is seeded (optional)
echo 🌱 Checking if database needs seeding...
if "%1"=="--seed" (
    echo 🌱 Seeding database...
    npm run seed
)

REM Start the server
echo 🚀 Starting server...
if "%NODE_ENV%"=="production" (
    npm start
) else (
    npm run dev
)

pause
