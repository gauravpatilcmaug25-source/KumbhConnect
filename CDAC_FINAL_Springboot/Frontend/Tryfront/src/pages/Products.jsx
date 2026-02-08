import React, { useState, useEffect } from 'react';
import apiService from '../services/apiService';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../context/AuthContext';
import { ShoppingBag, Search, Star, Filter, ArrowRight, Check, X } from 'lucide-react';
import { getImageUrl } from '../utils/imageUrl';

const Products = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { addToCart } = useCart();
    const { user } = useAuth();
    const [searchTerm, setSearchTerm] = useState('');
    const [addingProductId, setAddingProductId] = useState(null);
    const [justAdded, setJustAdded] = useState(null);

    useEffect(() => {
        const fetchProducts = async () => {
            setLoading(true);
            try {
                const result = await apiService.getAllProducts();
                if (result.success && result.data) {
                    setProducts(result.data);
                } else {
                    setError('Unable to reach sacred inventory.');
                }
            } catch (e) {
                setError('Connection lost with the temple server.');
            }
            setLoading(false);
        };
        fetchProducts();
    }, []);

    const filteredProducts = products.filter(p =>
        (p.name || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleAddToCart = async (item) => {
        if (!user) {
            alert('Please login to acquire sacred items.');
            return;
        }
        setAddingProductId(item.productId);
        const res = await addToCart(item);
        setAddingProductId(null);
        if (res.success) {
            setJustAdded(item.productId);
            setTimeout(() => setJustAdded(null), 2000);
        }
    };

    if (loading) return (
        <div className="min-h-[50vh] flex flex-col items-center justify-center">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
    );

    return (
        <div className="bg-neutral-50 min-h-screen pb-24 font-sans text-neutral-900">
            {/* --- CLEAN HEADER --- */}
            <div className="bg-white border-b border-neutral-100 py-16 px-6">
                <div className="max-w-6xl mx-auto text-center">
                    <div className="inline-block px-3 py-1 bg-primary/10 text-primary rounded-full text-[10px] font-bold uppercase tracking-widest mb-4">Temple Blessed Collection</div>
                    <h1 className="text-4xl font-bold tracking-tight text-neutral-900 mb-4">Divine Marketplace</h1>
                    <p className="text-neutral-500 font-medium max-w-xl mx-auto leading-relaxed">Hand-picked sacred artifacts and puja essentials sourced directly from the heart of Nashik Kumbh.</p>
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-6 -mt-8">
                {/* --- MODERN SEARCH & FILTER --- */}
                <div className="bg-white p-4 rounded-[2rem] shadow-xl border border-neutral-100 flex flex-col md:flex-row gap-4 items-center">
                    <div className="relative flex-1 w-full">
                        <Search className="absolute left-5 top-4.5 text-neutral-300" size={18} />
                        <input
                            type="text"
                            placeholder="Find rudraksha, idols, or puja sets..."
                            className="w-full pl-12 pr-4 py-4 rounded-2xl bg-neutral-50 border-none focus:ring-4 focus:ring-primary/10 font-bold outline-none placeholder:text-neutral-300"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="hidden md:flex flex-col justify-center px-4 border-l border-neutral-100">
                        <span className="text-[10px] font-bold text-neutral-300 uppercase tracking-widest leading-none mb-1">Results</span>
                        <span className="text-lg font-bold text-neutral-800 leading-none">{filteredProducts.length}</span>
                    </div>
                </div>

                {/* --- PRODUCT GRID --- */}
                <div className="mt-16">
                    {filteredProducts.length === 0 ? (
                        <div className="py-20 text-center opacity-30 italic font-medium">No items matching your search.</div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                            {filteredProducts.map((item) => (
                                <div key={item.productId} className="group bg-white rounded-[2.5rem] overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 border border-neutral-100">
                                    <div className="aspect-[4/5] relative overflow-hidden bg-neutral-100">
                                        <img
                                            src={getImageUrl(item.imageUrl)}
                                            alt={item.name}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                                            onError={(e) => { e.target.src = 'https://placehold.co/400x500?text=Sacred+Artifact'; }}
                                        />
                                        <div className="absolute top-4 right-4">
                                            <div className="bg-white/80 backdrop-blur-md px-3 py-1 rounded-full flex items-center gap-1 shadow-sm">
                                                <Star size={10} className="text-orange-400 fill-orange-400" />
                                                <span className="text-[10px] font-bold">4.8</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="p-6">
                                        <div className="flex flex-col gap-1 mb-4">
                                            <h3 className="font-bold text-neutral-900 group-hover:text-primary transition-colors truncate">{item.name}</h3>
                                            <p className="text-[10px] text-neutral-400 font-bold uppercase tracking-widest">{item.stock > 0 ? 'In Stock' : 'Out of Stock'}</p>
                                        </div>

                                        <div className="flex items-center justify-between pt-4 border-t border-neutral-50">
                                            <div>
                                                <p className="text-[9px] font-bold text-neutral-300 uppercase tracking-widest mb-0.5">Price</p>
                                                <p className="text-xl font-bold text-neutral-800">₹{item.price}</p>
                                            </div>
                                            <button
                                                disabled={addingProductId === item.productId || item.stock <= 0}
                                                onClick={() => handleAddToCart(item)}
                                                className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${justAdded === item.productId
                                                    ? 'bg-green-500 text-white shadow-lg shadow-green-200 scale-110'
                                                    : item.stock <= 0
                                                        ? 'bg-neutral-100 text-neutral-300 cursor-not-allowed'
                                                        : addingProductId === item.productId
                                                            ? 'bg-neutral-100 text-neutral-300'
                                                            : 'bg-neutral-900 text-white hover:bg-primary shadow-lg shadow-neutral-200 active:scale-90'
                                                    }`}
                                            >
                                                {item.stock <= 0 ? <X size={20} /> : justAdded === item.productId ? <Check size={20} /> : <ShoppingBag size={20} />}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <div className="max-w-4xl mx-auto px-6 mt-32">
                <div className="bg-neutral-900 rounded-[3rem] p-12 text-center text-white relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl group-hover:scale-150 transition-transform"></div>
                    <h2 className="text-2xl font-bold mb-3 tracking-tight">Authentic Bliss</h2>
                    <p className="text-neutral-500 font-medium mb-8 max-w-sm mx-auto">Every item is sourced from licensed local artisans and temple trusts in Nashik.</p>
                    <div className="inline-flex items-center gap-2 text-primary text-[10px] font-black uppercase tracking-[0.2em] animate-pulse">
                        Sewa For the Soul <ArrowRight size={16} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Products;
