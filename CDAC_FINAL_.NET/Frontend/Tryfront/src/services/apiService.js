import axios from 'axios';

// API URL from our environment variable
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

// --- PRODUCT FUNCTIONS ---

// Function to get all products for the shop
export const getAllProducts = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/products`);
    const data = response.data || [];
    // Make sure data fields are consistent
    const normalized = (data || []).map(p => ({
      productId: p?.ProductId || p?.productId || p?.id,
      name: p?.Name || p?.name,
      description: p?.Description || p?.description,
      price: p?.Price || p?.price || 0,
      stock: p?.Stock || p?.stock || 0,
      imageUrl: p?.ImageUrl || p?.imageUrl || p?.image
    }));
    return { success: true, data: normalized };
  } catch (error) {
    return { success: false, message: 'Could not get products' };
  }
};

// Admin function to add a new product
export const createProduct = async (productData) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/products`, productData, {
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
    const response = await axios.put(`${API_BASE_URL}/products/${productId}`, productData);
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, message: 'Could not update product' };
  }
};

// Admin function to delete a product
export const deleteProduct = async (productId) => {
  try {
    const response = await axios.delete(`${API_BASE_URL}/products/${productId}`);
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, message: 'Could not delete product' };
  }
};

// --- USER FUNCTIONS ---

export const getAllUsers = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/users`);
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
      UserId: parseInt(userId),
      ProductId: parseInt(productId),
      Quantity: parseInt(quantity)
    };
    const response = await axios.post(`${API_BASE_URL}/cart/AddToCart`, payload);
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, message: 'Failed to add to cart' };
  }
};

// Get all items in the shopping cart
export const getCart = async (userId) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/cart/${parseInt(userId)}`);
    return { success: true, data: response.data };
  } catch (error) {
    // If cart is empty or not found
    return { success: true, data: { Items: [] } };
  }
};

// Remove a single product from cart
export const removeFromCart = async (userId, productId) => {
  try {
    const response = await axios.delete(`${API_BASE_URL}/cart/RemoveItem`, {
      params: { userId: parseInt(userId), productId: parseInt(productId) }
    });
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, message: 'Failed to remove item' };
  }
};

// Update item quantity in cart
export const updateCartQuantity = async (userId, productId, quantity) => {
  try {
    // According to testComplete.js, this endpoint uses query parameters
    const response = await axios.put(`${API_BASE_URL}/cart/UpdateQuantity`, null, {
      params: {
        userId: parseInt(userId),
        productId: parseInt(productId),
        quantity: parseInt(quantity)
      }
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
    const response = await axios.delete(`${API_BASE_URL}/cart/ClearCart/${parseInt(userId)}`);
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, message: 'Failed to clear cart' };
  }
};

// --- ORDER FUNCTIONS ---

// Finalize the order
export const placeOrder = async (userId) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/order/PlaceOrder/${parseInt(userId)}`);
    const o = response.data;
    // Format the order data for our app
    const normalizedOrder = {
      id: o?.OrderId || o?.orderId,
      status: o?.Status || o?.status,
      total: o?.TotalAmount || o?.totalAmount || 0,
      date: o?.CreatedAt || o?.createdAt || o?.Date || o?.date,
      items: (o?.Items || o?.items || []).map(it => ({
        name: it?.ProductName || it?.productName || 'Product',
        quantity: it?.Quantity || it?.quantity || 1,
        price: it?.Price || it?.price || 0
      }))
    };
    return { success: true, data: normalizedOrder };
  } catch (error) {
    return { success: false, message: 'Order failed' };
  }
};

// Admin function to see all orders
export const getAllOrdersForAdmin = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/order/admin`);
    const data = response.data || [];
    const normalized = data.map(o => ({
      orderId: o?.OrderId || o?.orderId,
      userId: o?.UserId || o?.userId,
      status: o?.Status || o?.status,
      totalAmount: o?.TotalAmount || o?.totalAmount || 0,
      createdAt: o?.CreatedAt || o?.createdAt,
      user: {
        name: o?.User?.Name || o?.user?.name || 'Unknown',
        email: o?.User?.Email || o?.user?.email || 'No email',
        mobileNumber: o?.User?.MobileNumber || o?.user?.mobileNumber || 'No phone'
      },
      items: (o?.Items || o?.items || []).map(it => ({
        productName: it?.ProductName || it?.productName || 'Unknown Product',
        quantity: it?.Quantity || it?.quantity || 1,
        price: it?.Price || it?.price || 0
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
    const response = await axios.get(`${API_BASE_URL}/order/GetOrders/${parseInt(userId)}`);
    const data = response.data || [];
    const normalized = data.map(o => ({
      id: o?.OrderId || o?.orderId,
      status: o?.Status || o?.status,
      total: o?.TotalAmount || o?.totalAmount || 0,
      date: o?.CreatedAt || o?.createdAt || o?.Date || o?.date,
      items: (o?.Items || o?.items || []).map(it => ({
        name: it?.ProductName || it?.productName || 'Product',
        quantity: it?.Quantity || it?.quantity || 1,
        price: it?.Price || it?.price || 0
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
    const response = await axios.put(`${API_BASE_URL}/order/${orderId}/status`, { status });
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, message: 'Failed to update order status' };
  }
};

// Update order item quantity
export const updateOrderItemQuantity = async (orderId, itemId, quantity) => {
  try {
    const response = await axios.put(`${API_BASE_URL}/order/${orderId}/item/${itemId}`, { quantity: parseInt(quantity) });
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
    const response = await axios.post(`${API_BASE_URL}/sos`, sosData);
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, message: 'Failed' };
  }
};

export const getAllSOS = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/sos`);
    const data = response.data || [];
    const normalized = data.map(s => ({
      id: s?.SOSId || s?.sosId || s?.id,
      userId: s?.UserId || s?.userId,
      userName: s?.User?.Name || s?.userName || 'User',
      mobileNumber: s?.User?.MobileNumber || s?.mobileNumber || 'N/A',
      emergencyType: s?.EmergencyType || s?.emergencyType || 'SOS',
      issueType: s?.IssueType || s?.issueType || s?.description,
      description: s?.IssueType || s?.issueType || s?.description,
      locationText: s?.LocationText || s?.locationText,
      locationLink: s?.LocationLink || s?.locationLink,
      status: s?.Status || s?.status || 'OPEN',
      createdAt: s?.CreatedAt || s?.createdAt || s?.timestamp
    }));
    return { success: true, data: normalized };
  } catch (error) {
    return { success: false, data: [] };
  }
};

export const getSOSByUser = async (userId) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/sos/user/${userId}`);
    const data = response.data || [];
    const normalized = data.map(s => ({
      id: s?.SOSId || s?.sosId || s?.id,
      emergencyType: s?.EmergencyType || s?.emergencyType,
      description: s?.IssueType || s?.issueType,
      locationText: s?.LocationText || s?.locationText,
      status: s?.Status || s?.status,
      timestamp: s?.CreatedAt || s?.createdAt || s?.timestamp
    }));
    return { success: true, data: normalized };
  } catch (error) {
    return { success: false, data: [] };
  }
};

export const updateSOSStatus = async (sosId, status) => {
  try {
    const response = await axios.put(`${API_BASE_URL}/sos/${sosId}/status`, { Status: status });
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false };
  }
};

export const createNotification = async (notificationData) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/notifications`, notificationData);
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false };
  }
};

export const getAllNotifications = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/notifications`);
    const data = response.data || [];
    const normalized = data.map(n => ({
      id: n?.NotificationId || n?.notificationId || n?.id,
      title: n?.Title || n?.title,
      description: n?.Description || n?.description || n?.Message || n?.message,
      createdAt: n?.CreatedAt || n?.createdAt
    }));
    return { success: true, data: normalized };
  } catch (error) {
    return { success: false, data: [] };
  }
};

// --- DONATION FUNCTIONS ---

export const createDonation = async (donationData) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/donations`, donationData);
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false };
  }
};

export const downloadDonationInvoice = async (donationId) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/donations/${donationId}/invoice`, {
      responseType: 'blob'
    });
    // Create a blob URL and trigger download
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Donation-Receipt-${donationId}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.parentChild.removeChild(link);
    return { success: true };
  } catch (error) {
    console.error('Invoice download failed:', error);
    return { success: false, message: 'Failed to download invoice' };
  }
};

// Export as an object for backward compatibility
export const apiService = {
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
  downloadDonationInvoice
};

export default apiService;