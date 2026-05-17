import React from 'react';

const Loader = ({ text = "Loading..." }) => {
    return (
        <div className="flex flex-col justify-center items-center py-16">
            <div className="relative w-24 h-24 mb-8">
                {/* Floating graphic */}
                <div className="absolute inset-0 border-2 border-ink rounded-full animate-float opacity-20" />
                <div className="absolute inset-2 border-[1.5px] border-lavender rounded-full animate-float-delayed" />
                <div className="absolute inset-0 flex items-center justify-center animate-pulse">
                    <span className="text-3xl">✨</span>
                </div>
            </div>
            
            <div className="flex flex-col items-center">
                <p className="font-display font-bold text-lg text-ink uppercase tracking-widest mb-4">
                    {text}
                </p>
                <div className="loader-bar" />
            </div>
        </div>
    );
};

export default Loader;
