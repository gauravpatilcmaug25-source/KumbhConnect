import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, AlertCircle, ArrowRight, ShieldCheck, ChevronLeft } from 'lucide-react';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { login, loading } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!email || !password) {
            setError('Please enter both email and password.');
            return;
        }

        const result = await login(email, password);
        if (result.success) {
            const role = result.user.role.toUpperCase();
            if (role === 'ADMIN') navigate('/dashboard/admin');
            else if (role === 'AUTHORITY') navigate('/dashboard/authority');
            else navigate('/dashboard/devotee');
        } else {
            setError(result.message || 'Login failed. Please check your credentials.');
        }
    };

    const handleMockLogin = (type) => {
        if (type === 'devotee') { setEmail('devotee@mock.com'); setPassword('password'); }
        else if (type === 'admin') { setEmail('admin@mock.com'); setPassword('password'); }
        else if (type === 'authority') { setEmail('authority@mock.com'); setPassword('password'); }
    };

    return (
        <div className="min-h-screen bg-neutral-50 flex flex-col justify-center items-center p-6 font-sans relative overflow-hidden">
            {/* Simplified Background */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full -mr-48 -mt-48 pointer-events-none"></div>
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary/5 rounded-full -ml-48 -mb-48 pointer-events-none"></div>

            <Link to="/" className="fixed top-8 left-8 flex items-center gap-2 text-neutral-400 hover:text-primary font-bold transition-colors group z-10">
                <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform" /> Back to Home
            </Link>

            <div className="max-w-md w-full relative z-10">
                <div className="bg-white rounded-[2.5rem] p-10 md:p-12 shadow-xl shadow-neutral-200 border border-neutral-100">
                    <div className="flex flex-col items-center text-center mb-10">
                        <div className="w-16 h-16 bg-primary text-white rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20 mb-6">
                            <Lock size={32} />
                        </div>
                        <h2 className="text-3xl font-bold text-neutral-900 tracking-tight">Kumbh Connect</h2>
                        <p className="text-neutral-500 mt-2 font-medium">Please sign in to your dashboard</p>
                    </div>

                    <form className="space-y-6" onSubmit={handleSubmit}>
                        {error && (
                            <div className="bg-red-50 text-red-600 p-4 rounded-xl flex items-center gap-3 text-sm font-bold border border-red-100">
                                <AlertCircle size={18} /> {error}
                            </div>
                        )}

                        <div className="space-y-4 text-left">
                            <div className="space-y-1.5">
                                <label className="text-[10px] uppercase font-black tracking-widest text-neutral-400 ml-1">Email Identifier</label>
                                <div className="relative">
                                    <Mail className="absolute left-4 top-4 text-neutral-300" size={18} />
                                    <input
                                        type="email"
                                        className="w-full pl-11 pr-4 py-4 rounded-2xl bg-neutral-50 border-none focus:ring-4 focus:ring-primary/10 outline-none font-bold"
                                        placeholder="you@email.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-[10px] uppercase font-black tracking-widest text-neutral-400 ml-1">Security Key</label>
                                <div className="relative">
                                    <Lock className="absolute left-4 top-4 text-neutral-300" size={18} />
                                    <input
                                        type="password"
                                        className="w-full pl-11 pr-4 py-4 rounded-2xl bg-neutral-50 border-none focus:ring-4 focus:ring-primary/10 outline-none font-bold"
                                        placeholder="••••••••"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full btn-primary py-5 rounded-2xl text-lg font-black tracking-widest flex items-center justify-center gap-3 relative shadow-xl shadow-primary/30"
                        >
                            {loading ? <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : <>SIGN IN</>}
                        </button>
                    </form>

                    <p className="mt-8 text-center text-sm font-bold text-neutral-400">
                        Don't have an account? <Link to="/register" className="text-primary hover:underline ml-1">Signup for Kumbh</Link>
                    </p>

                    <div className="mt-12 pt-8 border-t border-neutral-50">
                        <p className="text-center text-[10px] font-black uppercase tracking-[0.2em] text-neutral-300 mb-6">Quick Portal Pass</p>
                        <div className="flex justify-center gap-2">
                            {['devotee', 'admin', 'authority'].map(type => (
                                <button
                                    key={type}
                                    onClick={() => handleMockLogin(type)}
                                    className="px-4 py-2 bg-neutral-50 hover:bg-neutral-100 rounded-xl text-[10px] font-black uppercase text-neutral-400 hover:text-primary transition-all"
                                >
                                    {type}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="mt-10 flex items-center justify-center gap-2 text-neutral-300">
                    <ShieldCheck size={16} />
                    <span className="text-[10px] font-bold uppercase tracking-widest">Secured by Temple Protocol</span>
                </div>
            </div>
        </div>
    );
};

export default Login;
