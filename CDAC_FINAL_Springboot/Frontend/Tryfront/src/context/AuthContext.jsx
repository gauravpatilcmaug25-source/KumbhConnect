import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // 1. Initial login check
        const initAuth = () => {
            try {
                const currentUser = authService.getCurrentUser();
                const token = localStorage.getItem('token');

                if (currentUser && token) {
                    try {
                        const payload = JSON.parse(atob(token.split('.')[1]));
                        const expiry = payload.exp * 1000;
                        if (Date.now() >= expiry) {
                            console.warn("Token expired on load, logging out");
                            logout();
                        } else {
                            setUser(currentUser);
                        }
                    } catch (e) {
                        console.error("Invalid token format");
                        logout();
                    }
                } else {
                    setUser(null);
                }
            } finally {
                setLoading(false);
            }
        };

        initAuth();

        // 2. Listen for changes in other tabs or manual edits in DevTools
        const handleStorageChange = (e) => {
            if (e.key === 'token' || e.key === 'user') {
                if (!e.newValue) {
                    logout();
                } else {
                    initAuth();
                }
            }
        };

        window.addEventListener('storage', handleStorageChange);

        // 3. Periodic check for expiration (every 30 seconds)
        const checkInterval = setInterval(() => {
            const token = localStorage.getItem('token');
            if (token) {
                try {
                    const payload = JSON.parse(atob(token.split('.')[1]));
                    if (Date.now() >= payload.exp * 1000) {
                        logout();
                    }
                } catch (e) {
                    logout();
                }
            }
        }, 30000);

        return () => {
            window.removeEventListener('storage', handleStorageChange);
            clearInterval(checkInterval);
        };
    }, []);

    const login = async (email, password) => {
        setLoading(true);
        try {
            const result = await authService.login(email, password);
            if (result.success) {
                setUser(result.user);
            }
            return result;
        } finally {
            setLoading(false);
        }
    };

    const logout = () => {
        authService.logout();
        setUser(null);
    };

    const value = {
        user,
        login,
        logout,
        loading
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
