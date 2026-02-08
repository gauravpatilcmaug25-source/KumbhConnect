import React, { useState, useEffect } from 'react';
import { User, Mail, Phone, Shield, Search, Filter, Loader } from 'lucide-react';
import { apiService } from '../../services/apiService';

const UserManagement = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [roleFilter, setRoleFilter] = useState("ALL");

    // Mock data with better structure
    const mockUsers = [
        { id: 1, name: 'Devotee User', email: 'devotee@mock.com', role: 'DEVOTEE', phone: '9876543210', joinedAt: '2025-01-15' },
        { id: 2, name: 'Admin User', email: 'admin@mock.com', role: 'ADMIN', phone: '1234567890', joinedAt: '2025-01-10' },
        { id: 3, name: 'Authority Officer', email: 'authority@mock.com', role: 'AUTHORITY', phone: '5556667777', joinedAt: '2025-01-12' },
        { id: 4, name: 'Devotee Pilgrim', email: 'pilgrim@mock.com', role: 'DEVOTEE', phone: '8765432109', joinedAt: '2025-01-20' },
        { id: 5, name: 'Emergency Chief', email: 'emergency@mock.com', role: 'AUTHORITY', phone: '7778889999', joinedAt: '2025-01-11' },
    ];

    useEffect(() => {
        loadUsers();
    }, []);

    const loadUsers = async () => {
        setLoading(true);
        // Try to load real users from API, fallback to mock
        const result = await apiService.getAllUsers();
        if (result.success && Array.isArray(result.data)) {
            setUsers(result.data);
        } else {
            setUsers(mockUsers);
        }
        setLoading(false);
    };

    const getRoleColor = (role) => {
        switch (role) {
            case 'ADMIN':
                return { bg: 'bg-purple-50', border: 'border-purple-200', badge: 'bg-purple-100 text-purple-700' };
            case 'AUTHORITY':
                return { bg: 'bg-blue-50', border: 'border-blue-200', badge: 'bg-blue-100 text-blue-700' };
            case 'DEVOTEE':
                return { bg: 'bg-orange-50', border: 'border-orange-200', badge: 'bg-orange-100 text-orange-700' };
            default:
                return { bg: 'bg-gray-50', border: 'border-gray-200', badge: 'bg-gray-100 text-gray-700' };
        }
    };

    const filteredUsers = users.filter(user => {
        const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            user.email.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesRole = roleFilter === 'ALL' || user.role === roleFilter;
        return matchesSearch && matchesRole;
    });

    const getRoleIcon = (role) => {
        switch (role) {
            case 'ADMIN':
                return '👨‍💼';
            case 'AUTHORITY':
                return '🚨';
            case 'DEVOTEE':
                return '🙏';
            default:
                return '👤';
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-neutral-900">User Management</h1>
                <p className="text-neutral-600 mt-1">Manage system users and permissions</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 text-white p-5 rounded-lg shadow-sm">
                    <p className="text-sm opacity-90">Total Users</p>
                    <p className="text-3xl font-bold">{users.length}</p>
                </div>
                <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-5 rounded-lg shadow-sm">
                    <p className="text-sm opacity-90">Devotees</p>
                    <p className="text-3xl font-bold">{users.filter(u => u.role === 'DEVOTEE').length}</p>
                </div>
                <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-5 rounded-lg shadow-sm">
                    <p className="text-sm opacity-90">Authority</p>
                    <p className="text-3xl font-bold">{users.filter(u => u.role === 'AUTHORITY').length}</p>
                </div>
                <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white p-5 rounded-lg shadow-sm">
                    <p className="text-sm opacity-90">Admins</p>
                    <p className="text-3xl font-bold">{users.filter(u => u.role === 'ADMIN').length}</p>
                </div>
            </div>

            {/* Search & Filter */}
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1 relative">
                    <Search size={18} className="absolute left-3 top-3 text-neutral-400" />
                    <input
                        type="text"
                        placeholder="Search by name or email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                </div>
                <div className="flex items-center gap-2 border border-neutral-300 rounded-lg px-3 py-2 bg-white">
                    <Filter size={18} className="text-neutral-400" />
                    <select
                        value={roleFilter}
                        onChange={(e) => setRoleFilter(e.target.value)}
                        className="outline-none text-sm"
                    >
                        <option value="ALL">All Roles</option>
                        <option value="DEVOTEE">Devotees</option>
                        <option value="AUTHORITY">Authority</option>
                        <option value="ADMIN">Admins</option>
                    </select>
                </div>
            </div>

            {/* Loading State */}
            {loading ? (
                <div className="flex justify-center items-center py-12">
                    <Loader size={40} className="animate-spin text-indigo-600" />
                </div>
            ) : filteredUsers.length === 0 ? (
                <div className="text-center py-12 bg-neutral-50 rounded-xl border border-neutral-200">
                    <User size={48} className="mx-auto text-neutral-300 mb-3" />
                    <p className="text-neutral-500 font-medium">No users found</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {filteredUsers.map(user => {
                        const colors = getRoleColor(user.role);
                        return (
                            <div
                                key={user.id}
                                className={`${colors.bg} border ${colors.border} p-6 rounded-xl hover:shadow-md transition-all`}
                            >
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-14 h-14 bg-gradient-to-br from-indigo-400 to-indigo-600 rounded-lg flex items-center justify-center text-white text-xl font-bold">
                                            {user.name.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-neutral-900 text-lg">{user.name}</h3>
                                            <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${colors.badge} inline-block mt-1`}>
                                                {getRoleIcon(user.role)} {user.role}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-3 mt-4 pt-4 border-t border-opacity-20">
                                    <div className="flex items-center gap-2 text-sm">
                                        <Mail size={16} className="text-indigo-600 flex-shrink-0" />
                                        <a href={`mailto:${user.email}`} className="text-neutral-700 hover:text-indigo-600 truncate">
                                            {user.email}
                                        </a>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm">
                                        <Phone size={16} className="text-indigo-600 flex-shrink-0" />
                                        <a href={`tel:${user.phone}`} className="text-neutral-700 hover:text-indigo-600">
                                            {user.phone}
                                        </a>
                                    </div>
                                    {user.joinedAt && (
                                        <div className="flex items-center gap-2 text-sm">
                                            <Shield size={16} className="text-indigo-600 flex-shrink-0" />
                                            <span className="text-neutral-600">Joined {new Date(user.joinedAt).toLocaleDateString()}</span>
                                        </div>
                                    )}
                                    {user.id && (
                                        <div className="flex items-center gap-2 text-xs">
                                            <span className="text-neutral-500">ID: <span className="font-mono font-bold text-neutral-700">#{user.id}</span></span>
                                        </div>
                                    )}
                                </div>

                                <div className="mt-4 pt-4 border-t border-opacity-20 flex gap-2">
                                    <button className="flex-1 px-3 py-2 bg-neutral-200 hover:bg-neutral-300 text-neutral-700 rounded-lg text-sm font-medium transition-colors">
                                        View Details
                                    </button>
                                    <button className="flex-1 px-3 py-2 bg-indigo-100 hover:bg-indigo-200 text-indigo-700 rounded-lg text-sm font-medium transition-colors">
                                        Manage
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default UserManagement;
