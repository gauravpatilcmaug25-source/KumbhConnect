const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";
const BACKEND_BASE = API_BASE_URL.replace('/api', '') || window.location.origin;

/**
 * Converts a relative image path from backend to a full URL
 * @param {string} imagePath 
 * @returns {string} 
 */

export const getImageUrl = (imagePath) => {
  if (!imagePath) {
    return 'https://placehold.co/400x300?text=No+Image';
  }

  // If it's already a full URL (http/https), return as is
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }

  // If it's a relative path from backend, prepend the backend base URL
  if (imagePath.startsWith('/uploads/') || imagePath.startsWith('/')) {
    return `${BACKEND_BASE}${imagePath}`;
  }

  // Fallback: treat as relative path
  return `${BACKEND_BASE}/${imagePath}`;
};

export default getImageUrl;
