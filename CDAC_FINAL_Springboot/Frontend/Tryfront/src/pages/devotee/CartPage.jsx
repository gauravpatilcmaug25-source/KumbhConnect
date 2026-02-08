import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../hooks/useCart';
import { useAuth } from '../../context/AuthContext';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, ShieldCheck, Truck, RotateCcw, AlertCircle, ShoppingCart } from 'lucide-react';
import { getImageUrl } from '../../utils/imageUrl';

const CartPage = () => {
    const { cart, removeFromCart, updateQuantity, totalAmount, loading: cartLoading } = useCart();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [couponCode, setCouponCode] = useState('');
    const [appliedCoupon, setAppliedCoupon] = useState(null);

    const handleCheckout = () => {
        if (!user) {
            navigate('/login');
            return;
        }
        navigate('/checkout');
    };

    const discount = appliedCoupon ? totalAmount * 0.1 : 0;
    const shippingFee = totalAmount > 500 || totalAmount === 0 ? 0 : 50;
    const grandTotal = totalAmount - discount + shippingFee;

    if (cart.length === 0) {
        return (
            <div className="min-h-[80vh] flex flex-col items-center justify-center p-6 bg-white font-sans">
                <div className="w-32 h-32 bg-neutral-50 rounded-full flex items-center justify-center mb-10 relative">
                    <ShoppingCart size={48} className="text-neutral-200" />
                    <div className="absolute top-0 right-0 w-8 h-8 bg-primary rounded-full border-4 border-white"></div>
                </div>
                <h2 className="text-3xl font-bold text-neutral-800 mb-4 tracking-tight">Your cart is peaceful</h2>
                <p className="text-neutral-400 mb-10 text-center max-w-sm font-medium leading-relaxed">
                    It seems you haven't selected any sacred artifacts yet. The marketplace is full of divine items waiting for you.
                </p>
                <Link to="/products" className="group flex items-center gap-3 bg-neutral-900 text-white px-10 py-5 rounded-2xl font-bold transition-all hover:bg-primary hover:shadow-xl hover:shadow-primary/20 active:scale-95">
                    Explore Marketplace <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-neutral-50/50 pb-24 font-sans text-neutral-900">
            {/* --- PREMIUM HEADER --- */}
            <div className="bg-white border-b border-neutral-100 py-16 px-6">
                <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-end gap-6">
                    <div className="text-left">
                        <div className="flex items-center gap-2 mb-3">
                            <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">Live Checkout</span>
                        </div>
                        <h1 className="text-4xl font-bold text-neutral-900 tracking-tight">Your Sacred Bag</h1>
                        <p className="text-neutral-500 mt-2 font-medium">Review your items before proceeding to the holy dip.</p>
                    </div>
                    <div className="flex gap-10">
                        <div className="text-right">
                            <p className="text-[10px] font-bold text-neutral-300 uppercase tracking-widest mb-1">Total Items</p>
                            <p className="text-3xl font-bold text-neutral-800 tracking-tighter">{cart.length}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-[10px] font-bold text-neutral-300 uppercase tracking-widest mb-1">Current Bag Value</p>
                            <p className="text-3xl font-bold text-primary tracking-tighter">₹{totalAmount.toLocaleString()}</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-6 -mt-10">
                <div className="grid lg:grid-cols-12 gap-10 items-start">

                    {/* --- CART ITEMS LIST --- */}
                    <div className="lg:col-span-8 space-y-6">
                        <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-neutral-200/50 border border-neutral-100 overflow-hidden">
                            <div className="divide-y divide-neutral-50">
                                {cart.map((item) => (
                                    <div key={item.productId || item.id} className="p-8 hover:bg-neutral-50/30 transition-all group">
                                        <div className="flex flex-col sm:flex-row gap-8 items-center text-left">
                                            {/* Product Image */}
                                            <div className="w-28 h-28 bg-neutral-50 rounded-[2rem] overflow-hidden flex-shrink-0 shadow-sm border border-neutral-100 group-hover:scale-105 transition-transform">
                                                <img
                                                    src={getImageUrl(item.imageUrl || item.image)}
                                                    alt={item.name}
                                                    className="w-full h-full object-cover"
                                                    onError={(e) => { e.target.src = 'https://placehold.co/200x200?text=Sacred+Item'; }}
                                                />
                                            </div>

                                            {/* Product Details */}
                                            <div className="flex-1 min-w-0">
                                                <h3 className="font-bold text-neutral-800 text-xl mb-1 group-hover:text-primary transition-colors truncate">{item.name}</h3>
                                                <div className="flex items-center gap-3 text-xs font-bold text-neutral-400 uppercase tracking-widest">
                                                    <span>₹{item.price} per unit</span>
                                                    <span className="w-1 h-1 bg-neutral-200 rounded-full"></span>
                                                    <span className={item.stock > 0 ? 'text-emerald-500' : 'text-red-500'}>
                                                        {item.stock > 0 ? 'In Stock' : 'Out of Stock'}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Quantity & Actions */}
                                            <div className="flex flex-col items-center sm:items-end gap-5">
                                                <div className="flex items-center bg-neutral-100/50 p-1.5 rounded-2xl border border-neutral-100 shadow-inner">
                                                    <button
                                                        onClick={() => updateQuantity(item.productId || item.id, item.quantity - 1)}
                                                        disabled={cartLoading}
                                                        className="w-10 h-10 rounded-xl flex items-center justify-center bg-white shadow-sm text-neutral-400 hover:text-red-500 transition-all font-bold active:scale-90 disabled:opacity-50"
                                                        title="Decrease quantity"
                                                    >
                                                        <Minus size={16} />
                                                    </button>
                                                    <span className="w-12 text-center font-bold text-neutral-800 text-lg">{item.quantity}</span>
                                                    <button
                                                        onClick={() => updateQuantity(item.productId || item.id, item.quantity + 1)}
                                                        disabled={cartLoading || item.quantity >= item.stock}
                                                        className="w-10 h-10 rounded-xl flex items-center justify-center bg-white shadow-sm text-neutral-400 hover:text-primary transition-all font-bold active:scale-90 disabled:opacity-50"
                                                        title={item.quantity >= item.stock ? "Maximum stock reached" : "Increase quantity"}
                                                    >
                                                        <Plus size={16} />
                                                    </button>
                                                </div>

                                                <div className="flex items-center gap-6">
                                                    <p className="font-bold text-neutral-900 text-lg">₹{(item.price * item.quantity).toLocaleString()}</p>
                                                    <button
                                                        onClick={() => removeFromCart(item.productId || item.id)}
                                                        className="p-2 text-neutral-300 hover:text-red-500 transition-colors"
                                                        title="Remove from bag"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Trust Badges */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                            {[
                                { icon: Truck, text: 'Expedited Delivery', sub: 'To any Akhada' },
                                { icon: RotateCcw, text: 'Easy Exchange', sub: 'Non-ritual items' },
                                { icon: ShieldCheck, text: 'Temple Assured', sub: 'Genuinely Blessed' }
                            ].map((b, i) => (
                                <div key={i} className="bg-white p-8 rounded-[2rem] border border-neutral-100 shadow-sm flex flex-col items-center gap-3 text-center group hover:bg-neutral-50 transition-colors">
                                    <div className="w-12 h-12 bg-neutral-50 text-neutral-400 flex items-center justify-center rounded-2xl group-hover:bg-white group-hover:text-primary group-hover:rotate-6 transition-all shadow-sm">
                                        <b.icon size={24} />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-neutral-800 mb-1">{b.text}</p>
                                        <p className="text-[9px] font-bold text-neutral-400 uppercase tracking-widest">{b.sub}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* --- SUMMARY SIDEBAR --- */}
                    <div className="lg:col-span-4 space-y-8">
                        <div className="bg-white rounded-[3rem] p-10 shadow-2xl shadow-neutral-200/60 border border-neutral-100 sticky top-10">
                            <h2 className="text-xl font-bold text-neutral-800 mb-8 border-b border-neutral-50 pb-6 flex items-center gap-3">
                                <ShoppingBag className="text-primary" /> Manifest Summary
                            </h2>

                            <div className="space-y-5 mb-10">
                                <div className="flex justify-between items-center text-sm font-bold">
                                    <span className="text-neutral-400 uppercase tracking-widest">Subtotal</span>
                                    <span className="text-neutral-800">₹{totalAmount.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-center text-sm font-bold">
                                    <span className="text-neutral-400 uppercase tracking-widest">Ritual Handling</span>
                                    <span className={`font-bold ${shippingFee === 0 ? 'text-emerald-500' : 'text-neutral-800'}`}>
                                        {shippingFee === 0 ? 'GRATIS' : `₹${shippingFee}`}
                                    </span>
                                </div>
                                {appliedCoupon && (
                                    <div className="flex justify-between items-center text-sm font-bold text-emerald-500 bg-emerald-50 px-4 py-3 rounded-xl border border-emerald-100">
                                        <span className="uppercase tracking-widest">Devotion Discount (10%)</span>
                                        <span>-₹{discount.toLocaleString()}</span>
                                    </div>
                                )}
                            </div>

                            <div className="space-y-4 mb-10">
                                <p className="text-[10px] font-black text-neutral-300 uppercase tracking-[0.2em] ml-1">Spiritual Coupon</p>
                                <div className="flex gap-2 p-1.5 bg-neutral-50 rounded-2xl border border-neutral-100">
                                    <input
                                        className="flex-1 bg-transparent px-4 py-3 text-xs font-bold uppercase outline-none placeholder:text-neutral-300"
                                        placeholder="KUMBH10"
                                        value={couponCode}
                                        onChange={(e) => setCouponCode(e.target.value)}
                                    />
                                    <button
                                        onClick={() => {
                                            if (couponCode.toUpperCase() === 'KUMBH10') setAppliedCoupon('KUMBH10');
                                            else alert('This code is not blessed.');
                                        }}
                                        className="bg-neutral-900 text-white px-6 py-3 rounded-xl text-[10px] font-bold uppercase transition-all hover:bg-black active:scale-95 shadow-lg shadow-neutral-200"
                                    >
                                        Apply
                                    </button>
                                </div>
                            </div>

                            <div className="pt-8 border-t border-neutral-50 flex flex-col gap-1 mb-10 text-right">
                                <span className="font-bold text-neutral-300 text-[10px] uppercase tracking-[0.2em]">Total Contribution Due</span>
                                <span className="text-4xl font-bold text-primary tracking-tighter">₹{grandTotal.toLocaleString()}</span>
                            </div>

                            <button
                                onClick={handleCheckout}
                                disabled={cartLoading}
                                className="w-full bg-neutral-900 text-white py-6 rounded-[2rem] font-bold shadow-xl shadow-neutral-200 hover:bg-primary transition-all flex items-center justify-center gap-4 relative overflow-hidden group active:scale-95 disabled:opacity-50"
                            >
                                {cartLoading ? (
                                    <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin"></div>
                                ) : (
                                    <>
                                        <span className="uppercase tracking-widest text-[11px] font-black">Sacred Checkout</span>
                                        <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform" />
                                    </>
                                )}
                            </button>

                            <div className="mt-8 flex items-center justify-center gap-2 text-neutral-300 bg-neutral-50 py-3 rounded-2xl border border-neutral-100">
                                <ShieldCheck size={16} />
                                <span className="text-[9px] font-black uppercase tracking-[0.2em]">Divine Trust Guaranteed</span>
                            </div>
                        </div>

                        {/* Note */}
                        <div className="bg-orange-50 border border-orange-100 p-6 rounded-[2rem] flex items-start gap-4">
                            <AlertCircle className="text-orange-500 shrink-0" size={20} />
                            <p className="text-[10px] text-orange-700 font-bold uppercase leading-relaxed tracking-wide">
                                Please note: Final products may vary slightly in color as they are blessed in sacred ritual conditions.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CartPage;
