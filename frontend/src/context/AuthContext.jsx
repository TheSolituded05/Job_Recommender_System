import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user,    setUser]    = useState(null);
    const [token,   setToken]   = useState(() => localStorage.getItem('hw_token'));
    const [loading, setLoading] = useState(true);

    // Attach token to every axios request
    useEffect(() => {
        if (token) {
            api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            localStorage.setItem('hw_token', token);
        } else {
            delete api.defaults.headers.common['Authorization'];
            localStorage.removeItem('hw_token');
        }
    }, [token]);

    // Hydrate user from /auth/me on page load
    useEffect(() => {
        if (!token) { setLoading(false); return; }
        api.get('/auth/me')
            .then(res => setUser(res.data))
            .catch(() => { setToken(null); setUser(null); })
            .finally(() => setLoading(false));
    }, []); // eslint-disable-line

    const login = useCallback(({ token: t, user: u }) => {
        setToken(t);
        setUser(u);
    }, []);

    const logout = useCallback(() => {
        setToken(null);
        setUser(null);
    }, []);

    return (
        <AuthContext.Provider value={{ user, token, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
