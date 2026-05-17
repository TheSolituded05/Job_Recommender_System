import React, { useState } from 'react';

const UploadForm = ({ onUploadSuccess }) => {
    const [file, setFile] = useState(null);
    const [name, setName] = useState('');
    const [isDragging, setIsDragging] = useState(false);

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            setFile(e.dataTransfer.files[0]);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (file) {
            onUploadSuccess(file, name);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="w-full max-w-lg mx-auto card relative z-10 animate-slide-up-delay">
            <div className="absolute -top-3 -right-3 w-16 h-16 bg-lavender/10 rounded-full animate-float-delayed pointer-events-none" />
            
            <div 
                className={`mb-8 drop-zone p-8 text-center relative overflow-hidden ${isDragging ? 'dragging' : ''}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => document.getElementById('file-upload').click()}
            >
                <input 
                    id="file-upload" 
                    type="file" 
                    className="hidden" 
                    accept=".pdf,.docx" 
                    onChange={handleFileChange} 
                />
                
                <div className="relative z-10 flex flex-col items-center justify-center space-y-4">
                    <div className={`w-14 h-14 border-[1.5px] border-current rounded-full flex items-center justify-center text-xl transition-transform ${isDragging ? 'scale-110' : ''}`}>
                        📄
                    </div>
                    {file ? (
                        <div>
                            <p className="font-display font-bold text-lg">{file.name}</p>
                            <p className="text-sm opacity-70 mt-1 font-body">Ready to match</p>
                        </div>
                    ) : (
                        <div>
                            <p className="font-display font-bold text-lg mb-1">Upload Resume</p>
                            <p className="text-sm opacity-70 font-body">Drag & drop or click to browse</p>
                            <div className="mt-3 flex gap-2 justify-center">
                                <span className="tag opacity-60">PDF</span>
                                <span className="tag opacity-60">DOCX</span>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <button 
                type="submit" 
                disabled={!file}
                className={`w-full ${file ? 'btn-ink' : 'btn-outline opacity-50 cursor-not-allowed'} justify-center`}
            >
                Analyze Resume & Match Jobs →
            </button>
        </form>
    );
};

export default UploadForm;
