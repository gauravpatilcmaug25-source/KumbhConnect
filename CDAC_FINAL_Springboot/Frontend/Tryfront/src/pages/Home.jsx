import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    ShoppingBag,
    ShieldAlert,
    Wifi,
    Heart,
    X,
    CloudSun,
    Droplets,
    Wind,
    Bell,
    Star,
    ArrowRight,
    Navigation
} from 'lucide-react';
import { apiService } from '../services/apiService';
import { useCart } from '../hooks/useCart';

const Home = () => {
    const [featuredProducts, setFeaturedProducts] = useState([]);
    const [visibleNotifications, setVisibleNotifications] = useState([]);
    const [weather, setWeather] = useState(null);
    const { addToCart } = useCart();

    const mapWeatherCode = (code) => {
        const mapping = {
            0: 'Clear Sky',
            1: 'Mainly Clear', 2: 'Partly Cloudy', 3: 'Overcast',
            45: 'Foggy', 48: 'Rime Fog',
            51: 'Light Drizzle', 53: 'Moderate Drizzle', 55: 'Dense Drizzle',
            61: 'Slight Rain', 63: 'Moderate Rain', 65: 'Heavy Rain',
            71: 'Slight Snow', 73: 'Moderate Snow', 75: 'Heavy Snow',
            95: 'Thunderstorm'
        };
        return mapping[code] || 'Clear Sky';
    };

    const fetchWeather = async () => {
        try {
            const res = await fetch('https://api.open-meteo.com/v1/forecast?latitude=20.0022&longitude=73.7858&current_weather=true&hourly=relative_humidity_2m');
            const data = await res.json();
            if (data.current_weather) {
                setWeather({
                    temp: data.current_weather.temperature,
                    wind: data.current_weather.windspeed,
                    status: mapWeatherCode(data.current_weather.weathercode),
                    humidity: data.hourly?.relative_humidity_2m?.[0] || 45
                });
            }
        } catch (e) {
            console.error("Weather fetch failed", e);
        }
    };

    useEffect(() => {
        const fetchData = async () => {
            const productResult = await apiService.getAllProducts();
            if (productResult.success && productResult.data) {
                setFeaturedProducts(productResult.data.slice(0, 4));
            }

            const notifyResult = await apiService.getAllNotifications();
            if (notifyResult.success && Array.isArray(notifyResult.data)) {
                // Show latest 3 - reverse to put newest at top
                const sorted = [...notifyResult.data].reverse();
                setVisibleNotifications(sorted.slice(0, 3));
            }
        };
        fetchData();
        fetchWeather();
    }, []);

    const removeNotification = (id) => {
        setVisibleNotifications(prev => prev.filter(n => n.id !== id));
    };

    return (
        <div className="bg-white min-h-screen relative font-sans text-neutral-900">

            {/* --- NOTIFICATION BLOCK --- */}
            {visibleNotifications.length > 0 && (
                <div className="fixed bottom-6 right-6 z-50 w-80 pointer-events-auto">
                    <div className="bg-white/95 backdrop-blur-sm border border-neutral-200 rounded-[2rem] shadow-2xl overflow-hidden animate-slide-up">
                        <div className="bg-primary px-6 py-4 flex items-center justify-between text-white">
                            <div className="flex items-center gap-2">
                                <Bell size={18} />
                                <span className="text-[10px] font-black uppercase tracking-[0.2em]">Kumbh Live Updates</span>
                            </div>
                            <button
                                onClick={() => setVisibleNotifications([])}
                                className="text-white/60 hover:text-white transition-colors"
                            >
                                <X size={16} />
                            </button>
                        </div>
                        <div className="p-2 space-y-1 max-h-[300px] overflow-y-auto">
                            {visibleNotifications.map((n) => (
                                <div
                                    key={n.id}
                                    className="p-4 hover:bg-neutral-50 rounded-2xl transition-all group relative border-b last:border-0 border-neutral-50"
                                >
                                    <h4 className="font-bold text-sm text-neutral-800 flex items-center justify-between">
                                        {n.title}
                                        <button
                                            onClick={() => removeNotification(n.id)}
                                            className="opacity-0 group-hover:opacity-100 text-neutral-300 hover:text-red-500 transition-all font-bold"
                                        >
                                            <X size={14} />
                                        </button>
                                    </h4>
                                    <p className="text-xs text-neutral-500 mt-1 line-clamp-2 leading-relaxed">{n.description}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* --- HERO SECTION --- */}
            <section className="relative h-[85vh] flex items-center justify-center overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-neutral-900 via-neutral-800 to-neutral-900 flex items-center justify-center">
                    <div className="text-white/10 text-center">
                        <div className="text-8xl font-bold mb-6">🙏</div>
                        <p className="text-4xl font-bold opacity-10">Maha Kumbh Mela 2025</p>
                    </div>
                </div>

                <div className="relative z-10 max-w-5xl mx-auto px-6 text-center text-white">
                    <div className="inline-block px-4 py-1.5 bg-primary/20 backdrop-blur-md rounded-full border border-primary/30 mb-8 animate-fade-in shadow-xl shadow-primary/10">
                        <span className="text-primary-light font-bold text-sm tracking-widest uppercase">Maha Kumbh 2025 • Nashik</span>
                    </div>
                    <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight tracking-tight">
                        Your Spiritual Companion <br /> For The <span className="text-primary italic">Holy Dip</span>
                    </h1>
                    <p className="text-xl text-neutral-300 mb-10 max-w-2xl mx-auto font-medium leading-relaxed">
                        Experience the divinity of Kumbh Mela with total peace of mind. Easy shopping, instant help, and live updates at your fingertips.
                    </p>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                        <Link to="/register" className="btn-primary px-10 py-4 text-lg">
                            Begin Journey
                        </Link>
                        <Link to="/at-kumbh" className="flex items-center gap-2 font-bold text-white hover:text-primary transition-colors group">
                            Explore Sacred Sites <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                        </Link>
                    </div>
                </div>
            </section>

            {/* --- QUICK TELEMETRY --- */}
            <div className="max-w-6xl mx-auto px-6 -mt-16 relative z-20">
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    <div className="md:col-span-2 bg-white/95 backdrop-blur-xl p-8 rounded-3xl shadow-2xl border border-white">
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-2 text-neutral-400">
                                <CloudSun size={18} className="text-primary" />
                                <span className="text-[10px] uppercase font-black tracking-[0.2em]">Sacred Climate</span>
                            </div>
                            <button onClick={fetchWeather} className="text-[8px] font-black uppercase text-primary tracking-widest hover:underline">Refresh</button>
                        </div>
                        {weather ? (
                            <div className="flex items-end justify-between gap-4">
                                <div>
                                    <div className="text-5xl font-bold text-neutral-800 tracking-tighter mb-1">{weather.temp}°</div>
                                    <p className="text-[10px] font-black text-neutral-400 uppercase tracking-widest">{weather.status}</p>
                                </div>
                                <div className="space-y-2 text-right">
                                    <div className="flex items-center justify-end gap-2 text-neutral-500">
                                        <span className="text-[9px] font-bold uppercase tracking-widest">Humidity</span>
                                        <div className="flex items-center gap-1 bg-blue-50 px-2 py-0.5 rounded-full">
                                            <Droplets size={10} className="text-blue-500" />
                                            <span className="text-[10px] font-bold text-blue-700">{weather.humidity}%</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-end gap-2 text-neutral-500">
                                        <span className="text-[9px] font-bold uppercase tracking-widest">Wind</span>
                                        <div className="flex items-center gap-1 bg-emerald-50 px-2 py-0.5 rounded-full">
                                            <Wind size={10} className="text-emerald-500" />
                                            <span className="text-[10px] font-bold text-emerald-700">{weather.wind} km/h</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="h-16 w-full flex items-center justify-center">
                                <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                            </div>
                        )}
                    </div>

                    <div className="md:col-span-3 bg-neutral-900 text-white p-8 rounded-3xl shadow-2xl flex items-center justify-around border border-white/5">
                        <div className="text-center group">
                            <p className="text-3xl font-bold mb-0.5 tracking-tighter group-hover:text-primary transition-colors">10M+</p>
                            <p className="text-[9px] uppercase font-black opacity-40 tracking-[0.2em]">Expected Souls</p>
                        </div>
                        <div className="h-12 w-px bg-white/10"></div>
                        <div className="text-center group">
                            <p className="text-3xl font-bold mb-0.5 tracking-tighter group-hover:text-primary transition-colors">24/7</p>
                            <p className="text-[9px] uppercase font-black opacity-40 tracking-[0.2em]">Safety Guard</p>
                        </div>
                        <div className="h-12 w-px bg-white/10"></div>
                        <div className="text-center group">
                            <p className="text-3xl font-bold mb-0.5 tracking-tighter group-hover:text-primary transition-colors">100%</p>
                            <p className="text-[9px] uppercase font-black opacity-40 tracking-[0.2em]">Authentic items</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* --- SERVICES SECTION --- */}
            <section className="py-32 max-w-6xl mx-auto px-6">
                <div className="flex flex-col md:flex-row items-end justify-between mb-20 gap-6">
                    <div className="max-w-xl text-left">
                        <div className="w-12 h-1 bg-primary mb-6"></div>
                        <h2 className="text-5xl font-bold mb-4 tracking-tight">Services for Your Soul</h2>
                        <p className="text-neutral-500 font-medium text-lg">We bridge the gap between ancient tradition and modern convenience, ensuring your focus remains purely spiritual.</p>
                    </div>
                    <Link to="/products" className="text-primary font-bold flex items-center gap-3 bg-primary/5 px-8 py-4 rounded-2xl hover:bg-primary/10 transition-all group">
                        Browse Sanctuary <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                    </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {[
                        { title: 'Sacred Shop', desc: 'Sourced directly from authentic temples.', icon: ShoppingBag, color: 'primary', link: '/products' },
                        { title: 'Emergency SOS', desc: 'Instant help with GPS tracking.', icon: ShieldAlert, color: 'red-500', link: '/dashboard/devotee/sos' },
                        { title: 'Near Help', desc: 'Find Hospitals & Help centers near you.', icon: Navigation, color: 'secondary', link: '/nearby' },
                        { title: 'Divine Sewa', desc: 'Contribute to the holy pilgrimage.', icon: Heart, color: 'pink-500', link: '/donations' }
                    ].map((s, i) => (
                        <Link to={s.link} key={i} className="bg-white border border-neutral-100 p-10 rounded-[2.5rem] shadow-lg hover:shadow-2xl transition-all duration-500 group flex flex-col items-start text-left">
                            <div className="w-16 h-16 rounded-2xl bg-neutral-50 flex items-center justify-center text-neutral-400 group-hover:bg-primary group-hover:text-white group-hover:rotate-6 transition-all duration-500 mb-8 shadow-sm">
                                <s.icon size={32} />
                            </div>
                            <h3 className="text-2xl font-bold mb-3 tracking-tight">{s.title}</h3>
                            <p className="text-neutral-400 text-sm font-medium leading-relaxed">{s.desc}</p>
                        </Link>
                    ))}
                </div>
            </section>

            {/* --- SACRED ITEMS SECTION --- */}
            <section className="py-32 bg-neutral-50/50">
                <div className="max-w-6xl mx-auto px-6 text-left">
                    <div className="grid lg:grid-cols-2 gap-20 items-center">
                        <div className="relative">
                            <div className="absolute -inset-4 bg-primary/10 rounded-[4rem] blur-2xl"></div>
                            <div className="relative rounded-[3.5rem] overflow-hidden shadow-2xl border-8 border-white bg-gradient-to-br from-primary/10 to-primary/5 p-12 min-h-[400px] flex items-center justify-center">
                                <div className="text-center">
                                    <div className="text-7xl mb-6">🔔</div>
                                    <p className="text-2xl font-bold text-neutral-800 mb-4">Sacred Temple Items</p>
                                    <p className="text-neutral-600 text-lg">Authentic puja items blessed by temple priests, directly sourced from local artisans.</p>
                                </div>
                            </div>
                        </div>
                        <div>
                            <div className="inline-block px-4 py-1.5 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-black uppercase tracking-widest mb-6">Authentic Blessing</div>
                            <h2 className="text-5xl font-bold mb-8 tracking-tight">Temple Blessed Artifacts</h2>
                            <p className="text-lg text-neutral-500 mb-12 font-medium leading-relaxed text-balance">Every item in our shop is sourced from local artisans and blessed by temple priests, ensuring you receive only the most authentic spiritual items.</p>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-12">
                                {featuredProducts.map((p) => (
                                    <div key={p.productId || p.id} className="bg-white p-6 rounded-[2rem] shadow-sm hover:shadow-xl transition-all duration-500 border border-neutral-100 group">
                                        <div className="w-full h-24 rounded-2xl bg-gradient-to-br from-primary/5 to-primary/10 flex items-center justify-center mb-4 border border-neutral-100/50 overflow-hidden">
                                            {p.imageUrl ? (
                                                <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                                            ) : (
                                                <span className="text-4xl">💳</span>
                                            )}
                                        </div>
                                        <h4 className="font-bold text-base text-neutral-800 mb-2 line-clamp-2">{p.name}</h4>
                                        <p className="text-neutral-500 text-xs mb-4 line-clamp-2">Premium quality spiritual item</p>
                                        <div className="flex items-center gap-3">
                                            <p className="text-primary font-bold text-lg">₹{p.price}</p>
                                            <button
                                                onClick={() => addToCart(p)}
                                                className="ml-auto w-10 h-10 rounded-full bg-neutral-900 text-white flex items-center justify-center hover:bg-primary transition-colors shadow-lg active:scale-90"
                                            >
                                                <ShoppingBag size={16} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <Link to="/products" className="btn-primary w-full sm:w-auto px-12 py-5 shadow-2xl shadow-primary/30">
                                View Full Collection
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* --- SPIRITUAL QUOTE --- */}
            <section className="py-40 text-center bg-white">
                <div className="max-w-4xl mx-auto px-6">
                    <Star className="text-primary mx-auto mb-12 fill-primary/20 animate-pulse" size={48} />
                    <h2 className="text-4xl md:text-5xl font-heading italic text-neutral-800 leading-tight font-medium tracking-tight">
                        "The holy dip at Kumbh is a gateway to the soul. We are here to pave your path with safety and care."
                    </h2>
                    <div className="mt-12 flex flex-col items-center">
                        <div className="h-12 w-[1px] bg-primary/40 mb-6"></div>
                        <p className="font-black uppercase text-xs tracking-[0.4em] text-primary">Mission Nashik 2025</p>
                    </div>
                </div>
            </section>

            <footer className="bg-neutral-900 text-white pt-32 pb-20 px-6">
                <div className="max-w-6xl mx-auto text-center">
                    <div className="flex items-center justify-center gap-3 mb-10 group cursor-pointer inline-flex mx-auto">
                        <div className="w-12 h-12 rounded-[1rem] bg-primary flex items-center justify-center text-white font-bold group-hover:rotate-12 transition-transform shadow-2xl shadow-primary/20">K</div>
                        <span className="font-heading font-bold text-3xl tracking-tighter">KumbhConnect</span>
                    </div>
                    <p className="text-neutral-500 mb-14 max-w-sm mx-auto font-medium leading-relaxed">Dedicated to the millions seeking the divine, making the holy journey seamless and secure.</p>
                    <div className="flex items-center justify-center gap-10 mb-20 divide-x divide-white/10">
                        {['Services', 'Products', 'Emergency', 'About'].map(f => (
                            <a href="#" key={f} className="text-sm font-black uppercase tracking-widest text-neutral-400 hover:text-primary transition-colors pl-10 first:pl-0">{f}</a>
                        ))}
                    </div>
                    <div className="pt-12 border-t border-white/5 text-[10px] text-neutral-600 font-black uppercase tracking-[0.3em]">
                        © 2025 Kumbh Connect Ecosystem • Spiritual Excellence
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default Home;
