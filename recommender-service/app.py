import io
from fastapi import FastAPI, UploadFile, File, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import PyPDF2
import docx

# Import from our new submodule structure
from recommendation.matcher import extract_skills_from_text
from recommendation.utils import extract_email, extract_name, extract_experience

from recommendation.scorer import score_and_rank_jobs

app = FastAPI()

class JobDescription(BaseModel):
    description: str

class ExtractedSkillsResponse(BaseModel):
    skills: List[str]

class ParsedResumeResponse(BaseModel):
    name: Optional[str]
    email: Optional[str]
    skills: List[str]
    experience_years: Optional[int]

class JobItem(BaseModel):
    job_id: int
    title: str
    company: Optional[str] = "Unknown"
    location: Optional[str] = "Remote"
    description: Optional[str] = ""
    skills: List[str]

class ScoreJobsRequest(BaseModel):
    candidate_skills: List[str]
    jobs: List[JobItem]
    weight_map: dict[str, float]

class ScoredJobResponse(BaseModel):
    job_id: int
    title: str
    company: str
    location: str
    description: str
    match_score: int
    matched_skills: List[str]
    skill_gap: List[str]

class RecommendationResponse(BaseModel):
    candidate_skills: List[str]
    recommendations: List[ScoredJobResponse]

@app.post("/score-jobs", response_model=RecommendationResponse)
def score_jobs(payload: ScoreJobsRequest):
    # Convert pydantic models to dicts for the scorer
    jobs_dict_list = [j.dict() for j in payload.jobs]
    
    ranked_jobs = score_and_rank_jobs(
        candidate_skills=payload.candidate_skills,
        jobs=jobs_dict_list,
        weight_map=payload.weight_map
    )
    
    return {
        "candidate_skills": payload.candidate_skills,
        "recommendations": ranked_jobs
    }

@app.post("/extract-skills", response_model=ExtractedSkillsResponse)
def extract_skills(job: JobDescription):
    if not job.description:
        raise HTTPException(status_code=400, detail="Description is required")
    skills = extract_skills_from_text(job.description)
    return {"skills": skills}

@app.post("/parse-resume", response_model=ParsedResumeResponse)
async def parse_resume(file: UploadFile = File(...)):
    content = await file.read()
    text = ""
    
    if file.filename.endswith(".pdf"):
        try:
            pdf_reader = PyPDF2.PdfReader(io.BytesIO(content))
            for page in pdf_reader.pages:
                text += page.extract_text() + "\n"
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"PDF parsing error: {str(e)}")
            
    elif file.filename.endswith(".docx"):
        try:
            doc = docx.Document(io.BytesIO(content))
            for para in doc.paragraphs:
                text += para.text + "\n"
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"DOCX parsing error: {str(e)}")
    else:
        raise HTTPException(status_code=400, detail="Unsupported file format")

    skills = extract_skills_from_text(text)
    email = extract_email(text)
    name = extract_name(text)
    exp = extract_experience(text)
    
    return {
        "name": name,
        "email": email,
        "skills": skills,
        "experience_years": exp
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
