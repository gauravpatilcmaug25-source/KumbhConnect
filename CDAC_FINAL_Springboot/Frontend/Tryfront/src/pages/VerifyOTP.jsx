import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { verifyOTP } from '../services/authService';
import { Mail, ShieldCheck, ArrowRight, AlertCircle, ChevronLeft } from 'lucide-react';

const VerifyOTP = () => {
    const [otp, setOtp] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [email, setEmail] = useState('');
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        // Get email from location state (passed from Register page)
        if (location.state && location.state.email) {
            setEmail(location.state.email);
        } else {
            // If no email in state, redirect back to register
            setError('No email provided for verification. Please register again.');
            setTimeout(() => navigate('/register'), 3000);
        }
    }, [location, navigate]);

    const handleVerify = async (e) => {
        e.preventDefault();
        if (!otp || otp.length < 4) {
            setError('Please enter a valid OTP');
            return;
        }

        setError('');
        setLoading(true);
        const result = await verifyOTP(email, otp);
        setLoading(false);

        if (result.success) {
            alert('Verification Successful! You can now login.');
            navigate('/login', { state: { email } });
        } else {
            setError(result.message);
        }
    };

    return (
        <div className="min-h-screen bg-neutral-50 flex flex-col justify-center items-center p-6 font-sans relative overflow-hidden">
            {/* Background decorative elements */}
            <div className="absolute top-[-10%] right-[-5%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[100px]" />
            <div className="absolute bottom-[-10%] left-[-5%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[100px]" />

            <Link to="/register" className="fixed top-8 left-8 flex items-center gap-2 text-neutral-400 hover:text-primary font-bold transition-colors group z-10">
                <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform" /> Back to Register
            </Link>

            <div className="max-w-md w-full relative z-10">
                <div className="bg-white rounded-[2rem] p-10 md:p-12 shadow-2xl shadow-neutral-200 border border-neutral-100 backdrop-blur-sm bg-white/90">
                    <div className="text-center mb-10">
                        <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center mx-auto mb-6 text-primary">
                            <ShieldCheck size={40} />
                        </div>
                        <h2 className="text-3xl font-bold text-neutral-900 tracking-tight">Verify Your Account</h2>
                        <p className="text-neutral-500 mt-3 text-sm font-medium">
                            We've sent a verification code to <br />
                            <span className="text-neutral-900 font-bold">{email || 'your email'}</span>
                        </p>
                    </div>

                    <form className="space-y-8" onSubmit={handleVerify}>
                        {error && (
                            <div className="bg-red-50 text-red-600 p-4 rounded-xl flex items-center gap-3 text-sm font-semibold border border-red-100 animate-shake">
                                <AlertCircle size={18} /> {error}
                            </div>
                        )}

                        <div className="space-y-2">
                            <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider ml-1">Email Address (Read-only)</label>
                            <div className="relative group">
                                <Mail className="absolute left-4 top-3.5 text-neutral-300 group-focus-within:text-primary transition-colors" size={18} />
                                <input
                                    type="email"
                                    value={email}
                                    readOnly
                                    className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-neutral-50 border border-neutral-100 text-neutral-500 cursor-not-allowed outline-none font-medium"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold text-neutral-700 uppercase tracking-wider ml-1">Enter OTP</label>
                            <input
                                type="text"
                                maxLength="6"
                                placeholder="0 0 0 0 0 0"
                                className="w-full px-4 py-4 rounded-xl bg-neutral-50 border border-neutral-200 focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all text-center text-2xl font-bold tracking-[0.5em] placeholder:text-neutral-200"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                                autoFocus
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading || !otp}
                            className="w-full bg-primary hover:bg-primary-dark text-white py-4 rounded-xl text-lg font-bold shadow-xl shadow-primary/20 transition-all hover:translate-y-[-2px] active:translate-y-[0] disabled:opacity-50 disabled:translate-y-0 flex items-center justify-center gap-2 group"
                        >
                            {loading ? (
                                <span className="flex items-center gap-2">
                                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Verifying...
                                </span>
                            ) : (
                                <>
                                    Verify Account
                                    <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-10 text-center">
                        <p className="text-sm font-medium text-neutral-500">
                            Didn't receive the code?{' '}
                            <button className="text-primary hover:underline font-bold">Resend OTP</button>
                        </p>
                    </div>
                </div>
            </div>

            <style aria-hidden="true">{`
                @keyframes shake {
                    0%, 100% { transform: translateX(0); }
                    25% { transform: translateX(-5px); }
                    75% { transform: translateX(5px); }
                }
                .animate-shake {
                    animation: shake 0.2s ease-in-out 0s 2;
                }
            `}</style>
        </div>
    );
};

export default VerifyOTP;
