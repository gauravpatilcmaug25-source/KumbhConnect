import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
    const { user, loading } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (!loading) {
            if (!user) {
                navigate('/login', { replace: true });
                return;
            }

            // Centralized robust routing
            const role = user.role?.toUpperCase() || 'DEVOTEE';

            if (role === 'ADMIN') {
                navigate('/dashboard/admin', { replace: true });
            } else if (role === 'AUTHORITY') {
                navigate('/dashboard/authority', { replace: true });
            } else {
                navigate('/dashboard/devotee', { replace: true });
            }
        }
    }, [user, loading, navigate]);

    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-neutral-400 font-bold uppercase tracking-widest text-xs">Directing to your Sanctuary...</p>
        </div>
    );
};

export default Dashboard;
