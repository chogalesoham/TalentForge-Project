# TalentForge - AI-Powered ATS System

An intelligent Applicant Tracking System with multi-agent AI evaluation for automated candidate shortlisting.

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- Docker & Docker Compose
- MongoDB Atlas account
- Groq API key

### 1. AI/ML Service (Python + Docker)

```bash
cd ai-ml

# Create .env file
echo "GROQ_API_KEY=your_groq_api_key_here" > .env

# Start Docker container
docker-compose up -d

# Verify running
curl http://localhost:8000/health
```

**AI Agents:**

- Resume Analyzer
- Cover Letter Agent
- GitHub Scout
- JD Matcher
- Location Analyzer
- Fairness Agent
- Referee Agent (Final Decision)

### 2. Backend (Node.js + Express)

```bash
cd backend

# Install dependencies
npm install

# Create .env file
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
AI_ML_SERVICE_URL=http://localhost:8000

# Start server
npm start
```

**Backend runs on:** `http://localhost:5000`

### 3. Frontend (React Native + Expo)

```bash
cd TalentForge

# Install dependencies
npm install

# Update IP in services/api.ts
baseURL: 'http://YOUR_IP:5000/api'

# Start Expo
npx expo start

# Scan QR code with Expo Go app
```

## 📱 Features

### For Recruiters

- Post job openings
- View applicants
- **AI Shortlisting** - Automated candidate evaluation
- Multi-agent workflow visualization
- Smart ranking and filtering

### For Applicants

- Browse jobs
- Apply with resume & cover letter
- Track application status
- Profile management

## 🤖 AI Shortlisting Workflow

1. Click **"Run AI Shortlisting"** on job applicants page
2. Watch 7 AI agents analyze candidates in real-time
3. Get automated scores (0-100%) for each applicant
4. View shortlisted candidates with AI recommendations
5. Filter by AI scores and rankings

## 🗄️ Database Schema

- **Users** - Applicants & Recruiters
- **Jobs** - Job postings
- **Applications** - Job applications with applicant data
- **Shortlists** - AI evaluation results with scores & rankings

## 🔧 Tech Stack

- **Frontend:** React Native, Expo, TypeScript, TailwindCSS
- **Backend:** Node.js, Express, MongoDB, Mongoose
- **AI/ML:** Python, FastAPI, Groq API (LLaMA 3.3), Docker
- **Auth:** JWT tokens

## 📝 API Endpoints

### Shortlisting

- `POST /api/shortlist/run/:jobId` - Run AI evaluation
- `GET /api/shortlist/job/:jobId` - Get shortlisted candidates
- `PATCH /api/shortlist/:id/status` - Update status

### Jobs

- `GET /api/jobs` - List all jobs
- `POST /api/jobs` - Create job (recruiter)
- `GET /api/jobs/:id` - Get job details

### Applications

- `POST /api/applications` - Submit application
- `GET /api/applications/job/:jobId` - Get job applications
- `PATCH /api/applications/:id/status` - Update status

## 🐛 Troubleshooting

**AI Service not responding:**

```bash
docker ps  # Check if container running
docker logs talentforge-ai-ml  # View logs
docker-compose restart  # Restart service
```

**Backend connection error:**

- Verify MongoDB URI is correct
- Check AI_ML_SERVICE_URL=http://localhost:8000
- Ensure port 5000 is not in use

**Frontend can't connect:**

- Update IP in `TalentForge/services/api.ts`
- Use your machine's IP (not localhost)
- Run `ipconfig` to find your IP address

## 🧪 Testing

### Test AI Service

```bash
cd backend
node test-ai-service.js
```

### Create Test Applicants

```bash
cd backend
node create-test-applicants.js
```

### Test Full Flow

```bash
cd backend
node test-full-ai-flow.js
```

## 📦 Project Structure

```
TalentForge-Project/
├── ai-ml/                 # AI/ML Service (Docker)
│   ├── agents/           # 7 AI evaluation agents
│   ├── app.py           # FastAPI server
│   └── Dockerfile
├── backend/              # Node.js Backend
│   ├── controllers/     # Business logic
│   ├── models/         # MongoDB schemas
│   ├── routes/         # API routes
│   └── server.js
└── TalentForge/         # React Native Frontend
    ├── app/            # Expo Router screens
    ├── services/       # API clients
    └── components/     # UI components
```

## 🔑 Environment Variables

**.env (ai-ml):**

```
GROQ_API_KEY=gsk_xxxxx
```

**.env (backend):**

```
PORT=5000
MONGODB_URI=mongodb+srv://...
JWT_SECRET=your_secret
AI_ML_SERVICE_URL=http://localhost:8000
```

**.env (frontend):**

```
# Update in services/api.ts
baseURL: 'http://YOUR_IP:5000/api'
```

## 🎯 Key Features Implemented

✅ JWT authentication  
✅ Job posting & browsing  
✅ Application submission  
✅ AI-powered candidate evaluation  
✅ Multi-agent workflow visualization  
✅ Automated shortlisting & ranking  
✅ Real-time score calculation  
✅ Rate-limit handling with fallback scores

## 📄 License

MIT License

## 👥 Support

For issues or questions, check the troubleshooting section or review backend logs.

---

**Built with ❤️ using AI-powered multi-agent evaluation**
