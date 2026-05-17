import axios from 'axios';

const api = axios.create({
    baseURL: '', // Vite proxy → http://localhost:3000
});

// ── Auth ─────────────────────────────────────────────────────────
export const registerUser = async (name, email, password) => {
    const res = await api.post('/auth/register', { name, email, password });
    return res.data; 
};

export const loginUser = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    return res.data; 
};

export const getMe = async () => {
    const res = await api.get('/auth/me');
    return res.data;
};

// ── Resume Upload ─────────────────────────────────────────────────
export const uploadResume = async (formData) => {
    const res = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
};

// ── Recommendations ───────────────────────────────────────────────
export const getRecommendations = async (userId) => {
    const res = await api.get(`/recommend/${userId}`);
    return res.data;
};

// ── Feedback (RL) ─────────────────────────────────────────────────
export const submitFeedback = async ({ job_id, rating, is_applied, is_relevant }) => {
    const res = await api.post('/feedback', { job_id, rating, is_applied, is_relevant });
    return res.data;
};

// Start Python scraping manually for testing
export const triggerAdzunaSync = async () => {
    const res = await api.post('/admin/sync-adzuna');
    return res.data;
}

export default api;
