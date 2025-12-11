import json
from groq import Groq
from typing import Dict
import config


class JDMatchAgent:
    def __init__(self):
        self.client = Groq(api_key=config.GROQ_API_KEY)

    def analyze(self, resume_text: str, job_description: Dict, applicant_info: Dict) -> Dict:
        """Critical skill-fit analysis between applicant and JD"""
        
        required_skills = ', '.join(job_description.get('required_skills', []))
        preferred_skills = ', '.join(job_description.get('preferred_skills', []))
        applicant_skills = ', '.join(applicant_info.get('skills_listed', []))

        prompt = f"""
You are a Job Description Match Agent performing CRITICAL skill-fit analysis.

Compare the applicant's skills and experience directly against job requirements.

JOB REQUIREMENTS:
- Title: {job_description.get('title')}
- Required Skills: {required_skills}
- Preferred Skills: {preferred_skills}
- Responsibilities: {job_description.get('responsibilities')}
- Experience Required: {job_description.get('experience_required')}

APPLICANT PROFILE:
- Name: {applicant_info.get('name')}
- Experience: {applicant_info.get('experience_years')} years
- Skills Listed: {applicant_skills}

RESUME EXCERPT:
{resume_text[:2500]}

Return STRICT JSON ONLY:
{{
  "skill_match_score": <0-10 float>,
  "experience_match_score": <0-10 float>,
  "overall_fit_score": <0-10 float>,
  "matched_required_skills": ["list"],
  "missing_required_skills": ["list"],
  "matched_preferred_skills": ["list"],
  "missing_preferred_skills": ["list"],
  "upskilling_areas": ["suggestions"],
  "fit_assessment": "low | medium | high",
  "reasoning": {{
      "skill_analysis": "explanation",
      "experience_analysis": "explanation",
      "tech_stack_compatibility": "explanation"
  }},
  "recommendation": "strong_fit | moderate_fit | weak_fit"
}}
"""

        try:
            response = self.client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=[
                    {"role": "system", "content": "Return ONLY valid JSON."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.2
            )

            raw = response.choices[0].message.content.strip()
            clean = raw.replace("```json", "").replace("```", "").strip()
            result = json.loads(clean)
            
            return {
                "agent": "jd_match_agent",
                "applicant": applicant_info.get('name'),
                **result
            }

        except Exception as e:
            return {
                "agent": "jd_match_agent",
                "applicant": applicant_info.get('name'),
                "skill_match_score": 0.0,
                "experience_match_score": 0.0,
                "overall_fit_score": 0.0,
                "matched_required_skills": [],
                "missing_required_skills": [],
                "matched_preferred_skills": [],
                "missing_preferred_skills": [],
                "upskilling_areas": [],
                "fit_assessment": "low",
                "reasoning": {"error": str(e)},
                "recommendation": "weak_fit"
            }