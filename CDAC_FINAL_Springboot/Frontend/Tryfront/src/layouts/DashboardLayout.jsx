import React, { useState } from 'react';
import { Outlet, Link, useLocation, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    LayoutDashboard,
    ShoppingBag,
    AlertTriangle,
    Bell,
    Box,
    Menu,
    X,
    LogOut,
    Package,
    User
} from 'lucide-react';

const DashboardLayout = ({ allowedRoles = [] }) => {
    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    if (!user) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
        return <Navigate to="/" replace />;
    }

    const roleMenus = {
        'DEVOTEE': [
            { name: 'Overview', path: '/dashboard/devotee', icon: LayoutDashboard },
            { name: 'Divine Shop', path: '/products', icon: Box },
            { name: 'My Orders', path: '/dashboard/devotee/orders', icon: ShoppingBag },
            { name: 'SOS Relief', path: '/dashboard/devotee/sos', icon: AlertTriangle },
        ],
        'USER': [
            { name: 'Overview', path: '/dashboard/devotee', icon: LayoutDashboard },
            { name: 'Divine Shop', path: '/products', icon: Box },
            { name: 'My Orders', path: '/dashboard/devotee/orders', icon: ShoppingBag },
            { name: 'SOS Relief', path: '/dashboard/devotee/sos', icon: AlertTriangle },
        ],
        'ADMIN': [
            { name: 'System Hub', path: '/dashboard/admin', icon: LayoutDashboard },
            { name: 'Inventory', path: '/dashboard/admin/products', icon: Box },
            { name: 'Order Nexus', path: '/dashboard/admin/orders', icon: Package },
        ],
        'AUTHORITY': [
            { name: 'Command Center', path: '/dashboard/authority', icon: LayoutDashboard },
            { name: 'SOS Monitor', path: '/dashboard/authority/sos', icon: AlertTriangle },
            { name: 'Broadcasts', path: '/dashboard/authority/notifications', icon: Bell },
        ]
    };

    const menuItems = roleMenus[user.role] || [];

    return (
        <div className="flex h-screen bg-neutral-50 overflow-hidden font-sans">
            {/* Sidebar for Desktop */}
            <aside className="hidden lg:flex flex-col w-72 bg-white border-r border-neutral-100 shadow-sm z-20">
                <div className="p-8 border-b border-neutral-50">
                    <Link to="/" className="flex items-center gap-3 group">
                        <div className="w-10 h-10 rounded-xl bg-neutral-900 flex items-center justify-center text-white font-bold group-hover:bg-primary transition-colors shadow-lg">K</div>
                        <span className="font-bold text-lg tracking-tight text-neutral-800">KumbhPanel</span>
                    </Link>
                </div>

                <div className="flex-1 px-6 py-10 overflow-y-auto custom-scrollbar">
                    <p className="text-[10px] font-bold text-neutral-300 uppercase tracking-[0.2em] mb-6 px-4">Management</p>
                    <nav className="space-y-2">
                        {menuItems.map((item) => {
                            const isActive = location.pathname === item.path;
                            const Icon = item.icon;
                            return (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    className={`flex items-center px-4 py-3 text-sm font-bold rounded-2xl transition-all duration-200 group ${isActive
                                        ? 'bg-primary text-white shadow-lg shadow-primary/20'
                                        : 'text-neutral-400 hover:bg-neutral-50 hover:text-neutral-900'
                                        }`}
                                >
                                    <Icon size={18} className={`mr-3 transition-colors ${isActive ? 'text-white' : 'text-neutral-300 group-hover:text-primary'}`} />
                                    {item.name}
                                </Link>
                            );
                        })}
                    </nav>

                </div>

                <div className="p-6 border-t border-neutral-50 bg-neutral-50/50">
                    <div className="flex items-center gap-4 mb-6 p-4 rounded-3xl bg-white border border-neutral-100 shadow-sm">
                        <div className="w-10 h-10 rounded-2xl bg-neutral-100 flex items-center justify-center text-neutral-400">
                            <User size={20} />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-neutral-800 truncate leading-none mb-1">{user.name}</p>
                            <p className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider leading-none">{user.role}</p>
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl text-xs font-bold text-neutral-500 hover:text-red-500 hover:bg-red-50 transition-all group"
                    >
                        <LogOut size={16} className="text-neutral-300 group-hover:text-red-400" />
                        Sign Out
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden relative">
                {/* Mobile Header */}
                <header className="lg:hidden h-20 bg-white border-b border-neutral-100 px-6 flex items-center justify-between z-20">
                    <Link to="/" className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-neutral-900 flex items-center justify-center text-white font-bold">K</div>
                        <span className="font-bold text-sm tracking-tight">{user.role} Dashboard</span>
                    </Link>
                    <button onClick={() => setSidebarOpen(true)} className="p-2 -mr-2 text-neutral-500 hover:bg-neutral-50 rounded-xl transition-colors">
                        <Menu size={24} />
                    </button>
                </header>

                <main className="flex-1 overflow-y-auto p-6 sm:p-10 lg:p-12 scroll-smooth bg-neutral-50/30">
                    <div className="max-w-6xl mx-auto">
                        <Outlet />
                    </div>
                </main>
            </div>

            {/* Mobile Sidebar Overlay */}
            {sidebarOpen && (
                <div className="fixed inset-0 z-50 flex lg:hidden animate-fade-in">
                    <div className="fixed inset-0 bg-neutral-900/40 backdrop-blur-sm" onClick={() => setSidebarOpen(false)}></div>
                    <div className="relative w-72 h-full bg-white shadow-2xl flex flex-col animate-slide-right">
                        <div className="p-8 border-b border-neutral-50 flex items-center justify-between">
                            <span className="font-bold tracking-tight text-neutral-800">Menu</span>
                            <button onClick={() => setSidebarOpen(false)} className="p-2 -mr-2 text-neutral-400 hover:text-neutral-900">
                                <X size={24} />
                            </button>
                        </div>
                        <div className="flex-1 px-4 py-8 overflow-y-auto">
                            <nav className="space-y-2">
                                {menuItems.map((item) => {
                                    const isActive = location.pathname === item.path;
                                    const Icon = item.icon;
                                    return (
                                        <Link
                                            key={item.path}
                                            to={item.path}
                                            onClick={() => setSidebarOpen(false)}
                                            className={`flex items-center px-4 py-4 text-sm font-bold rounded-2xl transition-all ${isActive
                                                ? 'bg-primary text-white shadow-lg shadow-primary/20'
                                                : 'text-neutral-500 hover:bg-neutral-50'
                                                }`}
                                        >
                                            <Icon size={20} className="mr-4" />
                                            {item.name}
                                        </Link>
                                    );
                                })}
                            </nav>
                        </div>
                        <div className="p-6 border-t border-neutral-50">
                            <button onClick={() => { handleLogout(); setSidebarOpen(false); }} className="w-full py-4 bg-red-50 text-red-600 rounded-2xl font-bold flex items-center justify-center gap-2">
                                <LogOut size={18} /> Logout
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <style>{`
                .custom-scrollbar::-webkit-scrollbar { width: 4px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: #F3F4F6; border-radius: 10px; }
            `}</style>
        </div>
    );
};

export default DashboardLayout;
