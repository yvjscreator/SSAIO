import axios from 'axios';

const api = axios.create({
    baseURL: 'http://127.0.0.1:8000/api',
    headers: {
        'Content-Type': 'application/json',
        'X-Tenant-Domain': 'demo.localhost', // Default for local dev
    },
});

api.interceptors.request.use((config) => {
    // Read token from localStorage (zustand persistence)
    const storage = localStorage.getItem('auth-storage');
    if (storage) {
        const { state } = JSON.parse(storage);
        if (state?.accessToken) {
            config.headers.Authorization = `Bearer ${state.accessToken}`;
        }
    }
    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Clear storage and redirect to login
            localStorage.removeItem('auth-storage');
            window.location.href = '/auth/login';
        }
        return Promise.reject(error);
    }
);

export default api;
