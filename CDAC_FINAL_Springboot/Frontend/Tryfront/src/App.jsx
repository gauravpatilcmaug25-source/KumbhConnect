import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import MainLayout from './layouts/MainLayout';
import DashboardLayout from './layouts/DashboardLayout';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Products from './pages/Products';
import AtKumbh from './pages/AtKumbh';
import Donations from './pages/Donations';
import Cart from './pages/devotee/CartPage';
import Checkout from './pages/Checkout';
import VerifyOTP from './pages/VerifyOTP';
import NearbyHelp from './pages/NearbyHelp';

import Dashboard from './pages/Dashboard';
import DevoteeDashboard from './pages/devotee/DevoteeDashboard';
import DevoteeSOS from './pages/devotee/DevoteeSOS';
import DevoteeOrders from './pages/devotee/DevoteeOrders';

import AuthorityDashboard from './pages/authority/AuthorityDashboard';
import SOSManagement from './pages/authority/SOSManagement';
import NotificationManagement from './pages/authority/NotificationManagement';

import AdminDashboard from './pages/admin/AdminDashboard';
import ProductManagement from './pages/admin/ProductManagement';
import AdminOrders from './pages/admin/AdminOrders';
import AdminDonations from './pages/admin/AdminDonations';

// Styles
import './index.css';

function App() {
  return (
    <Router>
      <AuthProvider>
        <CartProvider>
          <Routes>
            <Route element={<MainLayout />}>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/verify-otp" element={<VerifyOTP />} />
              <Route path="/products" element={<Products />} />
              <Route path="/at-kumbh" element={<AtKumbh />} />
              <Route path="/donations" element={<Donations />} />
              <Route path="/nearby" element={<NearbyHelp />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/checkout" element={<Checkout />} />
            </Route>

            {/* Protected Dashboard Routes */}
            <Route path="/dashboard" element={<DashboardLayout />}>
              <Route index element={<Dashboard />} />

              {/* Devotee Routes */}
              <Route path="devotee">
                <Route index element={<DevoteeDashboard />} />
                <Route path="sos" element={<DevoteeSOS />} />
                <Route path="orders" element={<DevoteeOrders />} />
                <Route path="orders/:orderId" element={<DevoteeOrders />} />
              </Route>

              {/* Admin Routes */}
              <Route path="admin">
                <Route index element={<AdminDashboard />} />
                <Route path="products" element={<ProductManagement />} />
                <Route path="orders" element={<AdminOrders />} />
                <Route path="donations" element={<AdminDonations />} />
              </Route>

              {/* Authority Routes */}
              <Route path="authority">
                <Route index element={<AuthorityDashboard />} />
                <Route path="sos" element={<SOSManagement />} />
                <Route path="notifications" element={<NotificationManagement />} />
              </Route>
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </CartProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
