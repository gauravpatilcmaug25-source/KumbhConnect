import React, { useState, useEffect } from 'react';
import { apiService } from '../services/apiService';
import { Bell, X, CheckCircle, AlertCircle, Info } from 'lucide-react';

const GlobalNotifications = () => {
    const [notifications, setNotifications] = useState([]);
    const [isVisible, setIsVisible] = useState(true);

    useEffect(() => {
        const fetchNotifications = async () => {
            const result = await apiService.getAllNotifications();
            if (result.success && Array.isArray(result.data)) {
                // Sort by newest
                const sorted = result.data.sort((a, b) =>
                    new Date(b.timestamp || b.createdAt || Date.now()) - new Date(a.timestamp || a.createdAt || Date.now())
                );
                // Take top 3 recent
                setNotifications(sorted.slice(0, 3));
            }
        };

        fetchNotifications();
        // Poll for new notifications occasionally
        const interval = setInterval(fetchNotifications, 60000);
        return () => clearInterval(interval);
    }, []);

    const removeNotification = (index) => {
        setNotifications(prev => prev.filter((_, i) => i !== index));
    };

    if (notifications.length === 0 || !isVisible) return null;

    return (
        <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-3 max-w-sm w-full animate-slide-up">
            {notifications.map((note, idx) => (
                <div 
                    key={idx} 
                    className="bg-white rounded-2xl shadow-2xl border border-neutral-200 overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 animate-slide-in"
                    style={{
                        animation: `slideIn 0.3s ease-out ${idx * 0.1}s both`
                    }}
                >
                    <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-blue-600 px-4 py-3 flex justify-between items-center text-white">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                                <Bell size={16} className="animate-bounce" />
                            </div>
                            <span className="font-bold text-sm tracking-tight">Update Alert</span>
                        </div>
                        <button 
                            onClick={() => removeNotification(idx)} 
                            className="text-blue-100 hover:text-white hover:bg-white/20 rounded-lg p-1 transition-all duration-200"
                        >
                            <X size={18} />
                        </button>
                    </div>
                    
                    <div className="p-4 bg-gradient-to-br from-blue-50/50 to-purple-50/50 border-l-4 border-blue-600">
                        <div className="flex items-start gap-3">
                            <div className="mt-1 flex-shrink-0">
                                {note.type === 'success' ? (
                                    <CheckCircle size={20} className="text-green-600" />
                                ) : note.type === 'error' ? (
                                    <AlertCircle size={20} className="text-red-600" />
                                ) : (
                                    <Info size={20} className="text-blue-600" />
                                )}
                            </div>
                            <div className="flex-1 min-w-0">
                                <h4 className="font-bold text-neutral-900 text-sm mb-1 truncate">
                                    {note.title || 'Notification'}
                                </h4>
                                <p className="text-xs text-neutral-600 leading-relaxed line-clamp-2">
                                    {note.message || note.description}
                                </p>
                                <span className="text-[10px] text-neutral-400 font-semibold mt-2 block">
                                    {new Date(note.timestamp || note.createdAt || Date.now()).toLocaleTimeString()}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="h-1 w-full bg-gradient-to-r from-blue-600 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                </div>
            ))}

            {notifications.length > 0 && (
                <button 
                    onClick={() => setIsVisible(false)} 
                    className="w-full py-2 bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-bold uppercase tracking-widest rounded-lg transition-all duration-200"
                >
                    Dismiss All
                </button>
            )}

            <style>{`
                @keyframes slideIn {
                    from {
                        opacity: 0;
                        transform: translateY(20px) translateX(20px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0) translateX(0);
                    }
                }
            `}</style>
        </div>
    );
};

export default GlobalNotifications;
