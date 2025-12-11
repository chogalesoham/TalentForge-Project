ATS Multi-Agent System
A production-grade AI-powered Applicant Tracking System using 7 specialized agents for comprehensive candidate evaluation.

🏗️ Architecture
The system uses 7 specialized agents:

Resume Agent - Evaluates skills, experience, education, career progression
Cover Letter Agent - Assesses communication, motivation, writing quality
JD Match Agent - Critical skill-fit analysis against job requirements
GitHub Agent - Analyzes coding projects, activity, tech stack overlap
Location Agent - Evaluates location compatibility and logistics
Fairness Agent - Detects bias and ensures fair evaluation
Referee Agent - Final decision maker synthesizing all evaluations
📁 Project Structure
ats-multi-agent-system/
├── agents/
│   ├── __init__.py
│   ├── resume_agent.py
│   ├── cover_letter_agent.py
│   ├── jd_match_agent.py
│   ├── github_agent.py
│   ├── location_agent.py
│   ├── fairness_agent.py
│   └── referee_agent.py
├── app.py
├── config.py
├── requirements.txt
├── .env.example
├── .env
└── README.md
🚀 Setup Instructions
1. Clone/Create Project Directory
bash
mkdir ats-multi-agent-system
cd ats-multi-agent-system
2. Create Virtual Environment
bash
python -m venv venv

# Activate on Windows
venv\Scripts\activate

# Activate on Mac/Linux
source venv/bin/activate
3. Install Dependencies
bash
pip install -r requirements.txt
4. Configure Environment Variables
bash
# Copy example env file
cp .env.example .env

# Edit .env and add your keys
GROQ_API_KEY=your_groq_api_key_here
GITHUB_TOKEN=your_github_token_optional
5. Create Uploads Directory
bash
mkdir uploads
🎯 Running the Application
Start the FastAPI Server
bash
python app.py
Or using uvicorn directly:

bash
uvicorn app:app --reload --host 0.0.0.0 --port 8000
The API will be available at: http://localhost:8000

Interactive API docs: http://localhost:8000/docs

📡 API Endpoints
Individual Agent Endpoints
1. Resume Analysis
bash
POST /analyze/resume
Request Body:

json
{
  "job_description": {
    "title": "React Developer",
    "company": "TechCorp",
    "required_skills": ["React", "JavaScript"],
    "preferred_skills": ["Node.js"],
    "responsibilities": "Build UI components",
    "experience_required": "2+ years"
  },
  "applicant_info": {
    "name": "Alice",
    "email": "alice@example.com",
    "phone": "9999911111",
    "experience_years": "2",
    "education": "B.Tech CS",
    "skills_listed": ["React", "Node.js"]
  },
  "resume": {
    "file_path": "/uploads/alice_resume.pdf"
  }
}
2. Cover Letter Analysis
bash
POST /analyze/cover-letter
Request Body:

json
{
  "job_description": {...},
  "applicant_info": {...},
  "cover_letter": {
    "text": "I have experience building..."
  }
}
3. JD Match Analysis
bash
POST /analyze/jd-match
4. GitHub Analysis
bash
POST /analyze/github
Request Body:

json
{
  "job_description": {...},
  "applicant_info": {...},
  "github_profile": {
    "url": "https://github.com/alice-dev"
  }
}
5. Location Analysis
bash
POST /analyze/location
Full Evaluation Endpoint
Complete Multi-Agent Evaluation
bash
POST /evaluate/full
Request Body:

json
{
  "job_description": {
    "title": "React Developer",
    "company": "TechCorp",
    "required_skills": ["React", "JavaScript", "REST APIs"],
    "preferred_skills": ["Node.js", "Tailwind CSS"],
    "responsibilities": "Build UI screens and reusable components.",
    "experience_required": "1+ years",
    "location": "San Francisco, CA",
    "remote_friendly": true,
    "work_mode": "hybrid"
  },
  "applicants": [
    {
      "applicant_info": {
        "name": "Alice",
        "email": "alice@example.com",
        "phone": "9999911111",
        "experience_years": "2",
        "education": "B.Tech Computer Science",
        "skills_listed": ["React", "Node.js", "MongoDB"],
        "location": "San Francisco, CA"
      },
      "resume": {
        "file_path": "/uploads/alice_resume.pdf"
      },
      "cover_letter": {
        "text": "I have experience building front-end applications..."
      },
      "github_profile": {
        "url": "https://github.com/alice-dev"
      }
    }
  ]
}
Response:

json
{
  "status": "success",
  "job_title": "React Developer",
  "total_applicants": 1,
  "results": [
    {
      "applicant": "Alice",
      "agent_evaluations": [
        {
          "agent": "resume_agent",
          "score": 8.5,
          "strengths": [...],
          "weaknesses": [...],
          "recommendation": "shortlist"
        },
        {
          "agent": "cover_letter_agent",
          "score": 7.0,
          ...
        },
        {
          "agent": "jd_match_agent",
          "skill_match_score": 9.0,
          ...
        },
        {
          "agent": "github_agent",
          "score": 7.5,
          ...
        },
        {
          "agent": "location_agent",
          "location_score": 10.0,
          ...
        },
        {
          "agent": "fairness_agent",
          "bias_detected": false,
          ...
        }
      ],
      "final_decision": {
        "agent": "referee_agent",
        "final_score": 8.2,
        "final_verdict": "shortlisted",
        "hiring_recommendation": "strong_yes",
        "key_strengths": [...],
        "next_steps": [...]
      }
    }
  ]
}
Utility Endpoints
Upload Resume
bash
POST /upload-resume
Upload a PDF file:

bash
curl -X POST "http://localhost:8000/upload-resume" \
  -F "file=@/path/to/resume.pdf"
Health Check
bash
GET /health
🧪 Testing with cURL
Test Individual Agent
bash
curl -X POST "http://localhost:8000/analyze/resume" \
  -H "Content-Type: application/json" \
  -d '{
    "job_description": {
      "title": "React Developer",
      "company": "TechCorp",
      "required_skills": ["React", "JavaScript"],
      "preferred_skills": [],
      "responsibilities": "Build UI",
      "experience_required": "2+ years"
    },
    "applicant_info": {
      "name": "Alice",
      "email": "alice@example.com",
      "phone": "9999911111",
      "experience_years": "2",
      "education": "B.Tech CS",
      "skills_listed": ["React", "Node.js"]
    },
    "resume": {
      "file_path": "/uploads/alice_resume.pdf"
    }
  }'
Test Full Evaluation
bash
curl -X POST "http://localhost:8000/evaluate/full" \
  -H "Content-Type: application/json" \
  -d @test_request.json
🔧 Configuration Changes
Update GROQ API Key
Edit config.py or .env:

python
GROQ_API_KEY=your_new_key_here
Add GitHub Token (Optional)
For higher rate limits on GitHub API:

bash
GITHUB_TOKEN=ghp_your_token_here
Change Model
In each agent file, modify:

python
model="llama-3.3-70b-versatile"  # Change to any Groq model
📝 Important Notes
File Paths
All resume file paths should point to actual PDF files
Create an uploads/ directory for storing resumes
Use absolute or relative paths correctly
PDF Requirements
Only PDF resumes are supported
Ensure PDFs are text-based (not scanned images)
API Rate Limits
GROQ API: Check your plan limits
GitHub API: 60 requests/hour without token, 5000 with token
Error Handling
All agents return structured error responses
Check the concerns or error fields in responses
🐛 Troubleshooting
Issue: "Module not found"
bash
pip install -r requirements.txt
Issue: "GROQ API key invalid"
Check .env file exists
Verify API key is correct
Restart the server after changing .env
Issue: "Cannot read PDF"
bash
pip install pdfminer.six --upgrade
Issue: "GitHub API rate limit"
Add GITHUB_TOKEN to .env
Wait for rate limit reset (check headers)
📊 Response Structure
Each agent returns:

score: 0-10 rating
strengths: List of positive points
weaknesses/concerns: Areas of improvement
reasoning: Detailed explanation
recommendation: Final suggestion
The Referee Agent provides:

final_score: Weighted overall score
final_verdict: shortlisted | maybe | rejected
hiring_recommendation: strong_yes | yes | maybe | no | strong_no
key_strengths: Top strengths
next_steps: Recommended actions
🔐 Security Notes
Never commit .env file
Keep API keys secure
Validate file uploads
Sanitize user inputs
📞 Support
For issues or questions:

Check the API docs at /docs
Review error messages in responses
Ensure all dependencies are installed
Verify file paths are correct
Built with FastAPI, GROQ, and LangGraph

