import json
from groq import Groq
from typing import Dict
import config


class LocationAgent:
    def __init__(self):
        self.client = Groq(api_key=config.GROQ_API_KEY)

    def analyze(self, applicant_info: Dict, job_description: Dict) -> Dict:
        """Evaluate location compatibility and logistics"""
        
        # For this version, we'll use basic heuristics
        # In production, you'd integrate with Google Maps API for actual distances
        
        applicant_location = applicant_info.get('location', 'Not specified')
        company_location = job_description.get('location', 'Not specified')
        remote_friendly = job_description.get('remote_friendly', False)
        work_mode = job_description.get('work_mode', 'on-site')  # on-site, hybrid, remote

        prompt = f"""
You are a Location & Logistics Evaluation Agent.

Assess the location compatibility for this hiring scenario:

APPLICANT LOCATION: {applicant_location}
COMPANY LOCATION: {company_location}
WORK MODE: {work_mode}
REMOTE FRIENDLY: {remote_friendly}

Consider:
- Distance feasibility for the work mode
- Relocation willingness (if mentioned in application)
- Time zone compatibility
- Commute feasibility for on-site/hybrid roles

Return STRICT JSON ONLY:
{{
  "location_score": <0-10 float>,
  "feasibility": "high | moderate | low",
  "concerns": ["list of location-related concerns"],
  "recommendations": ["suggestions"],
  "reasoning": {{
      "distance_assessment": "explanation",
      "work_mode_fit": "explanation",
      "timezone_compatibility": "explanation"
  }},
  "recommendation": "no_concerns | minor_concerns | major_concerns"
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
                "agent": "location_agent",
                "applicant": applicant_info.get('name'),
                **result
            }

        except Exception as e:
            return {
                "agent": "location_agent",
                "applicant": applicant_info.get('name'),
                "location_score": 5.0,
                "feasibility": "unknown",
                "concerns": [f"Analysis error: {str(e)}"],
                "recommendations": [],
                "reasoning": {"error": str(e)},
                "recommendation": "minor_concerns"
            }