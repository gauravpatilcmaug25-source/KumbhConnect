import React from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';

// This layout is used for the public part of our website
const MainLayout = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    // This runs when user clicks logout
    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    // Check if we are on login or register page
    const isAuthPage = location.pathname === '/login' || location.pathname === '/register';

    return (
        <div className="min-h-screen flex flex-col font-sans bg-white">
            {/* Header / Navbar */}
            {!isAuthPage && (
                <Navbar
                    user={user}
                    onLogout={handleLogout}
                />
            )}

            {/* Page Body */}
            <main className="flex-grow">
                <Outlet />
            </main>

            {/* Simple Footer */}
            {!isAuthPage && (
                <footer className="bg-gray-100 border-t py-8 text-center text-gray-600">
                    <p className="font-bold">Kumbh Connect - Student Project</p>
                    <p className="text-sm mt-1">© {new Date().getFullYear()} All Rights Reserved</p>
                </footer>
            )}
        </div>
    );
};

export default MainLayout;

