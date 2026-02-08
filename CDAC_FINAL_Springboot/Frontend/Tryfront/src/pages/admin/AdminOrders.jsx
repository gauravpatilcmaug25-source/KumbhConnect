import React, { useState, useEffect } from 'react';
import apiService from '../../services/apiService';
import { Package, User, Calendar, Phone, Mail, Filter, Search, Eye, Edit, Clock, CheckCircle, XCircle, ShoppingBag, ArrowRight, TrendingUp } from 'lucide-react';
import { getImageUrl } from '../../utils/imageUrl';

const AdminOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('All');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedOrder, setSelectedOrder] = useState(null);

    useEffect(() => {
        const fetchOrders = async () => {
            setLoading(true);
            try {
                const result = await apiService.getAllOrdersForAdmin();
                if (result.success && result.data) {
                    setOrders(result.data);
                } else {
                    setOrders([]);
                }
            } catch (err) {
                console.error("Fetch orders error:", err);
                setOrders([]);
            }
            setLoading(false);
        };
        fetchOrders();
    }, []);

    const filteredOrders = orders.filter(order => {
        const matchesStatus = statusFilter === 'All' || order.status === statusFilter;
        const matchesSearch = searchTerm === '' ||
            order.orderId.toString().includes(searchTerm) ||
            order.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            order.user?.email?.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesStatus && matchesSearch;
    });

    const handleStatusUpdate = async (orderId, newStatus) => {
        setLoading(true);
        const result = await apiService.updateOrderStatus(orderId, newStatus);
        if (result.success) {
            setOrders(prev => prev.map(o => o.orderId === orderId ? { ...o, status: newStatus } : o));
            setSelectedOrder(null);
            // Optional: Add a toast notification here
        } else {
            alert('Error updating order status.');
        }
        setLoading(false);
    };

    const getStatusIcon = (status) => {
        const icons = {
            'Pending': Clock,
            'Completed': CheckCircle,
            'Cancelled': XCircle
        };
        const Icon = icons[status] || Clock;
        return <Icon size={14} />;
    };

    const getStatusColor = (status) => {
        const colors = {
            'Pending': 'text-amber-600 bg-amber-50 border-amber-100',
            'Completed': 'text-emerald-600 bg-emerald-50 border-emerald-100',
            'Cancelled': 'text-rose-600 bg-rose-50 border-rose-100'
        };
        return colors[status] || 'text-gray-600 bg-gray-50 border-gray-100';
    };

    if (loading && orders.length === 0) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-neutral-50">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                    <p className="font-black text-indigo-600 uppercase tracking-widest text-[10px]">Accessing Order Archives...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-neutral-50 min-h-screen p-8 text-left">
            {/* Header Section */}
            <div className="max-w-7xl mx-auto mb-12">
                <div className="flex flex-col md:flex-row justify-between items-end gap-6">
                    <div>
                        <div className="flex items-center gap-2 mb-3">
                            <div className="w-2 h-2 bg-indigo-600 rounded-full animate-pulse"></div>
                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-600">Command Center</span>
                        </div>
                        <h1 className="text-4xl font-black text-neutral-900 tracking-tighter">ORDER MANAGEMENT</h1>
                        <p className="text-neutral-500 font-medium">Oversee the flow of sacred items and manage fulfillment.</p>
                    </div>

                    <div className="flex gap-4">
                        <div className="bg-white px-8 py-5 rounded-[2rem] shadow-sm border border-neutral-100 text-center">
                            <p className="text-[10px] font-black uppercase tracking-widest text-neutral-300 mb-1">Total Volume</p>
                            <p className="text-3xl font-black tracking-tighter text-neutral-900">{orders.length}</p>
                        </div>
                        <div className="bg-indigo-600 px-8 py-5 rounded-[2rem] shadow-xl shadow-indigo-100 text-center text-white">
                            <p className="text-[10px] font-black uppercase tracking-widest text-indigo-200 mb-1">Active Dip</p>
                            <p className="text-3xl font-black tracking-tighter">₹{orders.filter(o => o.status !== 'Cancelled').reduce((acc, o) => acc + o.totalAmount, 0).toLocaleString()}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters & Tools */}
            <div className="max-w-7xl mx-auto mb-10">
                <div className="bg-white p-4 rounded-[2.5rem] shadow-xl shadow-neutral-200/50 border border-neutral-100 flex flex-col md:flex-row gap-4">
                    <div className="flex-1 relative">
                        <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-neutral-300" size={20} />
                        <input
                            type="text"
                            placeholder="Search by ID, Customer Name or Email..."
                            className="w-full pl-16 pr-6 py-4 rounded-2xl bg-neutral-50 border-none font-bold text-sm outline-none focus:ring-4 focus:ring-indigo-500/10 placeholder:text-neutral-300 transition-all"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="flex items-center gap-3 bg-neutral-50 px-6 py-2 rounded-2xl border border-neutral-100">
                        <Filter size={18} className="text-neutral-400" />
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="bg-transparent border-none font-black text-xs uppercase tracking-widest outline-none cursor-pointer text-neutral-600"
                        >
                            <option value="All">All Statuses</option>
                            <option value="Pending">Pending</option>
                            <option value="Completed">Completed</option>
                            <option value="Cancelled">Cancelled</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Orders Table/List */}
            <div className="max-w-7xl mx-auto">
                {filteredOrders.length === 0 ? (
                    <div className="bg-white rounded-[3rem] p-24 text-center border border-neutral-100 shadow-xl">
                        <div className="w-20 h-20 bg-neutral-50 rounded-[2rem] flex items-center justify-center text-neutral-200 mx-auto mb-6">
                            <Package size={40} />
                        </div>
                        <h3 className="text-xl font-black text-neutral-800 uppercase tracking-widest">No matching records</h3>
                        <p className="text-neutral-400 font-medium mt-2">Adjust your filters to find existing orders.</p>
                    </div>
                ) : (
                    <div className="bg-white rounded-[3rem] border border-neutral-100 shadow-2xl shadow-neutral-200/50 overflow-hidden">
                        <table className="w-full text-left">
                            <thead className="bg-neutral-50/50 border-b border-neutral-100">
                                <tr className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400">
                                    <th className="px-10 py-6">Order ID</th>
                                    <th className="px-10 py-6">Customer Artifact</th>
                                    <th className="px-10 py-6">Sacred Value</th>
                                    <th className="px-10 py-6">Status Badge</th>
                                    <th className="px-10 py-6 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-neutral-50">
                                {filteredOrders.map((order) => (
                                    <tr key={order.orderId} className="group hover:bg-neutral-50/50 transition-colors">
                                        <td className="px-10 py-8">
                                            <span className="font-black text-neutral-900 font-mono tracking-tighter text-lg">#{order.orderId}</span>
                                            <p className="text-[9px] font-black text-neutral-300 uppercase mt-1 tracking-widest">
                                                {new Date(order.createdAt).toLocaleDateString('en-IN', {
                                                    day: '2-digit', month: 'short', year: 'numeric'
                                                })}
                                            </p>
                                        </td>
                                        <td className="px-10 py-8">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 bg-neutral-100 rounded-2xl flex items-center justify-center text-neutral-400 font-black text-xl border border-neutral-200/50">
                                                    {order.user.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="font-black text-neutral-800 leading-none mb-1">{order.user.name}</p>
                                                    <div className="flex items-center gap-3 text-[10px] font-black text-neutral-400 uppercase tracking-widest">
                                                        <Mail size={10} /> {order.user.email}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-10 py-8">
                                            <div className="flex flex-col">
                                                <span className="text-xl font-black text-indigo-600 tracking-tighter">₹{order.totalAmount.toLocaleString()}</span>
                                                <span className="text-[9px] font-black text-neutral-300 uppercase tracking-widest mt-1">Paid via Razorpay</span>
                                            </div>
                                        </td>
                                        <td className="px-10 py-8">
                                            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black border uppercase tracking-widest ${getStatusColor(order.status)}`}>
                                                {getStatusIcon(order.status)}
                                                {order.status}
                                            </div>
                                        </td>
                                        <td className="px-10 py-8 text-right">
                                            <button
                                                onClick={() => setSelectedOrder(order)}
                                                className="bg-neutral-900 text-white px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-neutral-200 hover:bg-indigo-600 hover:shadow-indigo-100 transition-all active:scale-95"
                                            >
                                                Inspection
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Modal for Order Details */}
            {selectedOrder && (
                <div className="fixed inset-0 bg-neutral-900/60 backdrop-blur-sm flex items-center justify-center p-6 z-[100] animate-in fade-in duration-300">
                    <div className="bg-white rounded-[3rem] max-w-2xl w-full shadow-3xl overflow-hidden animate-in slide-in-from-bottom-8 duration-500">
                        <div className="p-10 border-b border-neutral-50 flex justify-between items-center bg-neutral-50/50">
                            <div>
                                <h2 className="text-3xl font-black text-neutral-900 tracking-tighter uppercase">Manifest #{selectedOrder.orderId}</h2>
                                <p className="text-[10px] font-black text-neutral-400 uppercase tracking-widest mt-1">Sacred Order Detailed Log</p>
                            </div>
                            <button
                                onClick={() => setSelectedOrder(null)}
                                className="w-12 h-12 flex items-center justify-center rounded-2xl bg-white border border-neutral-100 text-neutral-400 hover:text-rose-500 hover:border-rose-100 transition-all font-black text-2xl active:scale-90"
                            >
                                ×
                            </button>
                        </div>

                        <div className="p-10 space-y-10 max-h-[70vh] overflow-y-auto custom-scrollbar">
                            {/* Customer Card */}
                            <div className="grid grid-cols-2 gap-6">
                                <div className="p-6 bg-neutral-50 rounded-[2rem] border border-neutral-100">
                                    <p className="text-[10px] font-black text-neutral-300 uppercase tracking-widest mb-4">Recipient</p>
                                    <div className="space-y-3">
                                        <p className="font-black text-neutral-800 flex items-center gap-2"><User size={16} className="text-indigo-400" /> {selectedOrder.user.name}</p>
                                        <p className="text-xs font-bold text-neutral-500 flex items-center gap-2"><Phone size={16} className="text-indigo-400" /> {selectedOrder.user.mobileNumber}</p>
                                        <p className="text-xs font-bold text-neutral-500 flex items-center gap-2 truncate"><Mail size={16} className="text-indigo-400" /> {selectedOrder.user.email}</p>
                                    </div>
                                </div>
                                <div className="p-6 bg-neutral-50 rounded-[2rem] border border-neutral-100">
                                    <p className="text-[10px] font-black text-neutral-300 uppercase tracking-widest mb-4">Financials</p>
                                    <div className="space-y-3">
                                        <p className="text-3xl font-black text-indigo-600 tracking-tighter">₹{selectedOrder.totalAmount.toLocaleString()}</p>
                                        <p className="text-[10px] font-black text-neutral-400 uppercase tracking-widest">Total Blessed Value</p>
                                    </div>
                                </div>
                            </div>

                            {/* Items List */}
                            <div>
                                <h3 className="text-xs font-black text-neutral-400 uppercase tracking-[0.3em] mb-6 flex items-center gap-2">
                                    <ShoppingBag size={14} /> Sacred Items ({selectedOrder.items?.length})
                                </h3>
                                <div className="space-y-4">
                                    {selectedOrder.items.map((it, i) => (
                                        <div key={i} className="flex items-center gap-4 p-5 bg-white rounded-2xl border border-neutral-100 hover:border-indigo-100 transition-all group/item">
                                            <div className="w-16 h-16 bg-neutral-50 rounded-xl overflow-hidden shadow-inner flex-shrink-0 border border-neutral-100">
                                                <img
                                                    src={getImageUrl(it.imageUrl)}
                                                    alt={it.productName}
                                                    className="w-full h-full object-cover group-hover/item:scale-110 transition-transform duration-500"
                                                />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h4 className="font-black text-neutral-800 truncate uppercase text-sm">{it.productName}</h4>
                                                <p className="text-[10px] font-black text-neutral-400 uppercase tracking-widest mt-1">Quantity • {it.quantity}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-black text-indigo-600">₹{(it.price * it.quantity).toLocaleString()}</p>
                                                <p className="text-[10px] font-black text-neutral-300 uppercase tracking-widest">₹{it.price}/unit</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Status Actions */}
                            <div className="pt-6 border-t border-neutral-100">
                                <p className="text-[10px] font-black text-neutral-300 uppercase tracking-widest mb-6 text-center">Update Fulfillment Status</p>
                                <div className="flex gap-4">
                                    <button
                                        onClick={() => handleStatusUpdate(selectedOrder.orderId, 'Pending')}
                                        disabled={selectedOrder.status === 'Pending' || loading}
                                        className="flex-1 flex flex-col items-center gap-2 p-6 rounded-[2rem] border border-amber-100 bg-amber-50/30 text-amber-600 hover:bg-amber-50 transition-all active:scale-95 disabled:opacity-50"
                                    >
                                        <Clock size={24} />
                                        <span className="text-[10px] font-black uppercase tracking-widest">Pending</span>
                                    </button>
                                    <button
                                        onClick={() => handleStatusUpdate(selectedOrder.orderId, 'Completed')}
                                        disabled={selectedOrder.status === 'Completed' || loading}
                                        className="flex-1 flex flex-col items-center gap-2 p-6 rounded-[2rem] border border-emerald-100 bg-emerald-50/30 text-emerald-600 hover:bg-emerald-50 transition-all active:scale-95 disabled:opacity-50"
                                    >
                                        <CheckCircle size={24} />
                                        <span className="text-[10px] font-black uppercase tracking-widest">Complete</span>
                                    </button>
                                    <button
                                        onClick={() => handleStatusUpdate(selectedOrder.orderId, 'Cancelled')}
                                        disabled={selectedOrder.status === 'Cancelled' || loading}
                                        className="flex-1 flex flex-col items-center gap-2 p-6 rounded-[2rem] border border-rose-100 bg-rose-50/30 text-rose-600 hover:bg-rose-50 transition-all active:scale-95 disabled:opacity-50"
                                    >
                                        <XCircle size={24} />
                                        <span className="text-[10px] font-black uppercase tracking-widest">Cancel</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            <style>{`
                .custom-scrollbar::-webkit-scrollbar { width: 6px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: #E5E7EB; border-radius: 10px; }
            `}</style>
        </div>
    );
};

export default AdminOrders;