import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
    const [scrolled, setScrolled] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();
    const { user, logout } = useAuth();

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 40);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
            scrolled
                ? 'bg-chalk border-b border-ink/10 shadow-sm py-3'
                : 'bg-transparent py-5'
        }`}>
            <div className="max-w-6xl mx-auto px-6 flex items-center justify-between">
                {/* Logo */}
                <Link to="/" className="flex items-center gap-2.5 group">
                    <div className="w-8 h-8 bg-lavender flex items-center justify-center transition-transform group-hover:rotate-12">
                        <span className="font-display font-800 text-chalk text-xs">JM</span>
                    </div>
                    <span className="font-display font-bold text-ink text-lg tracking-tight">
                        Hire<span className="text-lavender">wise</span>
                    </span>
                </Link>

                {/* Nav right */}
                <div className="flex items-center gap-4">
                    {/* Dashboard link */}
                    <Link to="/">
                        <button className={`btn-outline text-sm py-2 px-4 ${location.pathname === '/' ? 'bg-ink text-chalk' : ''}`}>
                            Dashboard
                        </button>
                    </Link>

                    {/* Upload Resume (only on non-home pages) */}
                    {location.pathname !== '/upload' && location.pathname !== '/' && (
                        <Link to="/upload">
                            <button className="btn-outline text-sm py-2 px-4">
                                ← Upload Resume
                            </button>
                        </Link>
                    )}

                    {/* Auth Section */}
                    {user ? (
                        <div className="flex items-center gap-3">
                            <div className="flex items-center gap-2 bg-lavender-surface border border-lavender px-3 py-1.5 rounded-full">
                                {user.avatar_url ? (
                                    <img src={user.avatar_url} alt={user.name} className="w-6 h-6 rounded-full" />
                                ) : (
                                    <div className="w-6 h-6 bg-lavender text-chalk flex items-center justify-center rounded-full text-xs font-bold">
                                        {user.name?.[0]?.toUpperCase()}
                                    </div>
                                )}
                                <span className="font-display font-bold text-xs text-ink">{user.name?.split(' ')[0]}</span>
                            </div>
                            <button onClick={handleLogout} className="text-xs font-bold text-ink/60 hover:text-ink transition-colors uppercase tracking-wider">
                                Logout
                            </button>
                        </div>
                    ) : (
                        <Link to="/login">
                            <button className="btn-ink text-sm py-2 px-4">
                                Sign In →
                            </button>
                        </Link>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
