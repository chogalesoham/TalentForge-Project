import json
from groq import Groq
from typing import Dict, List
import config


class RefereeAgent:
    """The MASTER DECISION MAKER - Final arbiter of all evaluations"""
    
    def __init__(self):
        self.client = Groq(api_key=config.GROQ_API_KEY)

    def make_final_decision(self, all_agent_results: List[Dict], applicant_info: Dict, job_description: Dict) -> Dict:
        """Synthesize all agent evaluations into final hiring decision"""
        
        results_summary = json.dumps(all_agent_results, indent=2)

        jd_summary = f"""
Title: {job_description.get('title')}
Company: {job_description.get('company')}
Required Skills: {', '.join(job_description.get('required_skills', []))}
Experience: {job_description.get('experience_required')}
"""

        prompt = f"""
You are the REFEREE AGENT - the final decision maker in this hiring system.

Your role:
1. Read ALL agent evaluations carefully
2. Detect flawed arguments or inconsistencies
3. Balance all factors fairly
4. Apply fairness corrections
5. Make the FINAL hiring decision

APPLICANT: {applicant_info.get('name')}

JOB DESCRIPTION:
{jd_summary}

ALL AGENT EVALUATIONS:
{results_summary}

Synthesize all information and make a final decision.

Return STRICT JSON ONLY:
{{
  "final_score": <0-10 float>,
  "weighted_scores": {{
      "resume": <weight applied>,
      "cover_letter": <weight applied>,
      "jd_match": <weight applied>,
      "github": <weight applied>,
      "location": <weight applied>
  }},
  "final_verdict": "shortlisted | maybe | rejected",
  "confidence_level": "high | medium | low",
  "key_strengths": ["top 3-5 strengths"],
  "key_concerns": ["top concerns if any"],
  "reasoning": {{
      "decision_logic": "step by step explanation",
      "conflicting_evaluations_resolved": "how conflicts were resolved",
      "fairness_applied": "fairness adjustments made"
  }},
  "hiring_recommendation": "strong_yes | yes | maybe | no | strong_no",
  "next_steps": ["recommended actions"]
}}
"""

        try:
            response = self.client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=[
                    {"role": "system", "content": "You are the final arbiter. Return ONLY valid JSON."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.2
            )

            raw = response.choices[0].message.content.strip()
            clean = raw.replace("```json", "").replace("```", "").strip()
            result = json.loads(clean)
            
            return {
                "agent": "referee_agent",
                "applicant": applicant_info.get('name'),
                **result
            }

        except Exception as e:
            return {
                "agent": "referee_agent",
                "applicant": applicant_info.get('name'),
                "final_score": 5.0,  # Default neutral score on error
                "weighted_scores": {},
                "final_verdict": "maybe",  # Don't auto-reject on API errors
                "confidence_level": "low",
                "key_strengths": ["Application requires manual review"],
                "key_concerns": [f"AI analysis temporarily unavailable"],
                "reasoning": {"note": "Rate limit or API error - manual review recommended"},
                "hiring_recommendation": "maybe",  # Changed from 'no'
                "next_steps": ["Review application manually"]
            }