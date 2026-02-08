import React, { useState, useEffect } from 'react';
import {
    AlertTriangle,
    Bell,
    Activity,
    CheckCircle,
    Clock,
    User,
    MapPin,
    ArrowRight,
    Shield,
    Radio,
    Terminal
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiService } from '../../services/apiService';

const AuthorityDashboard = () => {
    const [sosRequests, setSosRequests] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 10000);
        return () => clearInterval(interval);
    }, []);

    const fetchData = async () => {
        try {
            const sosResult = await apiService.getAllSOS();
            if (sosResult.success && Array.isArray(sosResult.data)) {
                setSosRequests(sosResult.data);
            }
        } catch (e) {
            console.error("SOS Fetch Failure", e);
        }
        setLoading(false);
    };

    const stats = {
        open: sosRequests.filter(r => r.status === 'OPEN').length,
        inProgress: sosRequests.filter(r => r.status === 'IN_PROGRESS').length,
        resolved: sosRequests.filter(r => r.status === 'RESOLVED').length
    };

    if (loading) return (
        <div className="min-h-[60vh] flex flex-col items-center justify-center">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-neutral-400 font-bold uppercase tracking-widest text-[10px]">Authorizing Command Interface...</p>
        </div>
    );

    return (
        <div className="space-y-10 text-left max-w-6xl mx-auto py-6 font-sans">
            {/* --- COMMAND HEADER --- */}
            <div className="bg-white rounded-[2.5rem] p-10 md:p-12 shadow-xl border border-neutral-100 flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -mr-32 -mt-32"></div>
                <div>
                    <div className="flex items-center gap-2 mb-3">
                        <div className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse shadow-lg shadow-emerald-500/50"></div>
                        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-600">Operations Online</span>
                    </div>
                    <h1 className="text-3xl font-bold text-neutral-900 tracking-tight">Force Command Center</h1>
                    <p className="text-neutral-500 mt-1 font-medium">Secured oversight for Nashik Civil & Security services.</p>
                </div>
                <div className="flex gap-4">
                    <div className="text-center px-8 border-r border-neutral-100">
                        <p className="text-3xl font-bold text-red-600">{stats.open}</p>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Critical</p>
                    </div>
                    <div className="text-center px-4">
                        <p className="text-3xl font-bold text-neutral-800">{stats.inProgress + stats.resolved}</p>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Daily Log</p>
                    </div>
                </div>
            </div>

            {/* --- ACTION TILES --- */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <Link to="/dashboard/authority/sos" className="group bg-white p-10 rounded-[3rem] border border-neutral-100 shadow-sm hover:shadow-xl transition-all relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-10 opacity-[0.03] group-hover:opacity-10 transition-opacity">
                        <AlertTriangle size={120} />
                    </div>
                    <div className="flex items-start justify-between mb-8">
                        <div className="w-16 h-16 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center shadow-lg shadow-red-100 group-hover:scale-110 transition-transform">
                            <Shield size={32} />
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-red-400 opacity-60">Module SOS-1</span>
                    </div>
                    <h3 className="text-2xl font-bold text-neutral-800 mb-2">SOS Command</h3>
                    <p className="text-neutral-500 font-medium text-sm leading-relaxed mb-8">Real-time distress signals and personnel dispatch management.</p>
                    <div className="flex items-center gap-2 text-red-500 font-bold text-xs uppercase tracking-widest">
                        Dispatch Units <ArrowRight size={16} className="group-hover:translate-x-2 transition-transform" />
                    </div>
                </Link>

                <Link to="/dashboard/authority/notifications" className="group bg-white p-10 rounded-[3rem] border border-neutral-100 shadow-sm hover:shadow-xl transition-all relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-10 opacity-[0.03] group-hover:opacity-10 transition-opacity">
                        <Bell size={120} />
                    </div>
                    <div className="flex items-start justify-between mb-8">
                        <div className="w-16 h-16 bg-primary text-white rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20 group-hover:scale-110 transition-transform">
                            <Radio size={32} />
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary-light opacity-60">Module BC-2</span>
                    </div>
                    <h3 className="text-2xl font-bold text-neutral-800 mb-2">Broadcast Center</h3>
                    <p className="text-neutral-500 font-medium text-sm leading-relaxed mb-8">Issue high-priority announcements and civil safety notices across all sectors.</p>
                    <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-widest">
                        Initialize Feed <ArrowRight size={16} className="group-hover:translate-x-2 transition-transform" />
                    </div>
                </Link>
            </div>

            <div className="grid lg:grid-cols-3 gap-10">
                {/* --- LIVE ALERTS FEED --- */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold text-neutral-800 tracking-tight">Active Signal Log</h2>
                        <span className="text-[9px] font-black uppercase text-neutral-300 tracking-widest flex items-center gap-1"><Clock size={12} /> Auto Refreshing</span>
                    </div>
                    <div className="space-y-4">
                        {sosRequests.filter(r => r.status === 'OPEN').slice(0, 5).map((r, i) => (
                            <div key={i} className="bg-white p-6 rounded-[2rem] border border-neutral-100 shadow-sm flex items-center justify-between transition-all hover:border-red-500/20 group">
                                <div className="flex items-center gap-6">
                                    <div className="w-12 h-12 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center group-hover:scale-95 transition-transform">
                                        <AlertTriangle size={24} />
                                    </div>
                                    <div className="text-left">
                                        <div className="flex items-center gap-3">
                                            <h4 className="font-bold text-neutral-800 text-sm tracking-tight">{r.emergencyType}</h4>
                                            <span className="text-[8px] font-black uppercase tracking-widest px-2 py-0.5 bg-red-600/10 text-red-600 rounded">Alert</span>
                                        </div>
                                        <div className="flex items-center gap-3 mt-1 text-[10px] font-bold mb-1">
                                            <span className="text-neutral-500 flex items-center gap-1 pr-3 border-r border-neutral-100"><User size={12} className="text-neutral-300" /> {r.userName}</span>
                                            <span className="text-neutral-500 flex items-center gap-1"><MapPin size={12} className="text-red-400" /> {r.locationText || 'Sector Unknown'}</span>
                                        </div>
                                    </div>
                                </div>
                                <Link to="/dashboard/authority/sos" className="p-3 bg-neutral-900 text-white rounded-xl hover:bg-red-600 transition-colors">
                                    <CheckCircle size={18} />
                                </Link>
                            </div>
                        ))}
                        {sosRequests.filter(r => r.status === 'OPEN').length === 0 && (
                            <div className="py-20 text-center bg-white border border-dashed border-neutral-200 rounded-[2.5rem] opacity-40">
                                <Shield size={48} className="mx-auto mb-4" />
                                <p className="text-[10px] font-black uppercase tracking-[0.2em]">Signal status normal across all sectors</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* --- SYSTEM TELEMETRY --- */}
                <div className="space-y-6">
                    <h2 className="text-xl font-bold text-neutral-800 tracking-tight">Telemetry</h2>
                    <div className="bg-neutral-900 rounded-[2.5rem] p-8 text-white relative overflow-hidden group">
                        <Terminal size={100} className="absolute -right-8 -bottom-8 opacity-[0.03] group-hover:rotate-12 transition-transform" />
                        <div className="space-y-8 relative z-10">
                            {[
                                { label: 'Backend Pulse', status: 'Online', val: '99.9%', color: 'text-emerald-400' },
                                { label: 'Personnel Sync', status: 'Active', val: '4,892', color: 'text-blue-400' },
                                { label: 'DB Latency', status: 'Syncing', val: '24ms', color: 'text-primary' }
                            ].map((m, i) => (
                                <div key={i} className="border-b border-white/5 pb-6 last:border-0 last:pb-0">
                                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-500 mb-2">{m.label}</p>
                                    <div className="flex items-center justify-between">
                                        <p className="text-lg font-bold">{m.val}</p>
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded border border-white/10 ${m.color}`}>{m.status}</span>
                                    </div>
                                </div>
                            ))}
                            <button className="w-full bg-white/5 hover:bg-white/10 text-neutral-400 py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all">Download Metrics Log</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AuthorityDashboard;
