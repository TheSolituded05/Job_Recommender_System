import React, { useEffect, useState } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { getRecommendations } from '../services/api';
import JobCard from '../components/JobCard';
import Loader from '../components/Loader';

const Recommendations = () => {
    const { userId } = useParams();
    const location = useLocation();
    
    const [jobs, setJobs] = useState([]);
    const [extractedSkills, setExtractedSkills] = useState(location.state?.extractedSkills || []);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchJobs = async () => {
            try {
                const data = await getRecommendations(userId);
                setJobs(data.recommendations || []);
                if (data.candidate_skills && data.candidate_skills.length > 0) {
                    setExtractedSkills(data.candidate_skills);
                }
            } catch (err) {
                console.error(err);
                setError('Failed to fetch recommendations. Please ensure backend is running.');
            } finally {
                setIsLoading(false);
            }
        };

        if (userId) {
            fetchJobs();
        }
    }, [userId]);

    return (
        <div className="min-h-screen pt-28 pb-20 px-6">
            <div className="max-w-6xl mx-auto">
                
                {/* Header Area */}
                <div className="mb-16 flex flex-col md:flex-row md:items-end justify-between gap-8 animate-slide-up">
                    <div className="max-w-2xl">
                        <Link to="/upload" className="inline-flex items-center gap-2 font-display font-bold text-ink uppercase tracking-widest text-xs mb-6 hover:text-lavender transition-colors">
                            <span className="text-lg leading-none">←</span> New Upload
                        </Link>
                        <h1 className="text-5xl md:text-6xl font-display font-800 leading-tight mb-4">
                            Your <span className="text-lavender italic">Matches</span>
                        </h1>
                        <p className="font-body text-xl text-ink-muted">
                            Based on our analysis of your uploaded document.
                        </p>
                    </div>
                    
                    {extractedSkills.length > 0 && (
                        <div className="card max-w-sm w-full bg-chalk shadow-[4px_4px_0px_#0D0D0D]">
                            <p className="section-label mb-4 text-ink">Extracted Profile Skills</p>
                            <div className="flex flex-wrap gap-2">
                                {extractedSkills.map(skill => (
                                    <span key={skill} className="tag bg-lavender text-chalk border-lavender">
                                        {skill}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                <div className="divider mb-12" />

                {/* Content Area */}
                {isLoading ? (
                    <div className="min-h-[40vh] flex items-center justify-center">
                        <Loader text="Finding your matches..." />
                    </div>
                ) : error ? (
                    <div className="card border-lavender bg-lavender text-chalk text-center py-16 animate-fade-in shadow-[6px_6px_0px_#0D0D0D]">
                        <div className="text-5xl mb-6">💥</div>
                        <h3 className="font-display font-800 text-3xl mb-4">Connection Failed</h3>
                        <p className="font-body opacity-90 max-w-md mx-auto mb-8">{error}</p>
                        <Link to="/" className="btn-ink bg-chalk text-ink border-chalk hover:bg-transparent hover:text-chalk">
                            Try Again
                        </Link>
                    </div>
                ) : jobs.length === 0 ? (
                    <div className="card text-center py-20 animate-fade-in shadow-[6px_6px_0px_#0D0D0D]">
                        <div className="text-6xl mb-6 opacity-80">🔭</div>
                        <h3 className="font-display font-800 text-3xl mb-4">No Perfect Matches</h3>
                        <p className="font-body text-ink-muted max-w-md mx-auto mb-8">
                            We couldn't find active jobs matching your specific skill profile. 
                            Try uploading a different resume or updating your text.
                        </p>
                        <Link to="/upload" className="btn-lavender">
                            Upload New Resume
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {jobs.map((job, index) => (
                            <JobCard key={job.job_id} job={job} index={index} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Recommendations;
