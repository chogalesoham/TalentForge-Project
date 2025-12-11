import json
from groq import Groq
from typing import Dict, List
import config


class FairnessAgent:
    def __init__(self):
        self.client = Groq(api_key=config.GROQ_API_KEY)

    def analyze(self, all_agent_results: List[Dict], applicant_info: Dict) -> Dict:
        """Check for bias and ensure fair evaluation"""
        
        # Serialize agent results for analysis
        results_summary = json.dumps(all_agent_results, indent=2)

        prompt = f"""
You are a Fairness & Bias Detection Agent - the GUARDIAN of fair hiring.

Review all agent evaluations for this applicant and detect any unfair biases:

APPLICANT: {applicant_info.get('name')}
Education: {applicant_info.get('education')}
Location: {applicant_info.get('location', 'Not specified')}

ALL AGENT EVALUATIONS:
{results_summary}

Check for:
1. College/university prestige bias
2. Location discrimination
3. Overvaluing GitHub stars vs actual skills
4. Resume writing quality bias (style over substance)
5. Unconscious cultural or regional biases
6. Inconsistencies between agent evaluations

Return STRICT JSON ONLY:
{{
  "bias_detected": true/false,
  "bias_types": ["list of detected biases"],
  "affected_scores": ["which agent scores may be biased"],
  "suggested_adjustments": {{
      "resume_agent": <adjustment +/- or null>,
      "cover_letter_agent": <adjustment +/- or null>,
      "jd_match_agent": <adjustment +/- or null>,
      "github_agent": <adjustment +/- or null>,
      "location_agent": <adjustment +/- or null>
  }},
  "fairness_score": <0-10 float>,
  "concerns": ["list of fairness concerns"],
  "reasoning": {{
      "bias_analysis": "explanation",
      "adjustment_rationale": "explanation"
  }},
  "recommendation": "fair_evaluation | minor_bias_detected | significant_bias_detected"
}}
"""

        try:
            response = self.client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=[
                    {"role": "system", "content": "Return ONLY valid JSON. Be vigilant about bias."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.3
            )

            raw = response.choices[0].message.content.strip()
            clean = raw.replace("```json", "").replace("```", "").strip()
            result = json.loads(clean)
            
            return {
                "agent": "fairness_agent",
                "applicant": applicant_info.get('name'),
                **result
            }

        except Exception as e:
            return {
                "agent": "fairness_agent",
                "applicant": applicant_info.get('name'),
                "bias_detected": False,
                "bias_types": [],
                "affected_scores": [],
                "suggested_adjustments": {},
                "fairness_score": 5.0,
                "concerns": [f"Analysis error: {str(e)}"],
                "reasoning": {"error": str(e)},
                "recommendation": "fair_evaluation"
            }