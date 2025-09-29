// src/api.js

const API_BASE_URL = 'http://localhost:8000/api';

export const getCsrfToken = () => { /* ... same as before ... */ };

export const api = {
    checkAuth: async () => { /* ... */ },
    login: async (username, password) => { /* ... */ },
    logout: async () => { /* ... */ },
    getUsers: async () => { /* ... */ },
    createUser: async (userData) => { /* ... */ },
    updateUser: async (userId, userData) => { /* ... */ },
    deleteUser: async (userId) => { /* ... */ },
    getDocuments: async (params) => {
        const res = await fetch(`${API_BASE_URL}/documents/?${params}`, { credentials: 'include' });
        if (!res.ok) throw new Error('Failed to fetch documents');
        return res.json();
    },
};