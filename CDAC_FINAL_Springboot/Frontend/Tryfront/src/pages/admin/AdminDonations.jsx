import React, { useState, useEffect } from 'react';
import { apiService } from '../../services/apiService';
import { Heart, User, Calendar, MapPin, Search, Download, DollarSign, Award, TrendingUp, Filter } from 'lucide-react';

const AdminDonations = () => {
    const [donations, setDonations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const fetchDonations = async () => {
            setLoading(true);
            try {
                const result = await apiService.getAllDonations();
                if (result.success && result.data) {
                    setDonations(result.data);
                }
            } catch (err) {
                console.error("Donation fetch error:", err);
            }
            setLoading(false);
        };
        fetchDonations();
    }, []);

    const filteredDonations = donations.filter(d =>
        (d.donorName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (d.paymentId || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    const totalCollection = donations.reduce((sum, d) => sum + (d.amount || 0), 0);

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-neutral-50 text-left">
            <div className="flex flex-col items-center gap-4">
                <div className="w-10 h-10 border-4 border-pink-500 border-t-transparent rounded-full animate-spin"></div>
                <p className="font-black text-pink-600 uppercase tracking-widest text-[10px]">Accessing Donation Archives...</p>
            </div>
        </div>
    );

    return (
        <div className="bg-neutral-50 min-h-screen p-8 text-left">
            {/* Header Section */}
            <div className="max-w-7xl mx-auto mb-12">
                <div className="flex flex-col md:flex-row justify-between items-end gap-6">
                    <div>
                        <div className="flex items-center gap-2 mb-3">
                            <div className="w-2 h-2 bg-pink-500 rounded-full animate-pulse"></div>
                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-pink-600">Sacred Contribution Registry</span>
                        </div>
                        <h1 className="text-4xl font-black text-neutral-900 tracking-tighter uppercase">Donation Management</h1>
                        <p className="text-neutral-500 font-medium">Tracking the generosity of pilgrims supporting the Kumbh Mela.</p>
                    </div>

                    <div className="flex gap-4">
                        <div className="bg-white px-8 py-5 rounded-[2rem] shadow-sm border border-neutral-100 text-center">
                            <p className="text-[10px] font-black uppercase tracking-widest text-neutral-300 mb-1">Total Donors</p>
                            <p className="text-3xl font-black tracking-tighter text-neutral-900">{donations.length}</p>
                        </div>
                        <div className="bg-pink-600 px-8 py-5 rounded-[2rem] shadow-xl shadow-pink-100 text-center text-white">
                            <p className="text-[10px] font-black uppercase tracking-widest text-pink-200 mb-1">Total Sewa</p>
                            <p className="text-3xl font-black tracking-tighter">₹{totalCollection.toLocaleString()}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Search Bar */}
            <div className="max-w-7xl mx-auto mb-10">
                <div className="bg-white p-4 rounded-[2.5rem] shadow-xl shadow-neutral-200/50 border border-neutral-100 flex gap-4">
                    <div className="flex-1 relative">
                        <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-neutral-300" size={20} />
                        <input
                            type="text"
                            placeholder="Search by Donor Name or Payment ID..."
                            className="w-full pl-16 pr-6 py-4 rounded-2xl bg-neutral-50 border-none font-bold text-sm outline-none focus:ring-4 focus:ring-pink-500/10 placeholder:text-neutral-300 transition-all"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            {/* Donations Table */}
            <div className="max-w-7xl mx-auto">
                {filteredDonations.length === 0 ? (
                    <div className="bg-white rounded-[3rem] p-24 text-center border border-neutral-100 shadow-xl">
                        <div className="w-20 h-20 bg-neutral-50 rounded-[2rem] flex items-center justify-center text-neutral-200 mx-auto mb-6">
                            <Heart size={40} />
                        </div>
                        <h3 className="text-xl font-black text-neutral-800 uppercase tracking-widest">No contributions recorded</h3>
                        <p className="text-neutral-400 font-medium mt-2">The registry is currently waiting for new acts of generosity.</p>
                    </div>
                ) : (
                    <div className="bg-white rounded-[3rem] border border-neutral-100 shadow-2xl shadow-neutral-200/50 overflow-hidden">
                        <table className="w-full text-left">
                            <thead className="bg-neutral-50/50 border-b border-neutral-100">
                                <tr className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400">
                                    <th className="px-10 py-6">Donor Details</th>
                                    <th className="px-10 py-6">Amount (₹)</th>
                                    <th className="px-10 py-6">Transaction ID</th>
                                    <th className="px-10 py-6">Date</th>
                                    <th className="px-10 py-6 text-right">Certificate</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-neutral-50">
                                {filteredDonations.map((donation) => (
                                    <tr key={donation.id} className="group hover:bg-neutral-50/50 transition-colors">
                                        <td className="px-10 py-8">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 bg-pink-50 rounded-2xl flex items-center justify-center text-pink-400 font-black text-xl border border-pink-100/50">
                                                    {donation.donorName?.charAt(0) || 'D'}
                                                </div>
                                                <div>
                                                    <p className="font-black text-neutral-800 leading-none mb-1">{donation.donorName}</p>
                                                    <div className="flex items-center gap-3 text-[10px] font-black text-neutral-400 uppercase tracking-widest">
                                                        <MapPin size={10} /> {donation.address || 'Nashik'}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-10 py-8">
                                            <span className="text-xl font-black text-pink-600 tracking-tighter">₹{donation.amount.toLocaleString()}</span>
                                        </td>
                                        <td className="px-10 py-8">
                                            <span className="font-bold text-neutral-500 font-mono text-xs">{donation.paymentId}</span>
                                        </td>
                                        <td className="px-10 py-8">
                                            <p className="text-xs font-bold text-neutral-800">
                                                {new Date(donation.createdAt).toLocaleDateString('en-IN', {
                                                    day: '2-digit', month: 'short', year: 'numeric'
                                                })}
                                            </p>
                                        </td>
                                        <td className="px-10 py-8 text-right">
                                            <button
                                                onClick={() => apiService.downloadDonationInvoice(donation.id)}
                                                className="bg-neutral-900 text-white p-3 rounded-xl hover:bg-pink-600 transition-all active:scale-95 shadow-lg shadow-neutral-100"
                                                title="Download Receipt"
                                            >
                                                <Download size={16} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminDonations;
