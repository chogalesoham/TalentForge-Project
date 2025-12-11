#!/bin/bash

echo "================================================"
echo "TalentForge AI/ML Service - Docker Setup"
echo "================================================"
echo ""

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "[ERROR] Docker is not installed"
    echo "Please install Docker from: https://docs.docker.com/get-docker/"
    exit 1
fi

# Check if Docker daemon is running
if ! docker ps &> /dev/null; then
    echo "[ERROR] Docker daemon is not running"
    echo "Please start Docker and try again"
    exit 1
fi

echo "[1/3] Building Docker image..."
docker build -t talentforge-ai-ml .
if [ $? -ne 0 ]; then
    echo "[ERROR] Failed to build Docker image"
    exit 1
fi

echo ""
echo "[2/3] Stopping any existing container..."
docker stop talentforge-ai-ml 2>/dev/null || true
docker rm talentforge-ai-ml 2>/dev/null || true

echo ""
echo "[3/3] Starting container..."
docker run -d \
  --name talentforge-ai-ml \
  -p 8000:8000 \
  --env-file .env \
  -v "$(pwd)/uploads:/app/uploads" \
  talentforge-ai-ml

if [ $? -ne 0 ]; then
    echo "[ERROR] Failed to start container"
    exit 1
fi

echo ""
echo "================================================"
echo "✓ AI/ML Service is running!"
echo "================================================"
echo ""
echo "Service URL: http://localhost:8000"
echo "API Docs: http://localhost:8000/docs"
echo ""
echo "To view logs: docker logs -f talentforge-ai-ml"
echo "To stop: docker stop talentforge-ai-ml"
echo ""
