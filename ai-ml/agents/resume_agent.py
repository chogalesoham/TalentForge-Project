import json
from groq import Groq
from pdfminer.high_level import extract_text
from typing import Dict
import config


class ResumeAgent:
    def __init__(self):
        self.client = Groq(api_key=config.GROQ_API_KEY)

    def extract_resume_text(self, file_path: str) -> str:
        """Extract text from PDF resume"""
        try:
            return extract_text(file_path)
        except Exception as e:
            return f"Error extracting resume: {str(e)}"

    def analyze(self, resume_text: str, job_description: Dict, applicant_info: Dict) -> Dict:
        """Analyze resume against job description"""
        
        jd_text = f"""
Title: {job_description.get('title')}
Company: {job_description.get('company')}
Required Skills: {', '.join(job_description.get('required_skills', []))}
Preferred Skills: {', '.join(job_description.get('preferred_skills', []))}
Responsibilities: {job_description.get('responsibilities')}
Experience Required: {job_description.get('experience_required')}
"""

        prompt = f"""
You are an expert Resume Analysis Agent evaluating candidates for hiring.

Evaluate this resume based on:
- Skill match with job requirements
- Relevant project experience
- Education quality
- Experience level and seniority fit
- Employment history quality
- Career gaps or inconsistencies

APPLICANT INFO:
Name: {applicant_info.get('name')}
Experience: {applicant_info.get('experience_years')} years
Education: {applicant_info.get('education')}
Listed Skills: {', '.join(applicant_info.get('skills_listed', []))}

RESUME TEXT:
{resume_text[:3000]}

JOB DESCRIPTION:
{jd_text}

Return STRICT JSON ONLY:
{{
  "score": <0-10 float>,
  "strengths": ["list of strengths"],
  "weaknesses": ["list of weaknesses"],
  "concerns": ["list of concerns"],
  "reasoning": {{
      "skill_match": "explanation",
      "experience_fit": "explanation",
      "education_assessment": "explanation",
      "career_progression": "explanation"
  }},
  "recommendation": "shortlist | maybe | reject"
}}
"""

        try:
            response = self.client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=[
                    {"role": "system", "content": "Return ONLY valid JSON. No markdown, no explanation."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.2
            )

            raw = response.choices[0].message.content.strip()
            clean = raw.replace("```json", "").replace("```", "").strip()
            result = json.loads(clean)
            
            return {
                "agent": "resume_agent",
                "applicant": applicant_info.get('name'),
                **result
            }

        except Exception as e:
            return {
                "agent": "resume_agent",
                "applicant": applicant_info.get('name'),
                "score": 5.0,  # Neutral score on error
                "strengths": ["Manual review required"],
                "weaknesses": [],
                "concerns": ["AI analysis temporarily unavailable"],
                "reasoning": {"note": "Rate limit or API error"},
                "recommendation": "maybe"  # Changed from 'reject'
            }