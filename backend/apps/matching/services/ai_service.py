"""
AI Service for Employment Fair - MATCHING ONLY
Uses AWS Bedrock Claude Haiku (lowest cost) for all tasks
"""
import logging
from typing import Dict, Any, List
from django.conf import settings
import boto3
import json

logger = logging.getLogger(__name__)


class BedrockClient:
    """AWS Bedrock client - Claude Haiku only"""
    
    def __init__(self):
        self.enabled = getattr(settings, 'AWS_BEDROCK_ENABLED', False)
        self.model_id = "anthropic.claude-3-haiku-20240307-v1:0"  # Cheapest model
        
        if self.enabled:
            self.client = boto3.client(
                'bedrock-runtime',
                aws_access_key_id=getattr(settings, 'AWS_ACCESS_KEY_ID', ''),
                aws_secret_access_key=getattr(settings, 'AWS_SECRET_ACCESS_KEY', ''),
                region_name=getattr(settings, 'AWS_REGION', 'us-east-1')
            )
        else:
            self.client = None
            logger.warning("AWS Bedrock disabled. Using mock AI responses.")
    
    def invoke(self, prompt: str, max_tokens: int = 1024) -> str:
        """Invoke Claude Haiku"""
        if not self.enabled or not self.client:
            return self._mock_response(prompt)
        
        try:
            body = json.dumps({
                "anthropic_version": "bedrock-2023-05-31",
                "max_tokens": max_tokens,
                "temperature": 0.3,  # Low temp for consistent matching
                "messages": [{"role": "user", "content": prompt}]
            })
            
            response = self.client.invoke_model(
                modelId=self.model_id,
                body=body,
                contentType='application/json',
                accept='application/json'
            )
            
            response_body = json.loads(response['body'].read())
            return response_body['content'][0]['text']
            
        except Exception as e:
            logger.error(f"Bedrock error: {str(e)}")
            return self._mock_response(prompt)
    
    def _mock_response(self, prompt: str) -> str:
        """Mock response for development"""
        return '{"overall_score": 75, "breakdown": {"skills_match": 80, "education_fit": 70, "career_alignment": 75, "job_type_match": 70}, "matching_skills": ["Python", "JavaScript"], "missing_skills": ["AWS"], "recommendation": "Good candidate with relevant skills"}'


class AIMatchingService:
    """AI service for candidate-job matching ONLY"""
    
    def __init__(self):
        self.bedrock = BedrockClient()
    
    def match_candidate_to_job(
        self,
        candidate: Dict[str, Any],
        job: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Calculate match score between candidate and job.
        Returns score (0-100) with breakdown.
        """
        
        prompt = f"""You are a recruitment matching AI. Analyze the fit between this candidate and job.

CANDIDATE:
- University: {candidate.get('university', 'Not specified')}
- Major: {candidate.get('major', 'Not specified')}
- Graduation Year: {candidate.get('graduation_year', 'Not specified')}
- Skills: {', '.join(candidate.get('skills', []))}
- Career Goals: {', '.join(candidate.get('career_goals', []))}
- Preferred Job Types: {', '.join(candidate.get('preferred_job_types', []))}
- Preferred Industries: {', '.join(candidate.get('preferred_industries', []))}

JOB:
- Title: {job.get('title', 'Not specified')}
- Company Industry: {job.get('industry', 'Not specified')}
- Required Skills: {', '.join(job.get('skills', []))}
- Seniority: {job.get('seniority', 'Not specified')}
- Type: {job.get('type', 'Not specified')}
- Location: {job.get('location', 'Not specified')}

Return ONLY valid JSON (no markdown, no explanation):
{{
  "overall_score": <number 0-100>,
  "breakdown": {{
    "skills_match": <number 0-100>,
    "education_fit": <number 0-100>,
    "career_alignment": <number 0-100>,
    "job_type_match": <number 0-100>
  }},
  "matching_skills": [<list of matching skills>],
  "missing_skills": [<list of required skills candidate lacks>],
  "recommendation": "<one sentence recommendation>"
}}"""
        
        response = self.bedrock.invoke(prompt, max_tokens=512)
        
        try:
            # Try to parse JSON from response
            result = json.loads(response)
            return result
        except json.JSONDecodeError:
            logger.error(f"AI response not valid JSON: {response}")
            # Return fallback score
            return {
                "overall_score": 50,
                "breakdown": {
                    "skills_match": 50,
                    "education_fit": 50,
                    "career_alignment": 50,
                    "job_type_match": 50
                },
                "matching_skills": [],
                "missing_skills": [],
                "recommendation": "Unable to calculate match"
            }
    
    def match_candidate_to_company(
        self,
        candidate: Dict[str, Any],
        company: Dict[str, Any],
        company_jobs: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """
        Calculate overall company-candidate compatibility.
        Based on all company's open positions.
        """
        
        if not company_jobs:
            return {
                "overall_score": 0,
                "reasoning": "Company has no open positions"
            }
        
        # Calculate average match across all jobs
        job_matches = []
        for job in company_jobs:
            match = self.match_candidate_to_job(candidate, job)
            job_matches.append(match['overall_score'])
        
        avg_score = sum(job_matches) / len(job_matches) if job_matches else 0
        
        return {
            "overall_score": int(avg_score),
            "reasoning": f"Average match across {len(company_jobs)} open positions",
            "best_job_match": max(job_matches) if job_matches else 0,
            "jobs_analyzed": len(company_jobs)
        }
    
    def extract_skills_from_text(self, text: str) -> List[str]:
        """
        Extract skills from resume text or bio.
        Used for auto-tagging candidate profiles.
        """
        
        prompt = f"""Extract technical skills, soft skills, and competencies from this text.
Focus on: programming languages, frameworks, tools, certifications, and relevant abilities.

TEXT:
{text[:2000]}  

Return ONLY a JSON array of skill strings, no explanation:
["skill1", "skill2", "skill3"]"""
        
        response = self.bedrock.invoke(prompt, max_tokens=256)
        
        try:
            skills = json.loads(response)
            return skills if isinstance(skills, list) else []
        except json.JSONDecodeError:
            logger.error(f"AI response not valid JSON: {response}")
            return []
    
    def parse_resume(self, resume_text: str) -> Dict[str, Any]:
        """
        Parse resume text and extract structured information.
        Returns candidate profile data.
        """
        
        prompt = f"""Parse this resume and extract structured information.

RESUME TEXT:
{resume_text[:4000]}

Return ONLY valid JSON (no markdown, no explanation):
{{
  "name": "<full name>",
  "email": "<email address>",
  "phone": "<phone number>",
  "university": "<university name>",
  "major": "<field of study>",
  "graduation_year": <year>,
  "skills": ["skill1", "skill2"],
  "experience": [
    {{
      "title": "<job title>",
      "company": "<company name>",
      "duration": "<duration>"
    }}
  ],
  "education": [
    {{
      "degree": "<degree>",
      "institution": "<institution>",
      "year": <year>
    }}
  ]
}}"""
        
        response = self.bedrock.invoke(prompt, max_tokens=1024)
        
        try:
            result = json.loads(response)
            return result
        except json.JSONDecodeError:
            logger.error(f"AI response not valid JSON: {response}")
            return {
                "name": "",
                "email": "",
                "phone": "",
                "university": "",
                "major": "",
                "graduation_year": None,
                "skills": [],
                "experience": [],
                "education": []
            }


# Singleton instance
ai_service = AIMatchingService()