import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { register } from '../services/authService';
import { User, Mail, Phone, Lock, UserCheck, AlertCircle, ChevronLeft, ShieldCheck, Settings } from 'lucide-react';

const Register = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        mobileNumber: '',
        password: '',
        confirmPassword: '',
        role: 'USER'
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        let finalValue = value;

        // For mobile number, remove any non-digit characters and limit to 10 digits
        if (name === 'mobileNumber') {
            finalValue = value.replace(/\D/g, '').slice(0, 10);
        }

        setFormData(prev => ({ ...prev, [name]: finalValue }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // Validate all required fields
        if (!formData.name?.trim()) {
            setError('Name is required');
            return;
        }

        if (!formData.email?.trim()) {
            setError('Email is required');
            return;
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            setError('Please enter a valid email address');
            return;
        }

        if (!formData.mobileNumber?.trim()) {
            setError('Mobile number is required');
            return;
        }

        // Validate mobile number (Exactly 10 digits, starts with 6-9)
        const mobileRegex = /^[6-9]\d{9}$/;
        if (!mobileRegex.test(formData.mobileNumber)) {
            setError('Mobile number must be exactly 10 digits and start with 6, 7, 8, or 9');
            return;
        }

        if (!formData.password) {
            setError('Password is required');
            return;
        }

        if (formData.password.length < 6) {
            setError('Password must be at least 6 characters long');
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        // Validate role selection
        if (!formData.role || !['USER', 'AUTHORITY', 'ADMIN'].includes(formData.role)) {
            setError('Please select a valid role');
            return;
        }

        setLoading(true);
        const result = await register(formData);
        setLoading(false);

        if (result.success) {
            // Force everyone to verify OTP
            alert('Registration details sensitive! We have sent an OTP for verification.');
            navigate('/verify-otp', { state: { email: formData.email } });
        } else {
            // Even if there's an error, user might be in database
            // Show error but also offer to try login
            const shouldTryLogin = window.confirm(
                `Registration error: ${result.message}\n\nThe user might still exist in the database. Would you like to try logging in?`
            );
            if (shouldTryLogin) {
                navigate('/login', { state: { email: formData.email } });
            } else {
                setError(result.message || 'Registration failed. Please try again.');
            }
        }
    };

    const roles = [
        { id: 'USER', label: 'User', icon: User },
        { id: 'AUTHORITY', label: 'Authority', icon: ShieldCheck },
        { id: 'ADMIN', label: 'Admin', icon: Settings }
    ];

    return (
        <div className="min-h-screen bg-neutral-50 flex flex-col justify-center items-center p-6 font-sans relative overflow-hidden">
            <Link to="/" className="fixed top-8 left-8 flex items-center gap-2 text-neutral-400 hover:text-primary font-bold transition-colors group z-10">
                <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform" /> Home
            </Link>

            <div className="max-w-xl w-full relative z-10">
                <div className="bg-white rounded-[2rem] p-10 md:p-12 shadow-lg shadow-neutral-200 border border-neutral-100">
                    <div className="text-center mb-10">
                        <h2 className="text-2xl font-bold text-neutral-900 tracking-tight">Join Kumbh Connect</h2>
                        <p className="text-neutral-500 mt-2 text-sm font-medium">Select your role and provide your details</p>
                    </div>

                    <form className="space-y-6" onSubmit={handleSubmit}>
                        {error && (
                            <div className="bg-red-50 text-red-600 p-4 rounded-xl flex items-center gap-3 text-sm font-semibold border border-red-100">
                                <AlertCircle size={18} /> {error}
                            </div>
                        )}

                        {/* Simple Role Selector */}
                        <div className="grid grid-cols-3 gap-3 mb-8">
                            {roles.map((r) => {
                                const Icon = r.icon;
                                return (
                                    <button
                                        key={r.id}
                                        type="button"
                                        onClick={() => setFormData({ ...formData, role: r.id })}
                                        className={`flex flex-col items-center gap-2 py-4 rounded-xl text-xs font-semibold transition-all border ${formData.role === r.id
                                            ? 'bg-primary text-white border-primary shadow-sm'
                                            : 'bg-white text-neutral-400 border-neutral-200 hover:bg-neutral-50'
                                            }`}
                                    >
                                        <Icon size={20} />
                                        {r.label}
                                    </button>
                                );
                            })}
                        </div>

                        <div className="grid md:grid-cols-2 gap-6 text-left">
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-neutral-700 ml-1">Full Name</label>
                                <div className="relative">
                                    <User className="absolute left-4 top-3.5 text-neutral-300" size={18} />
                                    <input
                                        type="text"
                                        name="name"
                                        required
                                        className="w-full pl-11 pr-4 py-3 rounded-xl bg-neutral-50 border border-neutral-200 focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all"
                                        placeholder="Rajesh Kumar"
                                        value={formData.name}
                                        onChange={handleInputChange}
                                    />
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-bold text-neutral-700 ml-1">Contact No. (10 digits)</label>
                                <div className="relative">
                                    <Phone className="absolute left-4 top-3.5 text-neutral-300" size={18} />
                                    <input
                                        type="text"
                                        name="mobileNumber"
                                        required
                                        inputMode="numeric"
                                        maxLength="10"
                                        className="w-full pl-11 pr-4 py-3 rounded-xl bg-neutral-50 border border-neutral-200 focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all"
                                        placeholder="9876543210"
                                        value={formData.mobileNumber}
                                        onChange={handleInputChange}
                                    />
                                    <span className="text-[10px] text-neutral-400 ml-1 mt-1 block">Starts with 6, 7, 8, or 9 (exactly 10 digits)</span>
                                </div>
                            </div>

                            <div className="md:col-span-2 space-y-1">
                                <label className="text-xs font-bold text-neutral-700 ml-1">Email Address</label>
                                <div className="relative">
                                    <Mail className="absolute left-4 top-3.5 text-neutral-300" size={18} />
                                    <input
                                        type="email"
                                        name="email"
                                        required
                                        className="w-full pl-11 pr-4 py-3 rounded-xl bg-neutral-50 border border-neutral-200 focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all"
                                        placeholder="you@email.com"
                                        value={formData.email}
                                        onChange={handleInputChange}
                                    />
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-bold text-neutral-700 ml-1">Password</label>
                                <div className="relative">
                                    <Lock className="absolute left-4 top-3.5 text-neutral-300" size={18} />
                                    <input
                                        type="password"
                                        name="password"
                                        required
                                        className="w-full pl-11 pr-4 py-3 rounded-xl bg-neutral-50 border border-neutral-200 focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all"
                                        placeholder="••••••••"
                                        value={formData.password}
                                        onChange={handleInputChange}
                                    />
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-bold text-neutral-700 ml-1">Confirm Password</label>
                                <div className="relative">
                                    <UserCheck className="absolute left-4 top-3.5 text-neutral-300" size={18} />
                                    <input
                                        type="password"
                                        name="confirmPassword"
                                        required
                                        className="w-full pl-11 pr-4 py-3 rounded-xl bg-neutral-50 border border-neutral-200 focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all"
                                        placeholder="••••••••"
                                        value={formData.confirmPassword}
                                        onChange={handleInputChange}
                                    />
                                </div>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-primary hover:bg-primary-dark text-white py-4 rounded-xl text-md font-bold shadow-md shadow-primary/20 transition-all active:scale-[0.98] disabled:opacity-50"
                        >
                            {loading ? "Registering..." : "Create Account"}
                        </button>
                    </form>

                    <p className="mt-8 text-center text-sm font-medium text-neutral-500">
                        Already have an account? <Link to="/login" className="text-primary hover:underline ml-1">Login</Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Register;
