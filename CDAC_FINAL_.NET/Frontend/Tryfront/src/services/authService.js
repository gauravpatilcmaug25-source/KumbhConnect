import axios from 'axios';

// The URL for our backend API
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

// Create an axios instance with proper configuration
const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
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
  // If user types 'mock', we use dummy login for testing
  if (email.includes('mock')) {
    return mockLogin(email);
  }

  try {
    const response = await axiosInstance.post(`/auth/login`, {
      Email: email,
      Password: password
    });

    const responseData = response.data;

    if (responseData.success && responseData.data) {
      const token = responseData.data;
      const decodedToken = decodeJWT(token);

      if (decodedToken) {
        // Extract user info from decoded token
        const user = {
          userId: decodedToken['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'] || decodedToken.userId || decodedToken.id || decodedToken.sub || decodedToken.nameid,
          name: decodedToken.name || decodedToken.userName || decodedToken['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] || 'User',
          email: decodedToken['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'] || decodedToken.email || email,
          mobileNumber: decodedToken.mobileNumber || decodedToken.mobile || decodedToken.phoneNumber || 'Not provided',
          role: decodedToken['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || decodedToken.role || decodedToken.userRole || 'DEVOTEE'
        };

        // Save to local storage
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));

        return { success: true, user };
      }
    }

    return { success: false, message: 'Invalid token received' };
  } catch (error) {
    // If backend is down, use mock login
    if (!error.response) {
      return mockLogin(email);
    }

    return {
      success: false,
      message: error.response?.data?.message || 'Login failed'
    };
  }
};

// Dummy login for testing without backend
const mockLogin = (email) => {
  let role = 'DEVOTEE';
  let name = 'Devotee User';

  if (email.includes('admin')) {
    role = 'ADMIN';
    name = 'Admin User';
  } else if (email.includes('auth')) {
    role = 'AUTHORITY';
    name = 'Authority Officer';
  }

  const user = {
    userId: Math.floor(Math.random() * 100000) + 1,
    name: name,
    email: email,
    mobileNumber: '9998887776',
    role: role
  };

  localStorage.setItem('token', 'mock-token');
  localStorage.setItem('user', JSON.stringify(user));

  return { success: true, user };
};

// Function for registration
export const register = async (userData) => {
  try {
    // Normalize and validate data for .NET backend
    const payload = {
      Name: userData.name?.trim(),
      Email: userData.email?.trim().toLowerCase(),
      MobileNumber: userData.mobileNumber?.trim().replace(/\D/g, ''), // Only digits
      Password: userData.password,
      Role: userData.role?.toUpperCase() || 'DEVOTEE'
    };

    // Validate required fields
    if (!payload.Name) throw new Error('Name is required');
    if (!payload.Email) throw new Error('Email is required');
    if (!payload.MobileNumber || !/^[0-9]{10,15}$/.test(payload.MobileNumber)) {
      throw new Error('Mobile number must be 10-15 digits');
    }
    if (!payload.Password) throw new Error('Password is required');
    if (!['DEVOTEE', 'AUTHORITY', 'ADMIN'].includes(payload.Role)) {
      throw new Error('Invalid role selected');
    }

    console.log('📤 Sending registration request with payload:', {
      ...payload,
      Password: '***' // Don't log password
    });
    
    const response = await axiosInstance.post(`/auth/register`, payload);
    console.log('✅ Registration successful:', response.data);
    return { success: true, message: 'Success!', data: response.data };
  } catch (error) {
    const errorMessage = error.message ||
                        error.response?.data?.message || 
                        error.response?.data?.title ||
                        error.response?.data?.errors?.[0]?.msg ||
                        error.response?.data?.errors?.Name?.[0] ||
                        error.response?.data?.errors?.Email?.[0] ||
                        error.response?.data?.errors?.MobileNumber?.[0] ||
                        error.response?.data?.errors?.Password?.[0] ||
                        error.response?.data?.errors?.Role?.[0] ||
                        error.response?.data ||
                        'Registration failed';
    
    console.error('❌ Registration error details:', {
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      message: error.message,
      config: {
        url: error.config?.url,
        method: error.config?.method
      }
    });
    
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
    return JSON.parse(userStr);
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
  logout,
  getCurrentUser,
  isAuthenticated,
  getToken: () => localStorage.getItem('token')
};