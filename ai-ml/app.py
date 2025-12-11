from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict
import os
import shutil

from agents.resume_agent import ResumeAgent
from agents.cover_letter_agent import CoverLetterAgent
from agents.jd_match_agent import JDMatchAgent
from agents.github_agent import GitHubAgent
from agents.location_agent import LocationAgent
from agents.fairness_agent import FairnessAgent
from agents.referee_agent import RefereeAgent

app = FastAPI(title="ATS Multi-Agent System", version="1.0.0")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize agents
resume_agent = ResumeAgent()
cover_letter_agent = CoverLetterAgent()
jd_match_agent = JDMatchAgent()
github_agent = GitHubAgent()
location_agent = LocationAgent()
fairness_agent = FairnessAgent()
referee_agent = RefereeAgent()

# Pydantic Models
class JobDescription(BaseModel):
    title: str
    company: str
    required_skills: List[str]
    preferred_skills: List[str] = []
    responsibilities: str
    experience_required: str
    location: Optional[str] = "Not specified"
    remote_friendly: Optional[bool] = False
    work_mode: Optional[str] = "on-site"

class ApplicantInfo(BaseModel):
    name: str
    email: str
    phone: str
    experience_years: str
    education: str
    skills_listed: List[str]
    location: Optional[str] = "Not specified"

class Resume(BaseModel):
    file_path: str

class CoverLetter(BaseModel):
    text: str

class GitHubProfile(BaseModel):
    url: str

class Applicant(BaseModel):
    applicant_info: ApplicantInfo
    resume: Resume
    cover_letter: CoverLetter
    github_profile: GitHubProfile

class ApplicationRequest(BaseModel):
    job_description: JobDescription
    applicants: List[Applicant]


# ====================
# INDIVIDUAL ENDPOINTS
# ====================

@app.post("/analyze/resume")
async def analyze_resume_endpoint(
    job_description: JobDescription,
    applicant_info: ApplicantInfo,
    resume: Resume
):
    """Analyze resume only"""
    try:
        resume_text = resume_agent.extract_resume_text(resume.file_path)
        result = resume_agent.analyze(resume_text, job_description.dict(), applicant_info.dict())
        return {"status": "success", "data": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/analyze/cover-letter")
async def analyze_cover_letter_endpoint(
    job_description: JobDescription,
    applicant_info: ApplicantInfo,
    cover_letter: CoverLetter
):
    """Analyze cover letter only"""
    try:
        result = cover_letter_agent.analyze(cover_letter.text, job_description.dict(), applicant_info.dict())
        return {"status": "success", "data": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/analyze/jd-match")
async def analyze_jd_match_endpoint(
    job_description: JobDescription,
    applicant_info: ApplicantInfo,
    resume: Resume
):
    """Analyze JD skill match only"""
    try:
        resume_text = resume_agent.extract_resume_text(resume.file_path)
        result = jd_match_agent.analyze(resume_text, job_description.dict(), applicant_info.dict())
        return {"status": "success", "data": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/analyze/github")
async def analyze_github_endpoint(
    job_description: JobDescription,
    applicant_info: ApplicantInfo,
    github_profile: GitHubProfile
):
    """Analyze GitHub profile only"""
    try:
        result = github_agent.analyze(github_profile.url, job_description.dict(), applicant_info.dict())
        return {"status": "success", "data": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/analyze/location")
async def analyze_location_endpoint(
    job_description: JobDescription,
    applicant_info: ApplicantInfo
):
    """Analyze location compatibility only"""
    try:
        result = location_agent.analyze(applicant_info.dict(), job_description.dict())
        return {"status": "success", "data": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ====================
# FULL EVALUATION ENDPOINT
# ====================

@app.post("/evaluate/full")
async def full_evaluation_endpoint(request: ApplicationRequest):
    """Complete multi-agent evaluation for all applicants"""
    try:
        jd = request.job_description.dict()
        all_results = []

        for applicant in request.applicants:
            applicant_info = applicant.applicant_info.dict()
            
            # Run all agents
            agent_results = []

            # 1. Resume Analysis
            resume_text = resume_agent.extract_resume_text(applicant.resume.file_path)
            resume_result = resume_agent.analyze(resume_text, jd, applicant_info)
            agent_results.append(resume_result)

            # 2. Cover Letter Analysis
            cl_result = cover_letter_agent.analyze(applicant.cover_letter.text, jd, applicant_info)
            agent_results.append(cl_result)

            # 3. JD Match Analysis
            jd_match_result = jd_match_agent.analyze(resume_text, jd, applicant_info)
            agent_results.append(jd_match_result)

            # 4. GitHub Analysis
            github_result = github_agent.analyze(applicant.github_profile.url, jd, applicant_info)
            agent_results.append(github_result)

            # 5. Location Analysis
            location_result = location_agent.analyze(applicant_info, jd)
            agent_results.append(location_result)

            # 6. Fairness Check
            fairness_result = fairness_agent.analyze(agent_results, applicant_info)
            agent_results.append(fairness_result)

            # 7. Final Referee Decision
            final_decision = referee_agent.make_final_decision(agent_results, applicant_info, jd)

            all_results.append({
                "applicant": applicant_info['name'],
                "agent_evaluations": agent_results,
                "final_decision": final_decision
            })

        return {
            "status": "success",
            "job_title": jd['title'],
            "total_applicants": len(request.applicants),
            "results": all_results
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ====================
# UTILITY ENDPOINTS
# ====================

@app.post("/upload-resume")
async def upload_resume(file: UploadFile = File(...)):
    """Upload resume PDF"""
    try:
        upload_dir = "./uploads"
        os.makedirs(upload_dir, exist_ok=True)
        
        file_path = os.path.join(upload_dir, file.filename)
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        return {
            "status": "success",
            "filename": file.filename,
            "file_path": file_path
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/")
async def root():
    return {
        "message": "ATS Multi-Agent System API",
        "version": "1.0.0",
        "endpoints": {
            "individual_analysis": [
                "/analyze/resume",
                "/analyze/cover-letter",
                "/analyze/jd-match",
                "/analyze/github",
                "/analyze/location"
            ],
            "full_evaluation": "/evaluate/full",
            "utilities": ["/upload-resume"]
        }
    }


@app.get("/health")
async def health_check():
    return {"status": "healthy", "agents": "initialized"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)