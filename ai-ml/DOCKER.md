# AI/ML Service Dockerfile

This Dockerfile allows you to run the AI/ML service in a Docker container using Python 3.11 (which has pre-built wheels and doesn't require Rust compilation).

## Prerequisites

1. Install Docker Desktop for Windows from: https://www.docker.com/products/docker-desktop/
2. Start Docker Desktop

## Build and Run

### Option 1: Using Docker Compose (Recommended)

```bash
cd ai-ml
docker-compose up --build
```

The service will be available at: http://localhost:8000

### Option 2: Using Docker Commands

```bash
cd ai-ml

# Build the image
docker build -t talentforge-ai-ml .

# Run the container
docker run -d \
  --name talentforge-ai-ml \
  -p 8000:8000 \
  --env-file .env \
  -v ${PWD}/uploads:/app/uploads \
  talentforge-ai-ml
```

### Option 3: Without Docker (PowerShell)

If you don't want to use Docker, run directly with Python 3.11 or 3.12:

```powershell
# Install Python 3.11 or 3.12 from python.org
# Then run:

cd ai-ml
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app:app --host 0.0.0.0 --port 8000 --reload
```

## Environment Variables

Make sure your `.env` file contains:

```
GROQ_API_KEY=your_api_key_here
GROQ_MODEL=mixtral-8x7b-32768
GITHUB_TOKEN=your_github_token
MAX_RETRIES=2
BATCH_SIZE=50
```

## API Endpoints

Once running, access the API documentation at:

- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Stop the Service

### Docker Compose

```bash
docker-compose down
```

### Docker Commands

```bash
docker stop talentforge-ai-ml
docker rm talentforge-ai-ml
```

## Troubleshooting

If you get "Docker daemon not running" error:

1. Open Docker Desktop application
2. Wait for it to fully start
3. Try the build command again

If you get Python/Rust compilation errors without Docker:

- Use Python 3.11 or 3.12 instead of Python 3.14
- Or use Docker which handles all dependencies automatically
