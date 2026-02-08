import React, { useState, useEffect, useCallback } from 'react';
import { apiService } from '../../services/apiService';
import { useAuth } from '../../context/AuthContext';
import { AlertTriangle, MapPin, History, Radio, ShieldAlert, Navigation, Clock, CheckCircle, ChevronRight, Send } from 'lucide-react';

const DevoteeSOS = () => {
    const { user } = useAuth();
    const [sosHistory, setSosHistory] = useState([]);
    const [formData, setFormData] = useState({
        emergencyType: 'Medical Emergency',
        description: '',
        locationText: '',
    });
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);
    const [loadingHistory, setLoadingHistory] = useState(true);
    const [locationCoords, setLocationCoords] = useState(null);

    const userId = user?.userId;

    const fetchSOSHistory = useCallback(async () => {
        if (!userId) return;
        setLoadingHistory(true);
        try {
            const result = await apiService.getSOSByUser(userId);
            if (result.success && result.data) {
                setSosHistory(result.data.reverse()); // Show newest first
            }
        } catch (e) {
            console.error("SOS History fetch failed", e);
        }
        setLoadingHistory(false);
    }, [userId]);

    useEffect(() => {
        fetchSOSHistory();
    }, [fetchSOSHistory]);

    const handleGetLocation = () => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition((position) => {
                const { latitude, longitude } = position.coords;
                setLocationCoords({ lat: latitude, lng: longitude });
                setFormData(prev => ({ ...prev, locationText: `GPS: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}` }));
            }, (error) => {
                alert("Please enable location services or type manually.");
            });
        } else {
            alert("Geolocation is not supported by your browser.");
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);

        // Ensure userId is a number
        let userIdNum = user && typeof user.userId === 'string' ? parseInt(user.userId) : user.userId;
        if (!userIdNum || isNaN(userIdNum)) {
            alert('Invalid user ID. Please re-login.');
            setSubmitting(false);
            return;
        }

        const sosData = {
            userId: userIdNum,
            emergencyType: formData.emergencyType,
            issueType: formData.description,
            locationText: formData.locationText,
            googleMapLink: locationCoords ? `https://www.google.com/maps?q=${locationCoords.lat},${locationCoords.lng}` : ''
        };

        console.log('📍 Sending SOS request:', sosData);
        const result = await apiService.createSOS(sosData);

        if (result.success) {
            setSuccess(true);
            setFormData({ emergencyType: 'Medical Emergency', description: '', locationText: '' });
            fetchSOSHistory();
            setTimeout(() => setSuccess(false), 5000);
        } else {
            alert('Failed to transmit signal. Please try again.');
        }
        setSubmitting(false);
    };

    return (
        <div className="bg-neutral-50 min-h-screen pb-20 font-sans text-neutral-900">
            {/* --- HEADER --- */}
            <div className="bg-white border-b border-neutral-100 py-12 px-6">
                <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="text-center md:text-left">
                        <div className="flex items-center gap-2 mb-3 justify-center md:justify-start">
                            <div className="w-2 h-2 bg-red-500 rounded-full animate-ping"></div>
                            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-red-500">Live Priority Network</span>
                        </div>
                        <h1 className="text-4xl font-bold tracking-tight text-neutral-900">Emergency Relief</h1>
                        <p className="text-neutral-500 mt-2 font-medium max-w-md">One-touch emergency dispatch for any critical situation in the Nashik sectors.</p>
                    </div>
                    <div className="bg-red-50 p-6 rounded-3xl border border-red-100 flex items-center gap-4">
                        <div className="w-12 h-12 bg-red-500 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-red-200">
                            <Clock size={24} />
                        </div>
                        <div>
                            <p className="text-[10px] font-bold uppercase tracking-widest text-red-600 mb-0.5">Average Response</p>
                            <p className="text-2xl font-bold text-red-900">4.5 <span className="text-sm font-medium">Minutes</span></p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-6 -mt-8">
                <div className="grid lg:grid-cols-12 gap-8">

                    {/* --- MAIN SOS FORM --- */}
                    <div className="lg:col-span-12 xl:col-span-7">
                        <div className="bg-white rounded-[2.5rem] p-8 md:p-10 shadow-xl border border-neutral-100 overflow-hidden relative">
                            {success && (
                                <div className="absolute inset-0 bg-green-500/95 backdrop-blur-sm z-50 flex items-center justify-center text-white text-center p-10 animate-fade-in">
                                    <div className="max-w-xs">
                                        <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-6">
                                            <CheckCircle size={48} />
                                        </div>
                                        <h2 className="text-2xl font-bold mb-2 uppercase tracking-tight">Signal Transmitted</h2>
                                        <p className="font-medium opacity-90">First responders have shared your coordinates. Stay where you are.</p>
                                        <button onClick={() => setSuccess(false)} className="mt-8 px-6 py-2 bg-white text-green-600 rounded-xl font-bold text-xs uppercase tracking-widest">Acknowledge</button>
                                    </div>
                                </div>
                            )}

                            <h2 className="text-xl font-bold mb-8 flex items-center gap-2">
                                <AlertTriangle className="text-red-500" size={24} /> Instant SOS Request
                            </h2>

                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="grid md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-neutral-500 ml-1">Emergency Category</label>
                                        <select
                                            className="w-full bg-neutral-50 border border-neutral-200 rounded-2xl p-4 font-bold text-neutral-800 focus:border-red-500/30 outline-none appearance-none cursor-pointer"
                                            value={formData.emergencyType}
                                            onChange={(e) => setFormData({ ...formData, emergencyType: e.target.value })}
                                        >
                                            <option>Medical Emergency</option>
                                            <option>Lost Child</option>
                                            <option>Security Threat</option>
                                            <option>Fire Incident</option>
                                            <option>Other / Immediate Help</option>
                                        </select>
                                    </div>

                                    <div className="space-y-2 text-left">
                                        <label className="text-xs font-bold text-neutral-500 ml-1">Current Sector / Location</label>
                                        <div className="flex gap-2">
                                            <div className="relative flex-1">
                                                <input
                                                    required
                                                    className="w-full bg-neutral-50 border border-neutral-200 rounded-2xl p-4 pl-12 font-bold focus:border-red-500/30 outline-none"
                                                    placeholder="e.g. Gate 1, Ram Ghat"
                                                    value={formData.locationText}
                                                    onChange={(e) => setFormData({ ...formData, locationText: e.target.value })}
                                                />
                                                <MapPin className="absolute left-4 top-4 text-red-500" size={18} />
                                            </div>
                                            <button
                                                type="button"
                                                onClick={handleGetLocation}
                                                className="bg-neutral-800 text-white p-4 rounded-2xl hover:bg-black transition-colors"
                                                title="Get Current GPS"
                                            >
                                                <Navigation size={20} />
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-2 text-left">
                                    <label className="text-xs font-bold text-neutral-500 ml-1">Situation Description</label>
                                    <textarea
                                        required
                                        className="w-full bg-neutral-50 border border-neutral-200 rounded-2xl p-5 font-bold h-32 focus:border-red-500/30 outline-none resize-none"
                                        placeholder="Tell us what's happening..."
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    ></textarea>
                                </div>

                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-5 rounded-2xl shadow-xl shadow-red-200 transition-all flex items-center justify-center gap-3 relative overflow-hidden group"
                                >
                                    {submitting ? (
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    ) : (
                                        <>
                                            <Radio className="animate-pulse" size={20} />
                                            TRANSMIT SIGNAL
                                        </>
                                    )}
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* --- HISTORY LOG --- */}
                    <div className="lg:col-span-12 xl:col-span-5">
                        <div className="bg-white rounded-[2.5rem] p-8 md:p-10 shadow-xl border border-neutral-100 flex flex-col h-full">
                            <h2 className="text-xl font-bold mb-8 flex items-center gap-2">
                                <History className="text-neutral-400" size={24} /> Log History
                            </h2>

                            {loadingHistory ? (
                                <div className="flex-1 flex flex-col items-center justify-center opacity-30">
                                    <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mb-3"></div>
                                    <p className="text-[10px] font-bold uppercase tracking-widest">Retrieving logs...</p>
                                </div>
                            ) : sosHistory.length === 0 ? (
                                <div className="flex-1 flex flex-col items-center justify-center text-center p-6 opacity-30">
                                    <ShieldAlert size={40} className="mb-4" />
                                    <p className="text-sm font-medium">No previous SOS records found on your device.</p>
                                </div>
                            ) : (
                                <div className="space-y-4 flex-1 overflow-y-auto pr-2 custom-scrollbar">
                                    {sosHistory.map((s, i) => (
                                        <div key={i} className="p-5 rounded-2xl bg-neutral-50 border border-neutral-100 hover:border-red-100 transition-all">
                                            <div className="flex justify-between items-start mb-3">
                                                <h4 className="font-bold text-neutral-800 text-sm truncate pr-2">{s.emergencyType}</h4>
                                                <span className={`text-[8px] font-bold tracking-widest uppercase px-2 py-0.5 rounded-full ${s.status === 'RESOLVED' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                                                    }`}>
                                                    {s.status}
                                                </span>
                                            </div>
                                            <p className="text-[10px] text-neutral-500 line-clamp-2 leading-relaxed mb-3">{s.description}</p>
                                            <div className="flex items-center justify-between text-[10px] font-bold text-neutral-300 uppercase tracking-wider pt-3 border-t border-neutral-200/50">
                                                <span className="flex items-center gap-1"><MapPin size={10} /> {s.locationText}</span>
                                                <span className="flex items-center gap-1"><Clock size={10} /> {new Date(s.timestamp || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
                .custom-scrollbar::-webkit-scrollbar { width: 4px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: #E5E7EB; border-radius: 10px; }
            `}</style>
        </div>
    );
};

export default DevoteeSOS;
