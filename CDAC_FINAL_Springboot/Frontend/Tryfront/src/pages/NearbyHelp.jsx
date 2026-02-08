import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    MapPin,
    Navigation,
    Cross,
    HelpCircle,
    Building,
    ChevronLeft,
    ArrowRight,
    Map as MapIcon,
    Loader2
} from 'lucide-react';
import apiService from '../services/apiService';

const NearbyHelp = () => {
    const [locations, setLocations] = useState([]);
    const [type, setType] = useState('HOSPITAL');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [userLocation, setUserLocation] = useState(null);

    const categories = [
        { id: 'HOSPITAL', label: 'Hospitals', icon: Cross, color: 'text-red-500', bg: 'bg-red-50' },
        { id: 'HELP_CENTER', label: 'Help Centers', icon: HelpCircle, color: 'text-blue-500', bg: 'bg-blue-50' },
        { id: 'HOTEL', label: 'Hotels/Stay', icon: Building, color: 'text-orange-500', bg: 'bg-orange-50' }
    ];

    const fetchNearby = async (lat, lng, searchType) => {
        setLoading(true);
        setError('');
        const result = await apiService.getNearbyLocations(lat, lng, searchType);
        if (result.success) {
            setLocations(result.data);
        } else {
            setError(result.message);
        }
        setLoading(false);
    };

    const getLocation = () => {
        if (!navigator.geolocation) {
            setError("Geolocation is not supported by your browser");
            return;
        }

        setLoading(true);
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                setUserLocation({ lat: latitude, lng: longitude });
                fetchNearby(latitude, longitude, type);
            },
            (err) => {
                setLoading(false);
                setError("Please enable location access to find nearby help.");
            }
        );
    };

    useEffect(() => {
        getLocation();
    }, []);

    const handleTypeChange = (newType) => {
        setType(newType);
        if (userLocation) {
            fetchNearby(userLocation.lat, userLocation.lng, newType);
        }
    };

    return (
        <div className="min-h-screen bg-neutral-50 font-sans text-neutral-900">
            {/* Header */}
            <header className="bg-white border-b border-neutral-100 px-6 py-6 sticky top-0 z-30 backdrop-blur-md bg-white/80">
                <div className="max-w-6xl mx-auto flex items-center justify-between">
                    <Link to="/" className="flex items-center gap-2 text-neutral-400 hover:text-primary transition-colors group">
                        <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
                        <span className="font-bold text-sm">Back to Home</span>
                    </Link>
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-bold">K</div>
                        <span className="font-black tracking-tight text-neutral-800">Nearby Help</span>
                    </div>
                </div>
            </header>

            <main className="max-w-4xl mx-auto px-6 py-12">
                {/* Hero Section */}
                <div className="text-center mb-16">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-primary/10 text-primary rounded-full text-[10px] font-black uppercase tracking-widest mb-6 border border-primary/20">
                        <Navigation size={12} className="animate-pulse" /> Live Assistance
                    </div>
                    <h1 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight">Help is Around You</h1>
                    <p className="text-neutral-500 font-medium max-w-xl mx-auto">
                        Find the nearest medical facilities, assistance booths, and accommodations at Maha Kumbh 2025 using real-time GPS coordinates.
                    </p>
                </div>

                {/* Category Switcher */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
                    {categories.map((cat) => {
                        const Icon = cat.icon;
                        const isActive = type === cat.id;
                        return (
                            <button
                                key={cat.id}
                                onClick={() => handleTypeChange(cat.id)}
                                className={`flex items-center gap-4 p-6 rounded-[2rem] border transition-all duration-300 ${isActive
                                    ? 'bg-neutral-900 text-white border-neutral-900 shadow-xl shadow-neutral-900/10 -translate-y-1'
                                    : 'bg-white text-neutral-500 border-neutral-100 hover:border-primary/30 hover:shadow-lg'
                                    }`}
                            >
                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${isActive ? 'bg-white/10 text-white' : `${cat.bg} ${cat.color}`
                                    }`}>
                                    <Icon size={24} />
                                </div>
                                <span className="font-bold tracking-tight">{cat.label}</span>
                                {isActive && <ArrowRight size={16} className="ml-auto opacity-40" />}
                            </button>
                        );
                    })}
                </div>

                {/* Status/Error Messages */}
                {error && (
                    <div className="bg-red-50 border border-red-100 text-red-600 p-6 rounded-[2rem] flex flex-col items-center gap-4 mb-12">
                        <p className="font-bold text-center">{error}</p>
                        <button
                            onClick={getLocation}
                            className="px-6 py-2 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700 transition-colors"
                        >
                            Retry Location Access
                        </button>
                    </div>
                )}

                {/* Results Section */}
                <div className="space-y-6">
                    <div className="flex items-center justify-between mb-8">
                        <h2 className="text-xl font-bold text-neutral-800 tracking-tight">Nearest 5 Results</h2>
                        {userLocation && (
                            <div className="flex items-center gap-2 text-neutral-400">
                                <MapPin size={14} className="text-primary" />
                                <span className="text-[10px] font-bold uppercase tracking-widest leading-none">
                                    GPS Enabled
                                </span>
                            </div>
                        )}
                    </div>

                    {loading ? (
                        <div className="py-24 flex flex-col items-center justify-center gap-4">
                            <div className="relative">
                                <div className="w-16 h-16 border-4 border-primary/20 rounded-full"></div>
                                <div className="absolute inset-0 w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                            </div>
                            <p className="text-neutral-400 font-bold uppercase tracking-widest text-[10px]">Scanning spiritual grid...</p>
                        </div>
                    ) : locations.length > 0 ? (
                        <div className="grid gap-6">
                            {locations.map((loc, index) => (
                                <div
                                    key={index}
                                    className="bg-white p-8 rounded-[2.5rem] border border-neutral-100 shadow-sm hover:shadow-xl transition-all duration-500 group flex flex-col md:flex-row md:items-center gap-8 relative overflow-hidden"
                                >
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform"></div>

                                    {/* Distance Badge */}
                                    <div className="flex-shrink-0 flex flex-col items-center justify-center w-24 h-24 bg-neutral-50 rounded-3xl border border-neutral-100">
                                        <span className="text-2xl font-black text-neutral-800 tracking-tighter">
                                            {loc.distance ? loc.distance.toFixed(1) : index + 1}
                                        </span>
                                        <span className="text-[9px] font-black uppercase text-neutral-400 tracking-widest mt-1">
                                            {loc.distance ? 'KM Away' : 'Distance'}
                                        </span>
                                    </div>

                                    <div className="flex-1 text-left relative z-10">
                                        <h3 className="text-2xl font-bold mb-2 tracking-tight text-neutral-900 group-hover:text-primary transition-colors leading-none">
                                            {loc.name || "Sacred Entity"}
                                        </h3>
                                        <div className="flex items-center gap-2 text-neutral-400 mb-4">
                                            <MapPin size={14} />
                                            <p className="text-sm font-medium">{loc.address || "Kumbh Area, Sector 7"}</p>
                                        </div>
                                        <div className="flex flex-wrap gap-4">
                                            <div className="px-4 py-1.5 bg-neutral-50 rounded-full text-[10px] font-black uppercase tracking-widest text-neutral-400">
                                                Status: Open 24/7
                                            </div>
                                            <div className="px-4 py-1.5 bg-neutral-50 rounded-full text-[10px] font-black uppercase tracking-widest text-neutral-400">
                                                ID: {loc.id || 'NASHIK-2025'}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex-shrink-0 relative z-10">
                                        <a
                                            href={`https://www.google.com/maps/dir/?api=1&destination=${loc.latitude},${loc.longitude}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="w-full md:w-auto h-16 px-8 bg-neutral-900 text-white rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-primary transition-all shadow-lg active:scale-95 group/btn"
                                        >
                                            <MapIcon size={20} className="group-hover/btn:rotate-12 transition-transform" />
                                            <span>Navigate</span>
                                        </a>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : !loading && !error && (
                        <div className="py-20 text-center bg-white rounded-[3rem] border border-dashed border-neutral-200">
                            <div className="text-6xl mb-6 grayscale opacity-20">📍</div>
                            <h3 className="text-xl font-bold text-neutral-400 mb-2">No locations found nearby</h3>
                            <p className="text-sm text-neutral-400 font-medium">Try switching categories or check location permissions.</p>
                        </div>
                    )}
                </div>

                {/* Footer Note */}
                <div className="mt-20 text-center bg-neutral-900 rounded-[3rem] p-12 text-white overflow-hidden relative group">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full -mr-32 -mt-32 transition-transform group-hover:scale-110"></div>
                    <div className="relative z-10">
                        <Loader2 className="mx-auto mb-6 text-primary animate-spin" size={32} />
                        <h3 className="text-2xl font-bold mb-4">Emergency Support?</h3>
                        <p className="text-neutral-400 font-medium mb-8 max-w-sm mx-auto leading-relaxed">
                            If you are in immediate danger, please use our 1-click SOS feature for instant police and rescue dispatch.
                        </p>
                        <Link to="/login" className="inline-flex items-center justify-center gap-3 px-10 py-4 bg-primary text-white rounded-2xl font-black uppercase tracking-[0.2em] shadow-2xl shadow-primary/20 hover:-translate-y-1 transition-all">
                            Trigger SOS <ArrowRight size={20} />
                        </Link>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default NearbyHelp;
