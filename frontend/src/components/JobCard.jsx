import React, { useState } from 'react';
import { submitFeedback } from '../services/api';

const JobCard = ({ job, index = 0 }) => {
    // Score is already a percentage now
    const matchPercentage = job.match_score || 0;
    
    // Stagger animation based on index
    const delayClass = index % 3 === 0 ? '' : index % 3 === 1 ? 'animate-slide-up-delay' : 'animate-slide-up-delay2';

    const [rating, setRating] = useState(0);
    const [hoverRating, setHoverRating] = useState(0);
    const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

    const handleRate = async (value) => {
        setRating(value);
        try {
            await submitFeedback({ job_id: job.job_id, rating: value, is_relevant: value >= 3 });
            setFeedbackSubmitted(true);
        } catch (error) {
            console.error("Failed to submit feedback", error);
        }
    };

    return (
        <div className={`card animate-slide-up opacity-0 ${delayClass} flex flex-col h-full bg-chalk relative overflow-hidden group`}>
            
            <div className="flex justify-between items-start mb-4">
                <div className="score-ring text-lavender border-lavender shrink-0 bg-lavender/10">
                    {matchPercentage}<span className="text-[0.6rem]">%</span>
                </div>
                <div className="flex-grow ml-4">
                    <h3 className="font-display font-bold text-xl leading-tight mb-1 group-hover:text-lavender transition-colors">{job.title}</h3>
                    <p className="font-body text-ink font-bold text-sm mb-1">{job.company} • <span className="font-normal text-ink-muted">{job.location}</span></p>
                    <p className="font-body text-ink-muted text-sm line-clamp-2">{job.description}</p>
                </div>
            </div>

            <div className="divider my-4" />

            <div className="flex-grow">
                <p className="section-label mb-3">Matched Skills</p>
                <div className="flex flex-wrap gap-2 mb-5">
                    {job.matched_skills && job.matched_skills.map((skill, i) => (
                        <span key={i} className="tag bg-ink text-chalk border-ink">
                            {skill}
                        </span>
                    ))}
                    {(!job.matched_skills || job.matched_skills.length === 0) && (
                        <span className="text-sm italic text-ink-muted">No specific matches</span>
                    )}
                </div>
                
                {job.skill_gap && job.skill_gap.length > 0 && (
                    <>
                        <p className="section-label mb-3">Skill Gap (Missing)</p>
                        <div className="flex flex-wrap gap-2">
                            {job.skill_gap.map((skill, i) => (
                                <span key={i} className="tag text-ink-muted border-ink/20 bg-transparent">
                                    {skill}
                                </span>
                            ))}
                        </div>
                    </>
                )}
            </div>
            
            {/* Feedback Section */}
            <div className="mt-6 pt-4 border-t border-ink/10 bg-lavender-surface -mx-6 -mb-6 p-6">
                <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-bold text-ink/60 uppercase tracking-widest">Rate Match</span>
                    {feedbackSubmitted && <span className="text-xs text-lavender font-bold">Feedback saved!</span>}
                </div>
                <div className="flex gap-1 mb-4">
                    {[1, 2, 3, 4, 5].map((star) => (
                        <button
                            key={star}
                            className={`text-2xl transition-transform ${
                                (hoverRating || rating) >= star ? 'text-lavender scale-110' : 'text-ink/20'
                            } hover:scale-125`}
                            onMouseEnter={() => setHoverRating(star)}
                            onMouseLeave={() => setHoverRating(0)}
                            onClick={() => handleRate(star)}
                            disabled={feedbackSubmitted}
                        >
                            ★
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default JobCard;
