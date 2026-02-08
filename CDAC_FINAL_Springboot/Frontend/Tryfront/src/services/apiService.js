import axios from 'axios';

// API URL from our environment variable
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

// Create an axios instance with proper configuration
const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  }
});

// Add JWT token to every request
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle 401 errors (token expired)
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// --- PRODUCT FUNCTIONS ---

// Function to get all products for the shop
export const getAllProducts = async () => {
  try {
    const response = await axiosInstance.get(`/products`);
    const data = response.data || [];
    // Make sure data fields are consistent
    const normalized = (data || []).map(p => ({
      id: p?.id,
      productId: p?.id,
      name: p?.name,
      description: p?.description,
      price: p?.price || 0,
      stock: p?.stock || 0,
      imageUrl: p?.imageUrl || p?.image
    }));
    return { success: true, data: normalized };
  } catch (error) {
    return { success: false, message: 'Could not get products' };
  }
};

// Admin function to add a new product
export const createProduct = async (productData) => {
  try {
    const response = await axiosInstance.post(`/products`, productData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, message: 'Could not create product' };
  }
};

// Admin function to update product details
export const updateProduct = async (productId, productData) => {
  try {
    const response = await axiosInstance.put(`/products/${productId}`, productData);
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, message: 'Could not update product' };
  }
};

// Admin function to delete a product
export const deleteProduct = async (productId) => {
  try {
    const response = await axiosInstance.delete(`/products/${productId}`);
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, message: 'Could not delete product' };
  }
};

// --- USER FUNCTIONS ---

export const getAllUsers = async () => {
  try {
    const response = await axiosInstance.get(`/users`);
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, data: [] };
  }
};

// --- CART FUNCTIONS ---

// Add a product to the cart
export const addToCart = async (userId, productId, quantity = 1) => {
  try {
    const payload = {
      userId: parseInt(userId),
      productId: parseInt(productId),
      quantity: parseInt(quantity)
    };
    const response = await axiosInstance.post(`/cart/add`, payload);
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, message: 'Failed to add to cart' };
  }
};

// Get all items in the shopping cart
export const getCart = async (userId) => {
  try {
    const response = await axiosInstance.get(`/cart/user/${parseInt(userId)}`);
    return { success: true, data: response.data };
  } catch (error) {
    // If cart is empty or not found
    return { success: true, data: { items: [] } };
  }
};

// Remove a single product from cart
export const removeFromCart = async (userId, productId) => {
  try {
    // Backend doesn't have a dedicated endpoint, so we'll try to delete the cart item
    const response = await axiosInstance.delete(`/cart/item/${parseInt(productId)}`, {
      params: { userId: parseInt(userId) }
    });
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, message: 'Failed to remove item' };
  }
};

// Update item quantity in cart
export const updateCartQuantity = async (userId, productId, quantity) => {
  try {
    const response = await axiosInstance.put(`/cart/item/${parseInt(productId)}`, {
      quantity: parseInt(quantity)
    }, {
      params: { userId: parseInt(userId) }
    });
    return { success: true, data: response.data };
  } catch (error) {
    console.error("Cart update failed:", error.response?.data || error.message);
    return { success: false, message: 'Failed to update quantity' };
  }
};

// Clear all items from cart
export const clearCart = async (userId) => {
  try {
    const response = await axiosInstance.delete(`/cart/user/${parseInt(userId)}`);
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, message: 'Failed to clear cart' };
  }
};

// --- HELPER: Normalize Status ---
const normalizeStatus = (status) => {
  if (!status) return 'Pending';
  const s = status.toLowerCase();
  if (s === 'pending') return 'Pending';
  if (s === 'completed') return 'Completed';
  if (s === 'cancelled') return 'Cancelled';
  return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
};

// --- ORDER FUNCTIONS ---

// Finalize the order
export const placeOrder = async (userId) => {
  try {
    const response = await axiosInstance.post(`/orders/place/${parseInt(userId)}`);
    const o = response.data;
    // Format the order data for our app
    const normalizedOrder = {
      id: o?.id || o?.orderId,
      status: normalizeStatus(o?.status || o?.Status),
      total: o?.totalAmount || o?.TotalAmount || 0,
      date: o?.createdAt || o?.CreatedAt || o?.Date || o?.date,
      items: (o?.items || o?.Items || []).map(it => ({
        name: it?.productName || it?.ProductName || 'Product',
        quantity: it?.quantity || it?.Quantity || 1,
        price: it?.price || it?.Price || 0,
        imageUrl: it?.imageUrl || it?.ImageUrl
      }))
    };
    return { success: true, data: normalizedOrder };
  } catch (error) {
    return { success: false, message: error.response?.data || error.response?.data?.message || 'Order failed' };
  }
};

// Admin function to see all orders
export const getAllOrdersForAdmin = async () => {
  try {
    const response = await axiosInstance.get(`/orders/all`);
    const data = response.data || [];
    const normalized = data.map(o => ({
      orderId: o?.id || o?.orderId,
      userId: o?.userId || o?.UserId,
      status: normalizeStatus(o?.status || o?.Status),
      totalAmount: o?.totalAmount || o?.TotalAmount || 0,
      createdAt: o?.createdAt || o?.CreatedAt,
      user: {
        name: o?.userName || o?.user?.name || o?.User?.Name || 'Unknown',
        email: o?.userEmail || o?.user?.email || o?.User?.Email || 'No email',
        mobileNumber: o?.userMobile || o?.user?.mobileNumber || o?.User?.MobileNumber || 'No phone'
      },
      items: (o?.items || o?.Items || []).map(it => ({
        productName: it?.productName || it?.ProductName || 'Unknown Product',
        quantity: it?.quantity || it?.Quantity || 1,
        price: it?.price || it?.Price || 0,
        imageUrl: it?.imageUrl || it?.ImageUrl
      }))
    }));
    return { success: true, data: normalized };
  } catch (error) {
    return { success: false, data: [] };
  }
};

// Get list of previous orders for a user
export const getUserOrders = async (userId) => {
  try {
    const response = await axiosInstance.get(`/orders/user/${parseInt(userId)}`);
    const data = response.data || [];
    const normalized = data.map(o => ({
      id: o?.id || o?.orderId,
      status: normalizeStatus(o?.status || o?.Status),
      total: o?.totalAmount || o?.TotalAmount || 0,
      date: o?.createdAt || o?.CreatedAt || o?.Date || o?.date,
      items: (o?.items || o?.Items || []).map(it => ({
        name: it?.productName || it?.ProductName || 'Product',
        quantity: it?.quantity || it?.Quantity || 1,
        price: it?.price || it?.Price || 0,
        imageUrl: it?.imageUrl || it?.ImageUrl
      }))
    }));
    return { success: true, data: normalized };
  } catch (error) {
    return { success: false, data: [] };
  }
};

// Update order status (Admin)
export const updateOrderStatus = async (orderId, status) => {
  try {
    const response = await axiosInstance.put(`/orders/${orderId}/status?status=${status}`);
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, message: 'Failed to update order status' };
  }
};

// Update order item quantity
export const updateOrderItemQuantity = async (orderId, itemId, quantity) => {
  try {
    const response = await axiosInstance.put(`/orders/${orderId}/item/${itemId}`, { quantity: parseInt(quantity) });
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, message: 'Failed to update item quantity' };
  }
};

// --- PAYMENT FUNCTIONS ---

// Process simulated payment
export const processPayment = async (paymentData) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ success: true, data: { status: 'SUCCESS' } });
    }, 1000);
  });
};

// Razorpay demo for donations
export const processDonationPayment = async (amount, donorDetails) => {
  return new Promise((resolve) => {
    const options = {
      key: 'rzp_test_RyvryxzVfK0Oi9',
      amount: amount * 100,
      currency: 'INR',
      name: 'KumbhConnect',
      handler: (response) => resolve({ success: true, data: { status: 'SUCCESS' } }),
      prefill: { name: donorDetails.donorName },
      modal: { ondismiss: () => resolve({ success: false }) }
    };
    const rzp = new window.Razorpay(options);
    rzp.open();
  });
};

// --- SOS & NOTIFICATION FUNCTIONS ---

export const createSOS = async (sosData) => {
  try {
    const response = await axiosInstance.post(`/sos`, sosData);
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, message: 'Failed' };
  }
};

export const getAllSOS = async () => {
  try {
    const response = await axiosInstance.get(`/sos`);
    const data = response.data || [];
    const normalized = data.map(s => ({
      id: s?.id || s?.sosId,
      userId: s?.userId || s?.UserId,
      userName: s?.user?.name || s?.userName || 'User',
      mobileNumber: s?.user?.mobileNumber || s?.mobileNumber || 'N/A',
      emergencyType: s?.emergencyType || s?.EmergencyType || 'SOS',
      issueType: s?.issueType || s?.IssueType || s?.description,
      description: s?.issueType || s?.IssueType || s?.description,
      locationText: s?.locationText || s?.LocationText,
      locationLink: s?.locationLink || s?.LocationLink,
      status: s?.status || s?.Status || 'OPEN',
      createdAt: s?.createdAt || s?.CreatedAt || s?.timestamp
    }));
    return { success: true, data: normalized };
  } catch (error) {
    return { success: false, data: [] };
  }
};

export const getSOSByUser = async (userId) => {
  try {
    const response = await axiosInstance.get(`/sos/user/${userId}`);
    const data = response.data || [];
    const normalized = data.map(s => ({
      id: s?.id || s?.sosId,
      emergencyType: s?.emergencyType || s?.EmergencyType,
      description: s?.issueType || s?.IssueType,
      locationText: s?.locationText || s?.LocationText,
      status: s?.status || s?.Status,
      timestamp: s?.createdAt || s?.CreatedAt || s?.timestamp
    }));
    return { success: true, data: normalized };
  } catch (error) {
    return { success: false, data: [] };
  }
};

export const updateSOSStatus = async (sosId, status) => {
  try {
    const response = await axiosInstance.put(`/sos/${sosId}/status`, { status: status });
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false };
  }
};

export const createNotification = async (notificationData) => {
  try {
    const response = await axiosInstance.post(`/notifications`, notificationData);
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false };
  }
};

export const getAllNotifications = async () => {
  try {
    const response = await axiosInstance.get(`/notifications`);
    const data = response.data || [];
    const normalized = data.map(n => ({
      id: n?.id || n?.notificationId,
      title: n?.title || n?.Title,
      description: n?.description || n?.Description || n?.message || n?.Message,
      createdAt: n?.createdAt || n?.CreatedAt
    }));
    return { success: true, data: normalized };
  } catch (error) {
    return { success: false, data: [] };
  }
};

// --- DONATION FUNCTIONS ---

export const createDonation = async (donationData) => {
  try {
    const response = await axiosInstance.post(`/donations`, donationData);
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false };
  }
};

export const getAllDonations = async () => {
  try {
    const response = await axiosInstance.get(`/donations`);
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, data: [] };
  }
};

export const downloadDonationInvoice = async (donationId) => {
  try {
    const response = await axiosInstance.get(`/donations/${donationId}/invoice`, {
      responseType: 'blob'
    });
    // Create a blob URL and trigger download
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Donation-Receipt-${donationId}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.parentNode.removeChild(link);
    return { success: true };
  } catch (error) {
    console.error('Invoice download failed:', error);
    return { success: false, message: 'Failed to download invoice' };
  }
};

//Future scope - Function to get nearby locations (Hospitals, Help Centers, Hotels)
export const getNearbyLocations = async (lat, lng, type) => {
  try {
    const response = await axiosInstance.get(`/nearby`, {
      params: { lat, lng, type }
    });
    return { success: true, data: response.data || [] };
  } catch (error) {
    console.error("Nearby search error:", error);
    return { success: false, message: 'Could not fetch nearby locations' };
  }
};

// Export as an object for backward compatibility
export const apiService = {
  getNearbyLocations,
  getAllProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  getAllUsers,
  addToCart,
  getCart,
  removeFromCart,
  updateCartQuantity,
  clearCart,
  placeOrder,
  getUserOrders,
  getAllOrdersForAdmin,
  updateOrderStatus,
  updateOrderItemQuantity,
  processPayment,
  processDonationPayment,
  createSOS,
  getAllSOS,
  getSOSByUser,
  updateSOSStatus,
  createNotification,
  getAllNotifications,
  createDonation,
  getAllDonations,
  downloadDonationInvoice
};

export default apiService;
