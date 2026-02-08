import React, { useState, useEffect } from 'react';
import { Users, ShoppingBag, TrendingUp, DollarSign, Activity, ShieldCheck, Globe, Zap, ArrowRight, Package, Box, UserPlus, Heart } from 'lucide-react';
import { apiService } from '../../services/apiService';
import { Link } from 'react-router-dom';

const AdminDashboard = () => {
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalProducts: 0,
        totalOrders: 0,
        revenue: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadDashboardData = async () => {
            setLoading(true);
            try {
                const [users, products, orders] = await Promise.all([
                    apiService.getAllUsers().catch(() => ({ data: [] })),
                    apiService.getAllProducts().catch(() => ({ data: [] })),
                    apiService.getAllOrdersForAdmin().catch(() => ({ data: [] }))
                ]);

                setStats({
                    totalUsers: users.data?.length || 0,
                    totalProducts: products.data?.length || 0,
                    totalOrders: orders.data?.length || 0,
                    revenue: orders.data?.reduce((sum, o) => sum + (o.totalAmount || 0), 0) || 0
                });
            } catch (e) {
                console.error("Admin source failure", e);
            }
            setLoading(false);
        };
        loadDashboardData();
    }, []);

    if (loading) return (
        <div className="min-h-[60vh] flex flex-col items-center justify-center">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-neutral-400 font-bold uppercase tracking-widest text-[10px]">Loading Administrative Control...</p>
        </div>
    );

    return (
        <div className="space-y-10 text-left max-w-6xl mx-auto py-6 font-sans">
            {/* --- ADMIN HEADER --- */}
            <div className="bg-white rounded-[2.5rem] p-10 md:p-12 shadow-xl border border-neutral-100 flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -mr-32 -mt-32"></div>
                <div>
                    <div className="flex items-center gap-2 mb-3">
                        <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse"></div>
                        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-blue-600">Enterprise Node Active</span>
                    </div>
                    <h1 className="text-3xl font-bold text-neutral-900 tracking-tight">System Control Panel</h1>
                    <p className="text-neutral-500 mt-1 font-medium">Global infrastructure oversight for KumbhConnect.</p>
                </div>
                <div className="flex gap-4">
                    <button className="bg-neutral-900 text-white px-6 py-3 rounded-2xl flex items-center gap-2 text-xs font-bold uppercase tracking-widest hover:bg-primary transition-all shadow-lg active:scale-95">
                        <Zap size={16} /> Run Audit
                    </button>
                </div>
            </div>

            {/* --- CORE METRICS --- */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: 'Total Registrations', val: stats.totalUsers, icon: UserPlus, color: 'text-blue-600', bg: 'bg-blue-50' },
                    { label: 'Market Inventory', val: stats.totalProducts, icon: Box, color: 'text-indigo-600', bg: 'bg-indigo-50' },
                    { label: 'Platform Orders', val: stats.totalOrders, icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                    { label: 'Gross Revenue', val: `₹${stats.revenue.toLocaleString()}`, icon: DollarSign, color: 'text-orange-600', bg: 'bg-orange-50' }
                ].map((s, i) => (
                    <div key={i} className="bg-white rounded-[2rem] p-8 border border-neutral-100 shadow-sm transition-all hover:shadow-lg hover:-translate-y-1 group">
                        <div className={`w-14 h-14 ${s.bg} ${s.color} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-sm`}>
                            <s.icon size={24} />
                        </div>
                        <p className="text-[10px] font-bold uppercase text-neutral-400 tracking-[0.2em] mb-1">{s.label}</p>
                        <h2 className="text-3xl font-bold text-neutral-900">{s.val}</h2>
                    </div>
                ))}
            </div>

            <div className="grid lg:grid-cols-3 gap-10">
                {/* --- MANAGEMENT MODULES --- */}
                <div className="lg:col-span-2 space-y-6">
                    <h2 className="text-xl font-bold text-neutral-800 tracking-tight">Resource Management</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {[
                            { title: 'Marketplace', desc: 'Add/Edit items & stock levels', icon: ShoppingBag, link: '/dashboard/admin/products', color: 'bg-blue-50' },
                            { title: 'Fulfillment', desc: 'Manage processed orders', icon: Package, link: '/dashboard/admin/orders', color: 'bg-emerald-50' },
                            { title: 'Donation Registry', desc: 'View all sacred contributions', icon: Heart, link: '/dashboard/admin/donations', color: 'bg-pink-50' },
                            { title: 'Network Logs', desc: 'Server health & error reports', icon: Globe, link: '#', color: 'bg-indigo-50' }
                        ].map((act, i) => (
                            <Link to={act.link} key={i} className="bg-white border border-neutral-100 p-8 rounded-[2.5rem] shadow-sm hover:shadow-xl transition-all group flex items-start gap-6 relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-24 h-24 bg-primary/2 hidden group-hover:block rounded-full -mr-12 -mt-12 transition-all"></div>
                                <div className={`w-14 h-14 ${act.color} text-neutral-400 group-hover:bg-primary group-hover:text-white rounded-2xl flex items-center justify-center transition-all shadow-sm`}>
                                    <act.icon size={24} />
                                </div>
                                <div className="flex-1">
                                    <h4 className="font-bold text-neutral-800 mb-1 group-hover:text-primary transition-colors">{act.title}</h4>
                                    <p className="text-xs text-neutral-500 font-medium leading-relaxed">{act.desc}</p>
                                </div>
                                <ArrowRight className="text-neutral-200 group-hover:text-primary group-hover:translate-x-1 transition-all" size={20} />
                            </Link>
                        ))}
                    </div>
                </div>

                {/* --- HARDWARE TELEMETRY --- */}
                <div className="space-y-6">
                    <h2 className="text-xl font-bold text-neutral-800 tracking-tight">Security & Health</h2>
                    <div className="bg-neutral-900 rounded-[2.5rem] p-10 text-white relative overflow-hidden shadow-2xl group min-h-[400px]">
                        <Activity size={120} className="absolute -right-8 -bottom-8 opacity-[0.03] group-hover:animate-pulse transition-all" />
                        <div className="space-y-8 relative z-10">
                            {[
                                { label: 'API Gateway', status: 'Optimal', color: 'text-emerald-400' },
                                { label: 'Storage Node', status: 'Healthy', color: 'text-blue-400' },
                                { label: 'Auth Token', status: 'Secured', color: 'text-primary' }
                            ].map((st, i) => (
                                <div key={i} className="border-b border-white/5 pb-8 last:border-0 last:pb-0">
                                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-500 mb-2">{st.label}</p>
                                    <div className="flex items-center justify-between">
                                        <p className="text-xl font-bold">{st.status}</p>
                                        <ShieldCheck size={18} className={st.color} />
                                    </div>
                                </div>
                            ))}
                            <div className="pt-4">
                                <p className="text-[9px] font-black uppercase tracking-widest text-neutral-700 text-center mb-0">System Version 1.2.4-stable</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
