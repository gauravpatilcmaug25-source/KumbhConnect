import React, { useState, useEffect } from 'react';
import apiService from '../../services/apiService';
import { Package, User, Calendar, Phone, Mail, Filter, Search, Eye, Edit } from 'lucide-react';

const AdminOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('All');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedOrder, setSelectedOrder] = useState(null);

    useEffect(() => {
        const fetchOrders = async () => {
            setLoading(true);
            const result = await apiService.getAllOrdersForAdmin();
            if (result.success && result.data) {
                setOrders(result.data);
            } else {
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

    // This function calls the API to change order status
    const handleStatusUpdate = async (orderId, newStatus) => {
        const result = await apiService.updateOrderStatus(orderId, newStatus);
        if (result.success) {
            // Update the order in our local list immediately
            setOrders(prev => prev.map(o => o.orderId === orderId ? { ...o, status: newStatus } : o));
            setSelectedOrder(null);
            alert('Order ' + newStatus + ' successfully!');
        } else {
            alert('Error updating order status.');
        }
    };

    const getStatusColor = (status) => {
        const colors = {
            'Pending': 'bg-amber-100 text-amber-800 border-amber-200',
            'Completed': 'bg-green-100 text-green-800 border-green-200',
            'Cancelled': 'bg-red-100 text-red-800 border-red-200'
        };
        return colors[status] || 'bg-gray-100 text-gray-800 border-gray-200';
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <p className="text-gray-600 font-medium">Loading orders...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Manage Orders</h1>
                <p className="text-gray-600">View and update customer orders</p>
            </div>

            {/* Filters Box */}
            <div className="bg-white p-4 rounded shadow mb-6 flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                    <input
                        type="text"
                        placeholder="Search by ID or Name..."
                        className="w-full border p-2 rounded"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="border p-2 rounded bg-white"
                >
                    <option value="All">All Statuses</option>
                    <option value="Pending">Pending</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                </select>
            </div>

            {/* Orders List */}
            {filteredOrders.length === 0 ? (
                <p className="text-center text-gray-500 py-10">No orders found.</p>
            ) : (
                <div className="bg-white rounded shadow overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-100 border-b">
                            <tr>
                                <th className="p-4">ID</th>
                                <th className="p-4">Customer</th>
                                <th className="p-4">Total</th>
                                <th className="p-4">Status</th>
                                <th className="p-4">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredOrders.map((order) => (
                                <tr key={order.orderId} className="border-b hover:bg-gray-50">
                                    <td className="p-4 font-bold">#{order.orderId}</td>
                                    <td className="p-4">
                                        <p className="font-medium">{order.user.name}</p>
                                        <p className="text-xs text-gray-500">{order.user.email}</p>
                                    </td>
                                    <td className="p-4 text-blue-600 font-bold text-lg">₹{order.totalAmount}</td>
                                    <td className="p-4">
                                        <span className={`px-2 py-1 rounded text-xs font-bold border ${getStatusColor(order.status)}`}>
                                            {order.status}
                                        </span>
                                    </td>
                                    <td className="p-4">
                                        <button
                                            onClick={() => setSelectedOrder(order)}
                                            className="bg-blue-500 text-white px-3 py-1 rounded text-sm"
                                        >
                                            View Details
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Modal for Order Details */}
            {selectedOrder && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-lg max-w-lg w-full p-6 shadow-2xl">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-bold">Order Details #{selectedOrder.orderId}</h2>
                            <button onClick={() => setSelectedOrder(null)} className="text-gray-500 text-2xl">×</button>
                        </div>

                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-2 text-sm">
                                <p><span className="font-bold">Customer:</span> {selectedOrder.user.name}</p>
                                <p><span className="font-bold">Phone:</span> {selectedOrder.user.mobileNumber}</p>
                                <p><span className="font-bold">Status:</span> {selectedOrder.status}</p>
                                <p><span className="font-bold">Total:</span> ₹{selectedOrder.totalAmount}</p>
                            </div>

                            <div className="border rounded p-3 bg-gray-50">
                                <h3 className="font-bold mb-2 text-sm uppercase">Items</h3>
                                {selectedOrder.items.map((it, i) => (
                                    <div key={i} className="flex justify-between text-sm py-1 border-b last:border-0 font-mono">
                                        <span>{it.productName} (x{it.quantity})</span>
                                        <span>₹{it.price * it.quantity}</span>
                                    </div>
                                ))}
                            </div>

                            <div className="flex gap-2">
                                <button
                                    onClick={() => handleStatusUpdate(selectedOrder.orderId, 'Completed')}
                                    className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded flex-1 font-bold"
                                >
                                    Complete Order
                                </button>
                                <button
                                    onClick={() => handleStatusUpdate(selectedOrder.orderId, 'Cancelled')}
                                    className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded flex-1 font-bold"
                                >
                                    Cancel Order
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};


export default AdminOrders;