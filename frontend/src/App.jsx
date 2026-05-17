import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Upload from './pages/Upload';
import Recommendations from './pages/Recommendations';
import { useAuth } from './context/AuthContext';

// Handles /auth/callback?#token=... from Google OAuth redirect
function OAuthCallback() {
    const navigate = useNavigate();
    const { login } = useAuth();

    useEffect(() => {
        const hash = window.location.hash.slice(1);
        const params = new URLSearchParams(hash);
        const token = params.get('token');
        const name  = params.get('name');
        const email = params.get('email');
        const id    = params.get('id');

        if (token) {
            login({ token, user: { id, name: decodeURIComponent(name), email: decodeURIComponent(email) } });
            navigate('/upload', { replace: true });
        } else {
            navigate('/login?error=oauth_failed', { replace: true });
        }
    }, []);

    return (
        <div className="min-h-screen flex items-center justify-center bg-lavender">
            <p className="font-display font-bold text-chalk text-xl animate-pulse">Signing you in…</p>
        </div>
    );
}

function AppInner() {
    const location = useLocation();
    const hideNav  = ['/login', '/auth/callback'].some(p => location.pathname.startsWith(p));

    return (
        <div className="flex flex-col min-h-screen relative">
            {!hideNav && <Navbar />}
            <main className="flex-grow flex flex-col relative z-10">
                <Routes>
                    {/* Public */}
                    <Route path="/"              element={<Dashboard />} />
                    <Route path="/login"         element={<Login />} />
                    <Route path="/auth/callback" element={<OAuthCallback />} />

                    {/* Protected */}
                    <Route path="/upload" element={
                        <ProtectedRoute><Upload /></ProtectedRoute>
                    } />
                    <Route path="/recommendations/:userId" element={
                        <ProtectedRoute><Recommendations /></ProtectedRoute>
                    } />
                </Routes>
            </main>
        </div>
    );
}

function App() {
    return (
        <Router>
            <AppInner />
        </Router>
    );
}

export default App;
