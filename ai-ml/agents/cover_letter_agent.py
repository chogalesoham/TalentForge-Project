import json
from groq import Groq
from typing import Dict
import config


class CoverLetterAgent:
    def __init__(self):
        self.client = Groq(api_key=config.GROQ_API_KEY)

    def analyze(self, cover_letter_text: str, job_description: Dict, applicant_info: Dict) -> Dict:
        """Analyze cover letter quality and alignment"""
        
        jd_text = f"""
Title: {job_description.get('title')}
Company: {job_description.get('company')}
Responsibilities: {job_description.get('responsibilities')}
"""

        prompt = f"""
You are an expert Cover Letter Evaluation Agent.

Evaluate this cover letter for:
- Communication clarity and professionalism
- Genuine motivation and enthusiasm
- Alignment with company values and role
- Writing quality
- Effort level (generic template vs personalized)

APPLICANT: {applicant_info.get('name')}

COVER LETTER:
{cover_letter_text}

JOB DESCRIPTION:
{jd_text}

Return STRICT JSON ONLY:
{{
  "score": <0-10 float>,
  "strengths": ["list of strengths"],
  "red_flags": ["list of concerns"],
  "writing_quality": "poor | average | good | excellent",
  "alignment_with_role": "weak | moderate | strong",
  "effort_detected": "template | minimal | moderate | high",
  "reasoning": {{
      "communication": "explanation",
      "motivation": "explanation",
      "customization": "explanation"
  }},
  "recommendation": "progress | maybe | reject"
}}
"""

        try:
            response = self.client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=[
                    {"role": "system", "content": "Return ONLY valid JSON. No markdown."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.2
            )

            raw = response.choices[0].message.content.strip()
            clean = raw.replace("```json", "").replace("```", "").strip()
            result = json.loads(clean)
            
            return {
                "agent": "cover_letter_agent",
                "applicant": applicant_info.get('name'),
                **result
            }

        except Exception as e:
            return {
                "agent": "cover_letter_agent",
                "applicant": applicant_info.get('name'),
                "score": 5.0,  # Neutral score on error
                "strengths": ["Manual review required"],
                "red_flags": [],
                "writing_quality": "unknown",
                "alignment_with_role": "unknown",
                "effort_detected": "unknown",
                "reasoning": {"note": "Rate limit or API error"},
                "recommendation": "maybe"  # Changed from 'reject'
            }