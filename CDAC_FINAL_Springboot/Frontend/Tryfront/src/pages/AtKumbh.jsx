import React from 'react';
import { MapPin, Navigation, Info, Clock, Cloud, Droplets, Users, ShieldAlert, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const AtKumbh = () => {
    return (
        <div className="bg-neutral-50 min-h-screen pb-24 font-sans text-neutral-900">
            {/* --- CLEAN HEADER --- */}
            <div className="bg-white border-b border-neutral-100 py-16 px-6 relative overflow-hidden">
                <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
                    <div className="text-center md:text-left">
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 text-primary rounded-full text-[10px] font-bold uppercase tracking-widest mb-4">Live Telemetry</div>
                        <h1 className="text-4xl font-bold tracking-tight text-neutral-900 mb-4">At the Mahakumbh</h1>
                        <p className="text-neutral-500 font-medium max-w-xl mx-auto md:mx-0 leading-relaxed">Your real-time lens into the Nashik spiritual epicenter. Monitoring Ghat status, weather, and pilgrim density.</p>
                    </div>
                    <div className="flex gap-4">
                        <div className="bg-emerald-50 p-6 rounded-[2.5rem] border border-emerald-100 text-center min-w-[140px]">
                            <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest mb-1">Sector 1 Status</p>
                            <p className="text-2xl font-bold text-emerald-800 tracking-tight">OPTIMAL</p>
                        </div>
                    </div>
                </div>
                <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl -mr-48 -mt-48"></div>
            </div>

            <div className="max-w-6xl mx-auto px-6 -mt-10 relative z-20">
                {/* --- LIVE STATUS CARDS --- */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                    {[
                        { label: 'Crowd Density', val: 'Healthy', icon: Users, color: 'text-emerald-500', bg: 'bg-emerald-50', sub: 'Safe to visit Ghats' },
                        { label: 'Local Temperature', val: '24°C', icon: Cloud, color: 'text-blue-500', bg: 'bg-blue-50', sub: 'Mostly Clear Skies' },
                        { label: 'Next Ganga Aarti', val: '06:45 PM', icon: Clock, color: 'text-orange-500', bg: 'bg-orange-50', sub: 'At Ram Ghat Sector' }
                    ].map((s, i) => (
                        <div key={i} className="bg-white p-8 rounded-[2rem] border border-neutral-100 shadow-xl shadow-neutral-200/50 flex items-center justify-between group hover:shadow-2xl transition-all">
                            <div>
                                <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1">{s.label}</p>
                                <h3 className="text-2xl font-bold text-neutral-900">{s.val}</h3>
                                <p className={`text-[10px] font-bold mt-2 uppercase tracking-wide ${s.color}`}>{s.sub}</p>
                            </div>
                            <div className={`w-12 h-12 ${s.bg} ${s.color} rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                                <s.icon size={24} />
                            </div>
                        </div>
                    ))}
                </div>

                <div className="grid lg:grid-cols-3 gap-10">
                    <div className="lg:col-span-2 space-y-8">
                        {/* --- INTERACTIVE MAP PLACEHOLDER --- */}
                        <div className="bg-white rounded-[3rem] shadow-xl border border-neutral-100 overflow-hidden relative">
                            <div className="p-8 border-b border-neutral-50 flex items-center justify-between">
                                <h2 className="text-xl font-bold text-neutral-800 flex items-center gap-3">
                                    <MapPin className="text-primary" /> Sector Navigation
                                </h2>
                                <button className="text-xs font-bold text-primary hover:underline flex items-center gap-1">Expand View <ArrowUpRight size={14} /></button>
                            </div>
                            <div className="aspect-video bg-neutral-100 flex items-center justify-center relative overflow-hidden grayscale opacity-40">
                                <img src="https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&q=80&w=1200" alt="Map Grid" className="w-full h-full object-cover" />
                                <div className="absolute inset-0 bg-neutral-900/10"></div>
                            </div>
                            <div className="absolute inset-0 flex items-center justify-center p-8 pointer-events-none">
                                <div className="bg-white/90 backdrop-blur-md p-10 rounded-[3rem] shadow-2xl text-center pointer-events-auto border border-white max-w-xs group hover:scale-105 transition-transform">
                                    <Navigation className="mx-auto h-12 w-12 text-primary mb-4 animate-bounce" />
                                    <h4 className="font-bold text-neutral-800 mb-1">Mapping Service</h4>
                                    <p className="text-xs text-neutral-400 font-medium">GPS integration is synchronizing with local towers...</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-8">
                        {/* --- KEY LOCATIONS --- */}
                        <div className="bg-white rounded-[2.5rem] p-8 shadow-xl border border-neutral-100">
                            <h3 className="text-lg font-bold text-neutral-900 mb-6">Vital Points</h3>
                            <div className="space-y-4">
                                {[
                                    { name: 'Triveni Sangam', desc: 'Main Bathing Ghat', icon: Droplets, color: 'text-blue-500', bg: 'bg-blue-50' },
                                    { name: 'Relief Sector 4', desc: 'Main Medical Road', icon: Info, color: 'text-red-500', bg: 'bg-red-50' },
                                    { name: 'Lost & Found', desc: 'Hanuman Mandir North', icon: MapPin, color: 'text-orange-500', bg: 'bg-orange-50' }
                                ].map((loc, i) => (
                                    <div key={i} className="flex items-center gap-4 p-4 rounded-2xl hover:bg-neutral-50 transition-colors border border-transparent hover:border-neutral-100 group cursor-pointer">
                                        <div className={`w-10 h-10 ${loc.bg} ${loc.color} rounded-xl flex items-center justify-center shadow-sm group-hover:scale-95 transition-transform`}>
                                            <loc.icon size={20} />
                                        </div>
                                        <div>
                                            <p className="font-bold text-sm text-neutral-800">{loc.name}</p>
                                            <p className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider">{loc.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* --- EMERGENCY BANNER --- */}
                        <div className="bg-neutral-900 rounded-[2.5rem] p-10 text-white relative overflow-hidden shadow-2xl group">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-3xl group-hover:scale-150 transition-transform"></div>
                            <ShieldAlert size={40} className="mb-6 text-primary" />
                            <h3 className="text-xl font-bold mb-3 tracking-tight">Need Urgent Help?</h3>
                            <p className="text-neutral-400 text-xs font-medium leading-relaxed mb-8">Access our priority SOS network immediately if you feel unsafe or need first aid.</p>
                            <Link to="/dashboard/devotee/sos" className="w-full py-4 bg-white text-neutral-900 rounded-2xl font-bold text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-2 hover:bg-primary hover:text-white transition-all shadow-lg active:scale-95">
                                OPEN SOS PANEL
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AtKumbh;
