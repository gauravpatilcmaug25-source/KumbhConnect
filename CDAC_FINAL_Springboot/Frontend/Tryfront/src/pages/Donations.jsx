import React, { useState } from 'react';
import { Heart, Download, CheckCircle, User, Phone, MapPin, CreditCard, ShieldCheck } from 'lucide-react';
import { apiService } from '../services/apiService';

const Donations = () => {
  const [formData, setFormData] = useState({
    donorName: '',
    mobileNumber: '',
    address: '',
    amount: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleDonation = async (e) => {
    e.preventDefault();
    if (!formData.donorName || !formData.mobileNumber || !formData.amount) {
      setError('Required fields are missing.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const paymentResult = await apiService.processDonationPayment(parseFloat(formData.amount), formData);
      if (!paymentResult.success) {
        setError(paymentResult.message || 'Payment processing failed.');
        setLoading(false);
        return;
      }

      const donationData = {
        donorName: formData.donorName,
        mobileNumber: formData.mobileNumber,
        address: formData.address || '',
        amount: parseFloat(formData.amount),
        paymentId: paymentResult.data.paymentId
      };

      const result = await apiService.createDonation(donationData);
      if (result.success) {
        setSuccess(result.data);
        setFormData({ donorName: '', mobileNumber: '', address: '', amount: '' });
        // Auto-download invoice after a short delay to show success message
        setTimeout(() => {
          handleDownloadInvoice(result.data.donationId || result.data.id);
        }, 2000);
      } else {
        setError(result.message || 'Error recording the donation.');
      }
    } catch (error) {
      setError('An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadInvoice = async (donationId) => {
    await apiService.downloadDonationInvoice(donationId);
  };

  const predefinedAmounts = [101, 501, 1001, 2100, 5100];

  return (
    <div className="min-h-screen bg-neutral-50 pb-24 font-sans text-neutral-900">
      {/* --- CLEAN HEADER --- */}
      <div className="bg-white border-b border-neutral-100 py-16 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="w-16 h-16 bg-pink-50 text-pink-500 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-sm shadow-pink-100">
            <Heart size={32} />
          </div>
          <h1 className="text-3xl font-bold text-neutral-900 tracking-tight mb-4">Divine Contribution</h1>
          <p className="text-neutral-500 font-medium max-w-lg mx-auto leading-relaxed italic">"Your generosity supports the world's largest gathering of faith and humanity."</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 -mt-8">
        <div className="grid lg:grid-cols-12 gap-10 items-start">

          {/* --- DONATION FORM --- */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-[2.5rem] p-10 shadow-xl border border-neutral-100 relative overflow-hidden">
              {success && (
                <div className="absolute inset-0 bg-green-500/95 backdrop-blur-sm z-50 flex items-center justify-center text-white p-10 text-center animate-fade-in">
                  <div className="max-w-xs">
                    <CheckCircle size={56} className="mx-auto mb-6" />
                    <h2 className="text-2xl font-bold mb-2">Thank You!</h2>
                    <p className="font-medium opacity-90 mb-8">₹{success.amount} has been successfully donated for the Kumbh Seva.</p>
                    <button
                      onClick={() => handleDownloadInvoice(success.donationId)}
                      className="w-full py-4 bg-white text-green-600 rounded-2xl font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2"
                    >
                      <Download size={16} /> Get Digital Receipt
                    </button>
                    <button onClick={() => setSuccess(null)} className="mt-4 text-[10px] font-bold uppercase tracking-widest opacity-60">Back to form</button>
                  </div>
                </div>
              )}

              <h2 className="text-xl font-bold mb-8 flex items-center gap-2">
                <CreditCard className="text-neutral-400" size={24} /> Donation Details
              </h2>

              <form onSubmit={handleDonation} className="space-y-6">
                {error && <p className="p-4 bg-red-50 text-red-500 rounded-xl text-xs font-bold uppercase tracking-tight">{error}</p>}

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest ml-1">Donor Name</label>
                    <div className="relative">
                      <User className="absolute left-4 top-4 text-neutral-300" size={18} />
                      <input
                        name="donorName"
                        required
                        className="w-full pl-11 pr-4 py-4 rounded-2xl bg-neutral-50 border border-neutral-100 focus:border-pink-500/30 outline-none font-bold"
                        placeholder="Rajesh Kumar"
                        value={formData.donorName}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest ml-1">Contact No.</label>
                    <div className="relative">
                      <Phone className="absolute left-4 top-4 text-neutral-300" size={18} />
                      <input
                        name="mobileNumber"
                        required
                        type="tel"
                        className="w-full pl-11 pr-4 py-4 rounded-2xl bg-neutral-50 border border-neutral-100 focus:border-pink-500/30 outline-none font-bold"
                        placeholder="+91"
                        value={formData.mobileNumber}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest ml-1">Select Amount (₹)</label>
                  <div className="grid grid-cols-5 gap-3">
                    {predefinedAmounts.map(amt => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setFormData({ ...formData, amount: amt.toString() })}
                        className={`py-3 rounded-xl text-xs font-bold transition-all border ${formData.amount === amt.toString()
                            ? 'bg-neutral-900 text-white border-neutral-900 shadow-lg shadow-neutral-200'
                            : 'bg-white text-neutral-500 border-neutral-100 hover:bg-neutral-50'
                          }`}
                      >
                        {amt}
                      </button>
                    ))}
                  </div>
                  <div className="relative mt-3">
                    <CreditCard className="absolute left-4 top-4 text-neutral-300" size={18} />
                    <input
                      name="amount"
                      type="number"
                      required
                      className="w-full pl-11 pr-4 py-4 rounded-2xl bg-white border border-neutral-200 focus:border-pink-500/30 outline-none font-bold"
                      placeholder="Other Amount"
                      value={formData.amount}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest ml-1">Address / Remark</label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-4 text-neutral-300" size={18} />
                    <textarea
                      name="address"
                      className="w-full pl-11 pr-4 py-4 rounded-2xl bg-neutral-50 border border-neutral-100 focus:border-pink-500/30 outline-none font-bold h-24 resize-none"
                      placeholder="Permanent address (optional)"
                      value={formData.address}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-pink-500 hover:bg-pink-600 text-white py-5 rounded-2xl font-bold shadow-xl shadow-pink-100 transition-all flex items-center justify-center gap-3 relative overflow-hidden group active:scale-[0.98]"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <Heart size={20} className="group-hover:scale-125 transition-transform" />
                      CONFIRM DONATION
                    </>
                  )}
                </button>
                <div className="flex items-center justify-center gap-2 text-neutral-300">
                  <ShieldCheck size={14} />
                  <span className="text-[10px] font-bold uppercase tracking-widest leading-none">Secured via Sewa Payment Gateway</span>
                </div>
              </form>
            </div>
          </div>

          {/* --- INFO SIDEBAR --- */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-neutral-100">
              <h3 className="text-xl font-bold text-neutral-800 mb-6">Sacred Purpose</h3>
              <div className="space-y-6">
                {[
                  { title: 'Kumbh Seva', desc: 'Providing food and clean water to millions of pilgrims arriving daily.', icon: '🍚' },
                  { title: 'Infrastructure', desc: 'Maintaining ghats, temporary shelters, and hygienic sanitation zones.', icon: '🏛️' },
                  { title: 'Emergency Aid', desc: 'Funding dedicated medical camps and ambulance drone support.', icon: '🚁' }
                ].map((item, i) => (
                  <div key={i} className="flex gap-4 group">
                    <div className="w-12 h-12 bg-neutral-50 rounded-2xl flex items-center justify-center text-xl shadow-sm group-hover:scale-110 transition-transform">{item.icon}</div>
                    <div>
                      <h4 className="font-bold text-neutral-800 text-sm tracking-tight">{item.title}</h4>
                      <p className="text-xs text-neutral-500 font-medium leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-neutral-900 rounded-[2.5rem] p-8 text-white relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-pink-500/10 rounded-full blur-3xl group-hover:scale-150 transition-transform"></div>
              <h3 className="text-lg font-bold mb-3 tracking-tight">Trust & Transparency</h3>
              <p className="text-xs text-neutral-400 leading-relaxed font-medium mb-8">Every rupee contributed is audited and utilized directly for pilgrim welfare services at the Nashik Maha Kumbh Mela 2025.</p>
              <div className="flex items-center gap-4 border-t border-white/5 pt-6">
                <div className="flex-1">
                  <p className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest mb-1">Receipts Issued</p>
                  <p className="text-xl font-bold">120K+</p>
                </div>
                <div className="flex-1">
                  <p className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest mb-1">Trust Verified</p>
                  <p className="text-xl font-bold text-pink-400">100%</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Donations;