import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../context/AuthContext';
import apiService from '../services/apiService';
import { ShieldCheck, MapPin, CreditCard, ChevronLeft, CheckCircle, Package, ArrowRight, Zap } from 'lucide-react';
import { getImageUrl } from '../utils/imageUrl';

const Checkout = () => {
  const navigate = useNavigate();
  const { cart, totalAmount, clearCart, loading: cartLoading } = useCart();
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    mobileNumber: user?.mobileNumber || '',
    address: '',
    city: 'Nashik',
    zipCode: '',
    state: 'Maharashtra'
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [currentOrderId, setCurrentOrderId] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear field error when user starts typing
    if (fieldErrors[name]) {
      setFieldErrors(prev => ({ ...prev, [name]: '' }));
    }
    // Clear general error
    if (error) setError(null);
  };

  const validateForm = () => {
    const errors = {};

    // Validate full name
    if (!formData.fullName || formData.fullName.trim().length < 2) {
      errors.fullName = 'Please enter your full name (minimum 2 characters)';
    }

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email || !emailRegex.test(formData.email.trim())) {
      errors.email = 'Please enter a valid email address';
    }

    // Validate mobile number (10 digits)
    const mobileRegex = /^[0-9]{10}$/;
    const cleanMobile = formData.mobileNumber.replace(/\D/g, '');
    if (!cleanMobile || !mobileRegex.test(cleanMobile)) {
      errors.mobileNumber = 'Mobile number must be exactly 10 digits';
    }

    // Validate address
    if (!formData.address || formData.address.trim().length < 10) {
      errors.address = 'Please enter complete address (minimum 10 characters)';
    }

    // Validate city
    if (!formData.city || formData.city.trim().length < 2) {
      errors.city = 'Please enter a valid city name';
    }

    // Validate zip code (6 digits for India)
    const zipRegex = /^[0-9]{6}$/;
    if (!formData.zipCode || !zipRegex.test(formData.zipCode.trim())) {
      errors.zipCode = 'ZIP code must be exactly 6 digits';
    }

    // Check if cart is empty
    if (cart.length === 0) {
      setError('Your temple bag is empty. Please add items before checkout.');
      return false;
    }

    // If there are any errors, set them and return false
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setError('Please correct the highlighted fields before proceeding.');
      return false;
    }

    setFieldErrors({});
    setError(null);
    return true;
  };

  const handlePlaceOrder = async () => {
    if (!validateForm()) return;

    setLoading(true);
    setError(null);

    try {
      if (!window.Razorpay) {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.async = true;
        document.body.appendChild(script);
        await new Promise((resolve) => { script.onload = resolve; });
      }

      const options = {
        key: 'rzp_test_RyvryxzVfK0Oi9',
        amount: totalAmount * 100,
        currency: 'INR',
        name: 'KumbhConnect',
        description: 'Sacred Items Purchase',
        handler: async function (response) {
          const orderResult = await apiService.placeOrder(user.userId);
          if (orderResult.success) {
            setCurrentOrderId(orderResult.data?.id);
            await clearCart();
            setSuccess(true);
            setTimeout(() => { navigate('/dashboard/devotee/orders'); }, 3000);
          } else {
            setError(orderResult.message || 'Order creation failed post-payment.');
            setLoading(false);
          }
        },
        prefill: {
          name: formData.fullName,
          email: formData.email,
          contact: formData.mobileNumber
        },
        theme: { color: '#1E3A8A' },
        modal: { ondismiss: () => { setLoading(false); } }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();

    } catch (err) {
      setError('Payment initialization failed.');
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white p-6">
        <div className="text-center max-w-md animate-fade-in">
          <div className="w-24 h-24 bg-green-100 rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 text-green-600 shadow-xl shadow-green-100">
            <CheckCircle size={48} />
          </div>
          <h2 className="text-4xl font-black text-neutral-900 mb-4 tracking-tighter">ORDER SANCTIFIED!</h2>
          <p className="text-neutral-500 font-medium mb-10 leading-relaxed">Your order has been placed in the temple delivery queue. Redirecting you to your archives...</p>
          <div className="bg-neutral-50 p-4 rounded-2xl font-black text-xs uppercase tracking-widest text-neutral-400 border border-neutral-100 italic">
            Reference ID: {currentOrderId || 'Fetching...'}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-neutral-50 min-h-screen pb-20">
      {/* --- CHECKOUT HEADER --- */}
      <div className="bg-white border-b border-neutral-100 py-8 px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to="/cart" className="flex items-center gap-2 text-neutral-400 hover:text-indigo-600 font-black text-[10px] uppercase tracking-widest transition-colors mb-2">
            <ChevronLeft size={16} /> Return to Bag
          </Link>
          <div className="flex items-center gap-3">
            <ShieldCheck className="text-indigo-600" size={24} />
            <span className="font-black text-xs uppercase tracking-[0.2em] text-neutral-300">Secured Checkout</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 mt-12 text-left">
        <div className="grid lg:grid-cols-12 gap-12">

          {/* --- LEFT: FORMS --- */}
          <div className="lg:col-span-8 space-y-10">
            <section className="glass-card bg-white p-10 border-none shadow-2xl rounded-[3rem]">
              <div className="flex items-center gap-4 mb-10">
                <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center">
                  <MapPin size={24} />
                </div>
                <h2 className="text-2xl font-black text-neutral-900 tracking-tight">Delivery Sanctuary</h2>
              </div>

              {error && (
                <div className="bg-red-50 text-red-500 p-4 rounded-xl text-xs font-black uppercase mb-8 border border-red-100">
                  {error}
                </div>
              )}

              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Full Pilgrim Name *</label>
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    className={`w-full px-6 py-4 rounded-2xl bg-neutral-100 border-2 ${fieldErrors.fullName ? 'border-red-500 focus:ring-red-500/10' : 'border-transparent focus:ring-indigo-500/10'} focus:ring-4 font-bold outline-none transition-all`}
                    placeholder="E.g. Rajesh Kumar"
                  />
                  {fieldErrors.fullName && <p className="text-red-500 text-xs font-bold ml-1 mt-1">{fieldErrors.fullName}</p>}
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Connectivity (Mobile) *</label>
                  <input
                    type="tel"
                    name="mobileNumber"
                    value={formData.mobileNumber}
                    onChange={handleInputChange}
                    className={`w-full px-6 py-4 rounded-2xl bg-neutral-100 border-2 ${fieldErrors.mobileNumber ? 'border-red-500 focus:ring-red-500/10' : 'border-transparent focus:ring-indigo-500/10'} focus:ring-4 font-bold outline-none transition-all`}
                    placeholder="10 digit mobile number"
                    maxLength="10"
                  />
                  {fieldErrors.mobileNumber && <p className="text-red-500 text-xs font-bold ml-1 mt-1">{fieldErrors.mobileNumber}</p>}
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Email Address *</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className={`w-full px-6 py-4 rounded-2xl bg-neutral-100 border-2 ${fieldErrors.email ? 'border-red-500 focus:ring-red-500/10' : 'border-transparent focus:ring-indigo-500/10'} focus:ring-4 font-bold outline-none transition-all`}
                    placeholder="your@email.com"
                  />
                  {fieldErrors.email && <p className="text-red-500 text-xs font-bold ml-1 mt-1">{fieldErrors.email}</p>}
                </div>
                <div className="md:col-span-2 space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Complete Address *</label>
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    className={`w-full px-6 py-4 rounded-2xl bg-neutral-100 border-2 ${fieldErrors.address ? 'border-red-500 focus:ring-red-500/10' : 'border-transparent focus:ring-indigo-500/10'} focus:ring-4 font-bold outline-none h-32 resize-none transition-all`}
                    placeholder="Street, Sector, Landmark..."
                  ></textarea>
                  {fieldErrors.address && <p className="text-red-500 text-xs font-bold ml-1 mt-1">{fieldErrors.address}</p>}
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">City / Region *</label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    className={`w-full px-6 py-4 rounded-2xl bg-neutral-100 border-2 ${fieldErrors.city ? 'border-red-500 focus:ring-red-500/10' : 'border-transparent focus:ring-indigo-500/10'} focus:ring-4 font-bold outline-none transition-all`}
                  />
                  {fieldErrors.city && <p className="text-red-500 text-xs font-bold ml-1 mt-1">{fieldErrors.city}</p>}
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Area Code (ZIP) *</label>
                  <input
                    type="text"
                    name="zipCode"
                    value={formData.zipCode}
                    onChange={handleInputChange}
                    className={`w-full px-6 py-4 rounded-2xl bg-neutral-100 border-2 ${fieldErrors.zipCode ? 'border-red-500 focus:ring-red-500/10' : 'border-transparent focus:ring-indigo-500/10'} focus:ring-4 font-bold outline-none transition-all`}
                    placeholder="6 digit PIN code"
                    maxLength="6"
                  />
                  {fieldErrors.zipCode && <p className="text-red-500 text-xs font-bold ml-1 mt-1">{fieldErrors.zipCode}</p>}
                </div>
              </div>
            </section>

            <div className="bg-indigo-900 rounded-[2.5rem] p-10 text-white flex items-center justify-between group overflow-hidden relative border border-white/10">
              <div className="relative z-10 max-w-md">
                <h3 className="text-xl font-black mb-2 flex items-center gap-2 uppercase tracking-tighter">
                  <Zap size={20} className="text-orange-500" /> Instant Processing
                </h3>
                <p className="text-indigo-200 text-sm font-medium leading-relaxed">Orders during the Kumbh Mela are fast-tracked for temple delivery within 24-48 hours.</p>
              </div>
              <Package size={80} className="text-white/5 absolute right-4 group-hover:scale-110 transition-transform" />
            </div>
          </div>

          {/* --- RIGHT: SUMMARY --- */}
          <div className="lg:col-span-4">
            <div className="glass-card bg-white p-10 border-none shadow-2xl rounded-[3rem] sticky top-24">
              <h2 className="text-2xl font-black mb-8 border-b pb-6 uppercase tracking-tighter">Sacred Sum</h2>

              <div className="space-y-6 mb-10 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                {cart.map(item => (
                  <div key={item.id} className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-neutral-100 rounded-xl overflow-hidden shadow-inner flex-shrink-0">
                      <img src={getImageUrl(item.imageUrl)} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 overflow-hidden">
                      <h4 className="font-bold text-neutral-800 text-sm truncate">{item.name}</h4>
                      <p className="text-[10px] uppercase font-black text-gray-400">Qty • {item.quantity}</p>
                    </div>
                    <p className="font-black text-neutral-900 text-sm whitespace-nowrap">₹{(item.price * item.quantity).toLocaleString()}</p>
                  </div>
                ))}
              </div>

              <div className="space-y-3 pb-8 border-b border-dashed mb-10">
                <div className="flex justify-between font-bold text-neutral-500">
                  <span className="uppercase text-[10px] tracking-widest">Base Value</span>
                  <span className="text-neutral-900 font-bold">₹{totalAmount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between font-bold text-neutral-500">
                  <span className="uppercase text-[10px] tracking-widest">Vessel Logistics</span>
                  <span className="text-green-500 font-black">COMPLIMENTARY</span>
                </div>
              </div>

              <div className="flex justify-between items-center mb-10">
                <span className="text-lg font-black text-neutral-400 uppercase tracking-tighter">Final Tribute</span>
                <span className="text-4xl font-black text-indigo-600 tracking-tighter">₹{totalAmount.toLocaleString()}</span>
              </div>

              <button
                onClick={handlePlaceOrder}
                disabled={loading || cartLoading}
                className="w-full btn-premium py-6 rounded-[2rem] text-sm uppercase tracking-[0.3em] flex items-center justify-center gap-4 group"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    PAY & FINALIZE
                    <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform" />
                  </>
                )}
              </button>

              <div className="mt-8 text-center">
                <p className="text-[10px] font-black uppercase tracking-widest text-neutral-300">By paying, you agree to sacred commerce terms.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #E5E7EB; border-radius: 10px; }
      `}</style>
    </div>
  );
};

export default Checkout;
