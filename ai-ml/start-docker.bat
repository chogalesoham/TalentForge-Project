@echo off
echo ================================================
echo TalentForge AI/ML Service - Docker Setup
echo ================================================
echo.

REM Check if Docker is running
docker --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Docker is not installed or not in PATH
    echo Please install Docker Desktop from: https://www.docker.com/products/docker-desktop/
    pause
    exit /b 1
)

docker ps >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Docker Desktop is not running
    echo Please start Docker Desktop and try again
    pause
    exit /b 1
)

echo [1/3] Building Docker image...
docker build -t talentforge-ai-ml .
if errorlevel 1 (
    echo [ERROR] Failed to build Docker image
    pause
    exit /b 1
)

echo.
echo [2/3] Stopping any existing container...
docker stop talentforge-ai-ml 2>nul
docker rm talentforge-ai-ml 2>nul

echo.
echo [3/3] Starting container...
docker run -d ^
  --name talentforge-ai-ml ^
  -p 8000:8000 ^
  --env-file .env ^
  -v "%cd%/uploads:/app/uploads" ^
  talentforge-ai-ml

if errorlevel 1 (
    echo [ERROR] Failed to start container
    pause
    exit /b 1
)

echo.
echo ================================================
echo ✓ AI/ML Service is running!
echo ================================================
echo.
echo Service URL: http://localhost:8000
echo API Docs: http://localhost:8000/docs
echo.
echo To view logs: docker logs -f talentforge-ai-ml
echo To stop: docker stop talentforge-ai-ml
echo.
pause
