import axios from 'axios';

// The URL for our backend API
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

// Create an axios instance with proper configuration
const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  }
});

// This helps to add the token to every request automatically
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

// If we get a 401 error, it means we are not logged in anymore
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

// Function to decode the JWT token (student friendly version)
function decodeJWT(token) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function (c) {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error('Error decoding JWT:', error);
    return null;
  }
}

// Function to handle login
export const login = async (email, password) => {
  try {
    console.log(' Sending login request to /auth/login');
    const response = await axiosInstance.post(`/auth/login`, {
      email: email.trim(),
      password: password
    });

    const responseData = response.data;
    console.log(' Login response:', responseData);

    if (responseData && responseData.token) {
      const token = responseData.token;
      const decodedToken = decodeJWT(token);

      if (decodedToken) {
        // Extract user info
        const userId = responseData.userId ||
          (decodedToken.userId && !isNaN(decodedToken.userId) ? decodedToken.userId : null) ||
          '0';

        const user = {
          userId: Number(userId), // Ensure it's a number
          name: decodedToken['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] ||
            decodedToken.name ||
            'User',
          email: decodedToken['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'] ||
            decodedToken.email ||
            email,
          role: responseData.role || 'USER'
        };

        console.log(' Extracted user:', user);

        // Save to local storage
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));

        return { success: true, user };
      }
    }

    return { success: false, message: 'Invalid token received' };
  } catch (error) {
    console.error('❌ Login error:', {
      status: error.response?.status,
      data: error.response?.data,
      message: error.message
    });

    return {
      success: false,
      message: error.response?.data?.message || error.response?.data?.error || 'Login failed. Please check your credentials.'
    };
  }
};

// Function for OTP verification
export const verifyOTP = async (email, otp) => {
  try {
    console.log(' Sending OTP verification request to /auth/verify-otp');
    const response = await axiosInstance.post(`/auth/verify-otp`, {
      email: email.trim(),
      otp: otp.trim()
    });

    console.log(' OTP verification successful:', response.data);
    return { success: true, message: 'Verification successful! You can now login.' };
  } catch (error) {
    console.error(' OTP verification error:', error);
    return {
      success: false,
      message: error.response?.data?.message || error.response?.data?.error || 'Verification failed'
    };
  }
};

// Function for registration
export const register = async (userData) => {
  try {
    // Normalize and validate data for Java backend
    const payload = {
      name: userData.name?.trim(),
      email: userData.email?.trim().toLowerCase(),
      mobileNumber: userData.mobileNumber?.trim().replace(/\D/g, ''), // Only digits
      password: userData.password,
      role: userData.role || 'USER' // Include role from form
    };

    // Validate required fields
    if (!payload.name) throw new Error('Name is required');
    if (!payload.email) throw new Error('Email is required');
    if (!payload.mobileNumber || !/^[0-9]{10,15}$/.test(payload.mobileNumber)) {
      throw new Error('Mobile number must be 10-15 digits');
    }
    if (!payload.password) throw new Error('Password is required');

    console.log(' Sending registration request with payload:', {
      ...payload,
      password: '***' // Don't log password
    });

    const response = await axiosInstance.post(`/auth/register`, payload);
    console.log(' Registration successful:', response.data);

    // Store token from registration response
    if (response.data && response.data.token) {
      const token = response.data.token;
      const decodedToken = decodeJWT(token);

      // CRITICAL FIX: Use userId from response
      const userId = response.data.userId || '0';

      const user = {
        userId: Number(userId),
        name: payload.name,
        email: payload.email,
        role: response.data.role || payload.role
      };

      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
    }

    return { success: true, message: 'Registration successful!', data: response.data };
  } catch (error) {
    // Try to extract error message from various sources
    let errorMessage = 'Registration failed';

    if (error.response?.data?.message) {
      errorMessage = error.response.data.message;
    } else if (error.response?.data?.error) {
      errorMessage = error.response.data.error;
    } else if (typeof error.response?.data === 'string') {
      errorMessage = error.response.data;
    } else if (error.message) {
      errorMessage = error.message;
    }

    console.error(' Registration error details:', {
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      message: error.message,
      url: error.config?.url,
      method: error.config?.method
    });

    // Check if registration actually succeeded in backend (user created) even if token failed
    if (error.response?.status === 500 && errorMessage && errorMessage.toLowerCase().includes('user')) {
      console.log(' User may have been created despite 500 error. Try logging in.');
      return {
        success: false,
        message: 'Registration may have succeeded. Please try logging in. Error: ' + errorMessage
      };
    }

    return {
      success: false,
      message: errorMessage
    };
  }
};

// Function for logout
export const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

// Function to get currently logged in user
export const getCurrentUser = () => {
  const userStr = localStorage.getItem('user');
  if (userStr && userStr !== 'undefined') {
    try {
      const user = JSON.parse(userStr);

      if (!user.userId || isNaN(Number(user.userId))) {
        console.warn("Found invalid user session, clearing...");
        logout();
        return null;
      }
      return user;
    } catch (e) {
      logout();
      return null;
    }
  }
  return null;
};

// Check if user is logged in
export const isAuthenticated = () => {
  const token = localStorage.getItem('token');
  return token !== null;
};

// Just export everything as an object as well to keep compatibility
export const authService = {
  login,
  register,
  verifyOTP,
  logout,
  getCurrentUser,
  isAuthenticated,
  getToken: () => localStorage.getItem('token')
};