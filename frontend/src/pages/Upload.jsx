import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import UploadForm from '../components/UploadForm';
import Loader from '../components/Loader';
import { uploadResume } from '../services/api';
import { useAuth } from '../context/AuthContext';

const Upload = () => {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const navigate = useNavigate();
    const { user } = useAuth();

    const handleUpload = async (file) => {
        setIsLoading(true);
        setError(null);
        
        try {
            const formData = new FormData();
            formData.append('resume', file);

            const response = await uploadResume(formData);
            
            navigate(`/recommendations/${response.user_id}`, { 
                state: { extractedSkills: response.extracted_skills } 
            });
            
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.error || 'Failed to process resume. Please verify the backend is running.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="relative min-h-screen bg-lavender overflow-hidden flex flex-col pt-24">
            
            {/* Background elements & marquee */}
            <div className="absolute top-0 w-full overflow-hidden opacity-10 pointer-events-none mix-blend-overlay">
                <div className="marquee-track py-4">
                    <h1 className="text-[12rem] font-display font-800 leading-none whitespace-nowrap text-chalk">
                        MATCH &nbsp; WORK &nbsp; GROW &nbsp; HIRE &nbsp; MATCH &nbsp; WORK &nbsp; GROW
                    </h1>
                </div>
            </div>

            <div className="flex-grow flex flex-col items-center justify-center px-6 py-12 relative z-10">
                
                <div className="text-center max-w-3xl mx-auto mb-16 animate-slide-up">
                    <div className="inline-block px-4 py-1 border-[1.5px] border-ink bg-chalk text-ink font-bold text-xs uppercase tracking-widest mb-6 shadow-[3px_3px_0px_#0D0D0D]">
                        Welcome {user?.name?.split(' ')[0] || 'Back'}
                    </div>
                    
                    <h1 className="text-5xl md:text-7xl font-display font-800 text-chalk mb-6 leading-[1.1] tracking-tight">
                        Find The Work <br />
                        <span className="text-ink relative inline-block">
                            You <span className="italic font-light">Actually</span> Want.
                            {/* Decorative underline */}
                            <svg className="absolute w-full h-4 -bottom-1 left-0 text-chalk" viewBox="0 0 100 20" preserveAspectRatio="none">
                                <path d="M0 10 Q 50 20 100 10" fill="none" stroke="currentColor" strokeWidth="4"/>
                            </svg>
                        </span>
                    </h1>
                    
                    <p className="text-xl text-chalk/90 font-body max-w-xl mx-auto leading-relaxed">
                        Drop your latest resume below. Our engine parses your skills and matches you with roles, adapting to your feedback.
                    </p>
                </div>

                <div className="w-full max-w-xl mx-auto relative">
                    {/* Decorative floating shapes around the form */}
                    <div className="hidden lg:block absolute -left-32 top-10 w-20 h-20 bg-chalk rounded-full border-2 border-ink shadow-[4px_4px_0px_#0D0D0D] animate-float" />
                    <div className="hidden lg:block absolute -right-24 bottom-10 w-16 h-16 bg-ink rotate-12 animate-float-delayed" />

                    {isLoading ? (
                        <div className="card text-center min-h-[400px] flex items-center justify-center">
                            <Loader text="Analyzing document..." />
                        </div>
                    ) : (
                        <UploadForm onUploadSuccess={handleUpload} />
                    )}

                    {error && (
                        <div className="mt-6 p-4 bg-ink text-chalk font-body text-sm font-bold border-l-4 border-chalk animate-fade-in shadow-[4px_4px_0px_rgba(255,255,255,0.2)]">
                            ⚠️ {error}
                        </div>
                    )}
                </div>
            </div>

            {/* Bottom shelf/ground */}
            <div className="mt-auto h-16 w-full border-t-2 border-ink bg-chalk relative z-10 flex items-center justify-center">
                <p className="text-xs font-display font-bold uppercase tracking-widest text-ink/50">
                    Built for the future of work
                </p>
            </div>
            
        </div>
    );
};

export default Upload;
