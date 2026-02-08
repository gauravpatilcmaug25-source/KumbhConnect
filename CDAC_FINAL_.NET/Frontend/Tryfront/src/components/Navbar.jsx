import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { User, ShoppingCart, AlertTriangle, Heart, Home, LogOut, MapPin, Package, Menu, X, ShoppingBag, LayoutDashboard } from 'lucide-react';
import { useCart } from '../hooks/useCart';

const Navbar = ({ user, onLogout }) => {
  const { cart } = useCart();
  const cartCount = cart.reduce((s, i) => s + (i.quantity || 1), 0);
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-neutral-100 font-sans">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white font-bold group-hover:rotate-12 transition-transform shadow-lg shadow-primary/20 text-lg">K</div>
          <span className="font-bold text-xl tracking-tight text-neutral-800">KumbhConnect</span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden lg:flex items-center gap-2">
          <Link to="/" className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors ${isActive('/') ? 'text-primary bg-primary/5' : 'text-neutral-500 hover:text-neutral-900'}`}>
            Home
          </Link>
          <Link to="/products" className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors ${isActive('/products') ? 'text-primary bg-primary/5' : 'text-neutral-500 hover:text-neutral-900'}`}>
            Shop
          </Link>
          <Link to="/at-kumbh" className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors ${isActive('/at-kumbh') ? 'text-primary bg-primary/5' : 'text-neutral-500 hover:text-neutral-900'}`}>
            Live
          </Link>
          <Link to="/donations" className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors ${isActive('/donations') ? 'text-primary bg-primary/5' : 'text-neutral-500 hover:text-neutral-900'}`}>
            Sewa
          </Link>
        </div>

        {/* Right Actions */}
        <div className="hidden lg:flex items-center gap-4">
          {user ? (
            <>
              <Link to="/cart" className="relative p-2 text-neutral-400 hover:text-primary transition-colors">
                <ShoppingBag size={22} />
                {cartCount > 0 && (
                  <span className="absolute top-0 right-0 w-5 h-5 bg-primary text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white shadow-sm">
                    {cartCount}
                  </span>
                )}
              </Link>

              <Link to="/dashboard" className="hidden xl:flex items-center gap-2 px-4 py-2 bg-neutral-900 text-white rounded-xl text-xs font-bold hover:bg-primary transition-all shadow-lg shadow-neutral-200">
                <LayoutDashboard size={16} />
                Dashboard
              </Link>

              <div className="h-6 w-px bg-neutral-100 mx-1"></div>

              <Link to="/dashboard" className="flex items-center gap-3 pl-2 group">
                <div className="text-right hidden sm:block">
                  <p className="text-xs font-bold text-neutral-800 tracking-tight leading-none mb-1 capitalize">{user.name}</p>
                  <p className="text-[9px] font-bold text-neutral-300 uppercase tracking-widest leading-none">{user.role}</p>
                </div>
                <div className="w-10 h-10 rounded-full bg-neutral-100 text-neutral-400 flex items-center justify-center border border-neutral-200 group-hover:border-primary transition-colors">
                  <User size={20} />
                </div>
              </Link>

              <button onClick={onLogout} className="p-2 text-neutral-300 hover:text-red-500 transition-colors" title="Logout">
                <LogOut size={20} />
              </button>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <Link to="/login" className="px-5 py-2.5 text-sm font-bold text-neutral-500 hover:text-neutral-900 transition-colors">Log In</Link>
              <Link to="/register" className="px-6 py-2.5 bg-neutral-900 text-white rounded-xl text-sm font-bold shadow-lg shadow-neutral-200 hover:bg-neutral-800 transition-all active:scale-95">Register</Link>
            </div>
          )}
        </div>

        {/* Mobile Toggle */}
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="lg:hidden p-2 text-neutral-500">
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-neutral-50 p-6 space-y-4 shadow-xl animate-fade-in">
          <div className="grid grid-cols-2 gap-3">
            <Link onClick={() => setMobileMenuOpen(false)} to="/" className="p-4 bg-neutral-50 rounded-2xl flex flex-col items-center gap-2">
              <Home size={20} className="text-neutral-400" />
              <span className="text-xs font-bold text-neutral-800">Home</span>
            </Link>
            <Link onClick={() => setMobileMenuOpen(false)} to="/products" className="p-4 bg-neutral-50 rounded-2xl flex flex-col items-center gap-2">
              <ShoppingBag size={20} className="text-neutral-400" />
              <span className="text-xs font-bold text-neutral-800">Shop</span>
            </Link>
            <Link onClick={() => setMobileMenuOpen(false)} to="/at-kumbh" className="p-4 bg-neutral-50 rounded-2xl flex flex-col items-center gap-2">
              <MapPin size={20} className="text-neutral-400" />
              <span className="text-xs font-bold text-neutral-800">Live</span>
            </Link>
            <Link onClick={() => setMobileMenuOpen(false)} to="/donations" className="p-4 bg-neutral-50 rounded-2xl flex flex-col items-center gap-2">
              <Heart size={20} className="text-neutral-400" />
              <span className="text-xs font-bold text-neutral-800">Sewa</span>
            </Link>
          </div>

          {user ? (
            <div className="pt-4 border-t border-neutral-50 space-y-3">
              <Link onClick={() => setMobileMenuOpen(false)} to="/dashboard" className="w-full py-4 bg-primary text-white rounded-2xl font-bold text-center block shadow-lg shadow-primary/20">Dashboard</Link>
              <button onClick={() => { onLogout(); setMobileMenuOpen(false); }} className="w-full py-4 bg-red-50 text-red-600 rounded-2xl font-bold flex items-center justify-center gap-2">
                <LogOut size={18} /> Logout
              </button>
            </div>
          ) : (
            <div className="flex gap-3 pt-4 border-t border-neutral-50">
              <Link onClick={() => setMobileMenuOpen(false)} to="/login" className="flex-1 py-4 bg-neutral-50 text-neutral-800 rounded-2xl font-bold text-center">Log In</Link>
              <Link onClick={() => setMobileMenuOpen(false)} to="/register" className="flex-1 py-4 bg-neutral-900 text-white rounded-2xl font-bold text-center shadow-lg">Register</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
