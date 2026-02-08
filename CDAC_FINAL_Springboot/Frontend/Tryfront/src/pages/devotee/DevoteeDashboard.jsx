import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import { ShoppingBag, AlertTriangle, Package, Heart, ChevronRight, ArrowUpRight } from 'lucide-react';
import { apiService } from '../../services/apiService';
import { getImageUrl } from '../../utils/imageUrl';

const DevoteeDashboard = () => {
    const { user } = useAuth();
    const [recentOrders, setRecentOrders] = useState([]);
    const [featuredProducts, setFeaturedProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            if (!user?.userId) return;
            setLoading(true);
            try {
                const ordersResult = await apiService.getUserOrders(user.userId);
                if (ordersResult.success && Array.isArray(ordersResult.data)) {
                    setRecentOrders(ordersResult.data.slice(0, 3));
                }

                const productsResult = await apiService.getAllProducts();
                if (productsResult.success && Array.isArray(productsResult.data)) {
                    setFeaturedProducts(productsResult.data.slice(0, 4));
                }
            } catch (err) {
                console.error("Dashboard fetch error:", err);
            }
            setLoading(false);
        };
        fetchData();
    }, [user?.userId]);

    if (loading) return (
        <div className="min-h-[60vh] flex flex-col items-center justify-center">
            <div className="w-10 h-10 border-2 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-neutral-400 font-bold uppercase tracking-widest text-[10px]">Preparing your Sanctuary...</p>
        </div>
    );

    return (
        <div className="space-y-10 text-left max-w-6xl mx-auto py-6 font-sans">
            {/* --- WELCOME CARD --- */}
            <div className="bg-white rounded-[2.5rem] p-8 md:p-12 shadow-xl border border-neutral-100 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -mr-32 -mt-32"></div>
                <div className="flex items-center gap-6 relative z-10">
                    <div className="w-20 h-20 bg-primary text-white text-3xl font-bold flex items-center justify-center rounded-[2rem] shadow-lg shadow-primary/20">
                        {user?.name?.[0] || 'D'}
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-neutral-900 tracking-tight">Kumbh Pranam, {user?.name || 'Devotee'}</h1>
                        <p className="text-neutral-500 mt-1 font-medium">Your personal companion for the Maha Kumbh 2025.</p>
                    </div>
                </div>
            </div>

            {/* --- ACTION TILES --- */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: 'Divine Shop', detail: 'Authentic items', icon: ShoppingBag, path: '/products', color: 'bg-orange-50 text-orange-600' },
                    { label: 'My Orders', detail: 'Track items', icon: Package, path: '/dashboard/devotee/orders', color: 'bg-blue-50 text-blue-600' },
                    { label: 'Relief SOS', detail: 'Safety support', icon: AlertTriangle, path: '/dashboard/devotee/sos', color: 'bg-red-50 text-red-600' },
                    { label: 'Donations', detail: 'Contribute', icon: Heart, path: '/donations', color: 'bg-pink-50 text-pink-600' }
                ].map((item, i) => (
                    <Link key={i} to={item.path} className="bg-white p-8 rounded-[2rem] border border-neutral-100 shadow-sm flex flex-col items-center text-center gap-4 transition-all hover:shadow-lg hover:-translate-y-1 group">
                        <div className={`w-14 h-14 ${item.color} flex items-center justify-center rounded-2xl transition-transform group-hover:scale-110 shadow-sm`}>
                            <item.icon size={24} />
                        </div>
                        <div>
                            <span className="block font-bold text-neutral-800 text-sm tracking-tight">{item.label}</span>
                            <span className="text-[10px] uppercase font-bold text-neutral-400 tracking-widest">{item.detail}</span>
                        </div>
                    </Link>
                ))}
            </div>

            <div className="grid lg:grid-cols-3 gap-10">
                {/* --- SACRED RECOMMENDATIONS --- */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="flex justify-between items-center">
                        <h2 className="text-xl font-bold text-neutral-800 tracking-tight">Blessings for You</h2>
                        <Link to="/products" className="text-primary text-xs font-bold uppercase tracking-widest hover:underline">See All</Link>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {featuredProducts.length > 0 ? featuredProducts.map((p) => (
                            <div key={p.productId} className="bg-white p-6 rounded-[2rem] border border-neutral-100 shadow-sm flex items-center gap-6 group hover:shadow-md transition-shadow">
                                <div className="w-20 h-20 bg-neutral-50 rounded-2xl overflow-hidden flex-shrink-0">
                                    <img src={getImageUrl(p.imageUrl)} alt={p.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                </div>
                                <div className="flex-1">
                                    <h4 className="font-bold text-neutral-800 tracking-tight mb-1 truncate w-32">{p.name}</h4>
                                    <p className="text-primary font-bold">₹{p.price}</p>
                                    <Link to="/products" className="text-[9px] font-black uppercase text-neutral-300 tracking-widest mt-2 block group-hover:text-primary transition-colors">Details →</Link>
                                </div>
                            </div>
                        )) : (
                            <div className="col-span-2 py-12 text-center text-neutral-400 opacity-20">No items listed.</div>
                        )}
                    </div>
                </div>

                {/* --- RECENT FEED --- */}
                <div className="space-y-6">
                    <h2 className="text-xl font-bold text-neutral-800 tracking-tight">Journey Activity</h2>
                    <div className="bg-white rounded-[2.5rem] p-8 border border-neutral-100 shadow-sm space-y-6">
                        {recentOrders.length > 0 ? (
                            <div className="space-y-6">
                                {recentOrders.map((o) => (
                                    <div key={o.id} className="flex items-center justify-between group cursor-default">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 bg-neutral-50 rounded-xl flex items-center justify-center">
                                                <Package size={18} className="text-neutral-400" />
                                            </div>
                                            <div>
                                                <p className="font-bold text-sm text-neutral-800">Order #{o.id}</p>
                                                <p className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider">₹{o.total}</p>
                                            </div>
                                        </div>
                                        <div className={`px-2 py-1 rounded-lg text-[8px] font-black uppercase tracking-widest ${o.status === 'Completed' ? 'bg-green-50 text-green-600' : 'bg-orange-50 text-orange-600'
                                            }`}>
                                            {o.status}
                                        </div>
                                    </div>
                                ))}
                                <Link to="/dashboard/devotee/orders" className="w-full py-4 mt-6 bg-neutral-50 hover:bg-neutral-100 text-neutral-500 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all">
                                    Complete History <ArrowUpRight size={14} />
                                </Link>
                            </div>
                        ) : (
                            <div className="py-10 text-center text-neutral-300 italic opacity-40 font-medium pb-2">Your spiritual bag is currently empty.</div>
                        )}
                    </div>

                    <div className="bg-neutral-900 rounded-[2rem] p-8 text-white relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-primary/10 rounded-full -mr-12 -mt-12 transition-transform group-hover:scale-150"></div>
                        <h3 className="text-sm font-bold mb-2">Need Guidance?</h3>
                        <p className="text-[10px] text-neutral-400 font-medium leading-relaxed mb-6">Our guides are available to help you navigate the sacred gathering.</p>
                        <button className="w-full py-3 bg-primary text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-primary/20">Talk to Support</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DevoteeDashboard;
