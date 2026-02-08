import React, { useState, useEffect } from 'react';
import apiService from '../../services/apiService';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Download, Package, Calendar, Truck, CheckCircle, Clock, XCircle, Heart, ArrowRight, ShoppingBag } from 'lucide-react';
import generateInvoice from '../../utils/invoiceGenerator';
import { getImageUrl } from '../../utils/imageUrl';

const DevoteeOrders = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user || !user.userId) return;

        const fetchOrders = async () => {
            setLoading(true);
            try {
                const result = await apiService.getUserOrders(user.userId);
                if (result.success && result.data) {
                    setOrders(result.data);
                } else {
                    setOrders([]);
                }
            } catch (err) {
                console.error("Order fetch error:", err);
                setOrders([]);
            }
            setLoading(false);
        };
        fetchOrders();
    }, [user]);

    const getStatusIcon = (status) => {
        const icons = {
            'Pending': Clock,
            'Completed': CheckCircle,
            'Cancelled': XCircle
        };
        return icons[status] || Clock;
    };

    const getStatusColor = (status) => {
        const colors = {
            'Pending': 'text-orange-500 bg-orange-50 border-orange-100',
            'Completed': 'text-green-600 bg-green-50 border-green-100',
            'Cancelled': 'text-red-600 bg-red-50 border-red-100'
        };
        return colors[status] || 'text-gray-600 bg-gray-50 border-gray-100';
    };

    const handleDownloadInvoice = (order) => {
        generateInvoice(order, user);
    };

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-white">
            <div className="flex flex-col items-center gap-4">
                <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
                <p className="font-black text-orange-600 uppercase tracking-widest text-xs">Fetching Sacred Deliveries...</p>
            </div>
        </div>
    );

    return (
        <div className="bg-neutral-50 min-h-screen pb-24">
            {/* --- ORDERS HEADER --- */}
            <div className="bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 text-white py-20 px-6 relative overflow-hidden">
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute top-0 right-0 w-80 h-80 bg-orange-500 rounded-full blur-[100px]"></div>
                </div>

                <div className="max-w-6xl mx-auto relative z-10">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                        <div className="text-center md:text-left">
                            <h1 className="text-4xl md:text-5xl font-black mb-2 tracking-tight">Order History</h1>
                            <p className="text-blue-100 font-medium max-w-lg">Track your sacred items and download invoices for your records.</p>
                        </div>
                        <div className="bg-white/10 backdrop-blur-xl px-10 py-6 rounded-3xl border border-white/20 text-center">
                            <p className="text-[10px] font-black uppercase tracking-widest text-blue-200 mb-1">Total orders</p>
                            <p className="text-4xl font-black tracking-tighter">{orders.length}</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-5xl mx-auto px-4 -mt-10 relative z-20 text-left">
                {orders.length === 0 ? (
                    <div className="bg-white rounded-[3rem] p-20 shadow-2xl shadow-gray-200 flex flex-col items-center text-center">
                        <div className="w-24 h-24 bg-gray-50 rounded-[2rem] flex items-center justify-center text-gray-200 mb-8 border border-gray-100">
                            <Package size={48} />
                        </div>
                        <h2 className="text-3xl font-black text-gray-400 uppercase tracking-widest mb-4">Empty Temple Bag</h2>
                        <p className="text-gray-400 mb-10 max-w-sm font-medium">You haven't ordered any sacred items yet. Start your spiritual shopping now.</p>
                        <button
                            onClick={() => navigate('/products')}
                            className="btn-premium px-10"
                        >
                            Explore Divine Shop
                        </button>
                    </div>
                ) : (
                    <div className="space-y-10">
                        {orders.map((order) => {
                            const StatusIcon = getStatusIcon(order.status);

                            return (
                                <div key={order.id} className="group bg-white rounded-[3rem] shadow-xl shadow-gray-200/60 overflow-hidden border border-white hover:shadow-2xl transition-all duration-500">
                                    {/* Order Header Card */}
                                    <div className="p-10 border-b border-gray-50 bg-gradient-to-r from-white to-gray-50/50">
                                        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                                            <div className="flex items-center gap-6">
                                                <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/10">
                                                    <Package size={30} />
                                                </div>
                                                <div>
                                                    <h3 className="text-2xl font-black text-neutral-900">Order #{order.id}</h3>
                                                    <div className="flex items-center gap-3 text-sm text-gray-400 font-bold uppercase tracking-widest mt-1">
                                                        <Calendar size={14} className="text-orange-500" />
                                                        {new Date(order.date || Date.now()).toLocaleDateString('en-IN', {
                                                            year: 'numeric', month: 'long', day: 'numeric'
                                                        })}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-10">
                                                <div className="text-right">
                                                    <span className="text-[10px] font-black uppercase tracking-widest text-gray-400 block -mb-1">Total Paid</span>
                                                    <p className="text-3xl font-black text-blue-900">₹{order.total}</p>
                                                </div>
                                                <div className={`px-5 py-2 rounded-2xl text-[10px] font-black border uppercase tracking-[0.2em] flex items-center gap-2 ${getStatusColor(order.status)}`}>
                                                    <StatusIcon size={14} />
                                                    {order.status}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Items & Delivery */}
                                    <div className="p-10">
                                        <div className="grid md:grid-cols-2 gap-12">
                                            {/* Items List */}
                                            <div>
                                                <h4 className="font-black text-xs uppercase tracking-[0.3em] text-gray-400 mb-6 flex items-center gap-2">
                                                    <ShoppingBag size={14} /> Sacred Manifest ({order.items?.length || 0})
                                                </h4>

                                                <div className="space-y-4">
                                                    {(order.items || []).map((item, idx) => (
                                                        <div key={idx} className="flex items-center gap-4 p-5 bg-neutral-50 rounded-2xl border border-neutral-100 hover:bg-neutral-100 transition-colors group/item text-left">
                                                            <div className="w-14 h-14 bg-white rounded-xl overflow-hidden shadow-sm border border-neutral-100 flex-shrink-0">
                                                                <img
                                                                    src={getImageUrl(item.imageUrl)}
                                                                    alt={item.name}
                                                                    className="w-full h-full object-cover group-hover/item:scale-110 transition-transform duration-500"
                                                                />
                                                            </div>
                                                            <div className="flex-1 min-w-0 text-left">
                                                                <h5 className="font-black text-neutral-800 truncate">{item.name}</h5>
                                                                <p className="text-[10px] uppercase font-black text-gray-400 tracking-widest mt-1">Quantity • {item.quantity}</p>
                                                            </div>
                                                            <div className="text-right">
                                                                <p className="font-black text-blue-900">₹{item.price * item.quantity}</p>
                                                                <p className="text-[10px] uppercase font-bold text-gray-400">₹{item.price}/ea</p>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>

                                            {/* Delivery Status & Actions */}
                                            <div className="space-y-8 flex flex-col justify-between">
                                                <div className="bg-blue-900 text-white rounded-3xl p-8 relative overflow-hidden">
                                                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-[40px] -mr-16 -mt-16"></div>
                                                    <h4 className="text-xs font-black uppercase tracking-widest opacity-60 mb-4">Journey Status</h4>
                                                    <div className="flex items-start gap-4">
                                                        <div className="p-3 bg-white/10 rounded-xl">
                                                            <Truck size={24} className="text-orange-400" />
                                                        </div>
                                                        <div>
                                                            <p className="font-black tracking-tight leading-tight">
                                                                {order.status === 'Pending' ? 'Your sacred items are being prioritized for dispatch' :
                                                                    order.status === 'Completed' ? 'Vessel has reached its destination successfully' :
                                                                        'Status update in progress'}
                                                            </p>
                                                            <p className="text-[10px] uppercase font-black text-blue-300 mt-2 tracking-widest flex items-center gap-1">
                                                                Live Tracking Enabled <ArrowRight size={10} />
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex flex-wrap gap-4">
                                                    <button
                                                        onClick={() => handleDownloadInvoice(order)}
                                                        className="flex-1 bg-white border border-neutral-200 hover:bg-neutral-50 text-neutral-800 font-black py-4 rounded-2xl text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 group shadow-lg shadow-neutral-100 active:scale-95"
                                                    >
                                                        <Download size={16} className="text-orange-500 group-hover:scale-110 transition-transform" />
                                                        Get Invoice
                                                    </button>

                                                    <button
                                                        onClick={() => navigate('/donations')}
                                                        className="flex-1 bg-orange-600 hover:bg-orange-700 text-white font-black py-4 rounded-2xl text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-lg shadow-orange-500/20 active:scale-95"
                                                    >
                                                        <Heart size={16} fill="currentColor" />
                                                        Make Sewa
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* --- FOOTER CTA --- */}
            <div className="max-w-4xl mx-auto px-4 mt-24 text-center">
                <p className="text-gray-400 font-serif italic text-lg mb-8">"Every purchase supports the spiritual ecosystem of Nashik."</p>
                <div className="h-px bg-gradient-to-r from-transparent via-neutral-200 to-transparent w-full"></div>
            </div>
        </div>
    );
};

export default DevoteeOrders;