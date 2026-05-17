from typing import List, Dict, Any

def score_and_rank_jobs(
    candidate_skills: List[str], 
    jobs: List[Dict[str, Any]], 
    weight_map: Dict[str, float]
) -> List[Dict[str, Any]]:
    """
    Calculates overlap and RL-weighted match scores for a list of jobs.
    Returns the top 10 ranked jobs with match_score and skill gaps.
    """
    scored_jobs = []
    
    # Filter candidate skills to ensure consistent formatting
    candidate_skills_set = set(candidate_skills)

    for job in jobs:
        job_skills = job.get('skills', [])
        
        # If the job requires no specific skills, we can assign a score of 0 or handle differently
        if not job_skills:
            job['match_score'] = 0
            job['matched_skills'] = []
            job['skill_gap'] = []
            scored_jobs.append(job)
            continue
            
        matched_skills = [s for s in job_skills if s in candidate_skills_set]
        skill_gap = [s for s in job_skills if s not in candidate_skills_set]
        
        if not matched_skills:
            job['match_score'] = 0
            job['matched_skills'] = []
            job['skill_gap'] = skill_gap
            scored_jobs.append(job)
            continue

        # RL-weighted scoring
        matched_weight = sum([weight_map.get(s, 1.0) for s in matched_skills])
        total_job_weight = sum([weight_map.get(s, 1.0) for s in job_skills])
        
        score = (matched_weight / total_job_weight) * 100 if total_job_weight > 0 else 0.0
        
        job['match_score'] = round(score)
        job['matched_skills'] = matched_skills
        job['skill_gap'] = skill_gap
        
        scored_jobs.append(job)

    # Filter out 0 scores and sort descending by match_score
    valid_recommendations = [j for j in scored_jobs if j.get('match_score', 0) > 0]
    valid_recommendations.sort(key=lambda x: x['match_score'], reverse=True)
    
    # Return top 10
    return valid_recommendations[:10]
