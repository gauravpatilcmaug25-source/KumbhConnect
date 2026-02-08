import React, { useState, useEffect } from 'react';
import { apiService } from '../../services/apiService';
import {
    AlertTriangle,
    CheckCircle,
    Activity,
    MapPin,
    Phone,
    RefreshCw,
    ShieldAlert
} from 'lucide-react';

const SOSManagement = () => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [filter, setFilter] = useState('ALL');

    useEffect(() => {
        fetchSOSRequests();
        const interval = setInterval(() => fetchSOSRequests(true), 30000); // Background refresh every 30s
        return () => clearInterval(interval);
    }, [filter]);

    const fetchSOSRequests = async (isBackground = false) => {
        if (!isBackground) setLoading(true);
        else setRefreshing(true);

        const result = await apiService.getAllSOS();
        if (result.success && Array.isArray(result.data)) {
            const sorted = result.data.sort((a, b) => {
                if (a.status === 'OPEN' && b.status !== 'OPEN') return -1;
                if (a.status !== 'OPEN' && b.status === 'OPEN') return 1;
                return new Date(b.timestamp || b.createdAt) - new Date(a.timestamp || a.createdAt);
            });
            setRequests(sorted);
        }
        setLoading(false);
        setRefreshing(false);
    };

    const handleStatusUpdate = async (id, newStatus) => {
        if (!id) {
            alert('Unable to determine SOS id for this request');
            return;
        }
        const result = await apiService.updateSOSStatus(id, newStatus);
        if (result.success) {
            fetchSOSRequests(true);
            alert('Status updated successfully');
        } else {
            alert(result.message || 'Failed to update status');
        }
    };

    const stats = {
        total: requests.length,
        open: requests.filter(r => r.status === 'OPEN').length,
        inProgress: requests.filter(r => r.status === 'IN_PROGRESS').length,
        resolved: requests.filter(r => r.status === 'RESOLVED').length
    };

    const filteredRequests = requests.filter(r => filter === 'ALL' || r.status === filter);

    if (loading) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '400px', flexDirection: 'column', gap: '20px' }}>
                <Activity size={48} className="animate-spin text-red-600" />
                <p style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#666' }}>Initializing Command Center...</p>
            </div>
        );
    }

    return (
        <div style={{ padding: '20px', fontFamily: 'system-ui, sans-serif' }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', borderBottom: '2px solid #eee', paddingBottom: '20px' }}>
                <div>
                    <h1 style={{ fontSize: '2rem', fontWeight: '900', color: '#111', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <ShieldAlert size={36} className="text-red-600" />
                        Emergency Response Desk
                    </h1>
                    <p style={{ color: '#666', marginTop: '5px' }}>Live SOS monitoring for Kumbh Mela 2025</p>
                </div>
                <button
                    onClick={() => fetchSOSRequests(true)}
                    style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', backgroundColor: '#000', color: '#fff', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}
                >
                    <RefreshCw size={18} className={refreshing ? 'animate-spin' : ''} />
                    {refreshing ? 'Syncing...' : 'Sync Live Feed'}
                </button>
            </div>

            {/* Quick Stats Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '40px' }}>
                {[
                    { label: 'Total Alerts', val: stats.total, color: '#3b82f6', bg: '#eff6ff' },
                    { label: 'Active SOS', val: stats.open, color: '#ef4444', bg: '#fef2f2', pulse: true },
                    { label: 'Response EnRoute', val: stats.inProgress, color: '#f59e0b', bg: '#fffbeb' },
                    { label: 'Cases Resolved', val: stats.resolved, color: '#10b981', bg: '#f0fdf4' }
                ].map((s, i) => (
                    <div key={i} style={{ backgroundColor: s.bg, padding: '20px', borderRadius: '15px', border: `1px solid ${s.color}33`, boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}>
                        <p style={{ fontSize: '0.875rem', fontWeight: 'bold', color: '#666', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{s.label}</p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginTop: '10px' }}>
                            <span style={{ fontSize: '2.5rem', fontWeight: '900', color: s.color }}>{s.val}</span>
                            {s.pulse && s.val > 0 && <span style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: s.color, boxShadow: `0 0 0 4px ${s.color}44`, animation: 'pulse 1.5s infinite' }}></span>}
                        </div>
                    </div>
                ))}
            </div>

            {/* Filters */}
            <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
                {['ALL', 'OPEN', 'IN_PROGRESS', 'RESOLVED'].map(f => (
                    <button
                        key={f}
                        onClick={() => setFilter(f)}
                        style={{
                            padding: '8px 16px',
                            borderRadius: '20px',
                            border: '1px solid #ddd',
                            backgroundColor: filter === f ? '#000' : '#fff',
                            color: filter === f ? '#fff' : '#666',
                            fontWeight: 'bold',
                            cursor: 'pointer',
                            transition: 'all 0.2s'
                        }}
                    >
                        {f === 'ALL' ? 'Show All' : f.replace('_', ' ')}
                    </button>
                ))}
            </div>

            {/* Main Data Table */}
            <div style={{ backgroundColor: '#fff', borderRadius: '15px', border: '1px solid #eee', overflow: 'hidden', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                        <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid #eee' }}>
                            <th style={{ padding: '20px', color: '#64748b', fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase' }}>Incident Type</th>
                            <th style={{ padding: '20px', color: '#64748b', fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase' }}>Reporter Details</th>
                            <th style={{ padding: '20px', color: '#64748b', fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase' }}>Live Location</th>
                            <th style={{ padding: '20px', color: '#64748b', fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase' }}>Status</th>
                            <th style={{ padding: '20px', color: '#64748b', fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase', textAlign: 'right' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredRequests.length === 0 ? (
                            <tr>
                                <td colSpan="5" style={{ padding: '60px', textAlign: 'center', color: '#94a3b8' }}>
                                    <Activity size={40} style={{ margin: '0 auto 10px', opacity: 0.2 }} />
                                    <p style={{ fontWeight: '500' }}>No incidents recorded in this category.</p>
                                </td>
                            </tr>
                        ) : (
                            filteredRequests.map((req, idx) => (
                                <tr key={req.SOSId || req.sosId || req.id || idx} style={{ borderBottom: '1px solid #f1f5f9', backgroundColor: req.status === 'OPEN' ? '#fef2f233' : 'transparent' }}>
                                    <td style={{ padding: '20px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            <div style={{ padding: '8px', borderRadius: '8px', backgroundColor: req.status === 'OPEN' ? '#fee2e2' : '#f1f5f9' }}>
                                                <AlertTriangle size={16} className={req.status === 'OPEN' ? 'text-red-600' : 'text-slate-400'} />
                                            </div>
                                            <div>
                                                <p style={{ fontWeight: 'bold', color: '#1e293b', margin: 0 }}>{req.emergencyType || 'General SOS'}</p>
                                                <p style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '2px' }}>{req.issueType || 'Urgent assistance needed'}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td style={{ padding: '20px' }}>
                                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                                            <span style={{ fontWeight: '600', color: '#334155', fontSize: '0.9rem' }}>{req.userName}</span>
                                            <span style={{ fontSize: '0.8rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                <Phone size={12} /> {req.mobileNumber || 'N/A'}
                                            </span>
                                        </div>
                                    </td>
                                    <td style={{ padding: '20px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <MapPin size={16} className="text-red-500" />
                                            <div>
                                                <p style={{ fontSize: '0.85rem', color: '#1e293b', margin: 0, maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{req.locationText || req.LocationText}</p>
                                                {(() => {
                                                    const link = req.locationLink || req.LocationLink;
                                                    const text = req.locationText || req.LocationText || '';

                                                    let href = link;
                                                    if (!href) {
                                                        // Try to extract from text if link property is missing
                                                        const match = text.match(/https:\/\/www\.google\.com\/maps\?q=[^)\s|]+/);
                                                        if (match) {
                                                            href = match[0];
                                                        } else {
                                                            // Fallback to searching the coordinates if present
                                                            const gpsMatch = text.match(/GPS:\s*(-?\d+\.\d+),\s*(-?\d+\.\d+)/);
                                                            if (gpsMatch) {
                                                                href = `https://www.google.com/maps?q=${gpsMatch[1]},${gpsMatch[2]}`;
                                                            } else {
                                                                href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(text)}`;
                                                            }
                                                        }
                                                    }

                                                    return (
                                                        <a
                                                            href={href}
                                                            target="_blank" rel="noopener noreferrer"
                                                            style={{ fontSize: '0.75rem', color: '#2563eb', fontWeight: 'bold', textDecoration: 'none' }}
                                                        >
                                                            Open Map View ↗
                                                        </a>
                                                    );
                                                })()}
                                            </div>
                                        </div>
                                    </td>
                                    <td style={{ padding: '20px' }}>
                                        <span style={{
                                            padding: '6px 12px',
                                            borderRadius: '20px',
                                            fontSize: '0.7rem',
                                            fontWeight: '900',
                                            textTransform: 'uppercase',
                                            letterSpacing: '0.05em',
                                            backgroundColor: req.status === 'OPEN' ? '#ef4444' : req.status === 'IN_PROGRESS' ? '#f59e0b' : '#10b981',
                                            color: '#fff'
                                        }}>
                                            {req.status}
                                        </span>
                                    </td>
                                    <td style={{ padding: '20px', textAlign: 'right' }}>
                                        {req.status === 'OPEN' && (
                                            <button
                                                onClick={() => handleStatusUpdate(req.SOSId || req.sosId || req.id, 'IN_PROGRESS')}
                                                style={{ padding: '8px 16px', backgroundColor: '#f59e0b', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.8rem' }}
                                            >
                                                Dispatch Team
                                            </button>
                                        )}
                                        {req.status === 'IN_PROGRESS' && (
                                            <button
                                                onClick={() => handleStatusUpdate(req.SOSId || req.sosId || req.id, 'RESOLVED')}
                                                style={{ padding: '8px 16px', backgroundColor: '#10b981', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.8rem' }}
                                            >
                                                Mark Resolved
                                            </button>
                                        )}
                                        {req.status === 'RESOLVED' && (
                                            <CheckCircle size={24} className="text-green-500" style={{ display: 'inline-block' }} />
                                        )}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <style>{`
                @keyframes pulse {
                    0% { transform: scale(0.95); opacity: 0.5; }
                    50% { transform: scale(1.05); opacity: 1; }
                    100% { transform: scale(0.95); opacity: 0.5; }
                }
            `}</style>
        </div>
    );
};

export default SOSManagement;
