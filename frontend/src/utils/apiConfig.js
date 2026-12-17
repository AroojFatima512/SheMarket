// API configuration using environment variables
// Empty string = same-origin (when frontend is served from the backend on Render)
// Set VITE_API_BASE_URL in .env for local dev: http://localhost:5000
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '';

export const API_ENDPOINTS = {
  // Users
  USERS: `${API_BASE_URL}/api/users`,
  USER_PROFILE: (id) => `${API_BASE_URL}/api/users/${id}`,
  
  // Products
  PRODUCTS: `${API_BASE_URL}/api/products`,
  PRODUCT_DETAIL: (id) => `${API_BASE_URL}/api/products/${id}`,
  PRODUCT_GENERATE_META: `${API_BASE_URL}/api/products/generate-meta-tags`,
  PRODUCT_RESTOCK: `${API_BASE_URL}/api/products/restock`,
  PRODUCT_OPTIMIZE_IMAGES: `${API_BASE_URL}/api/products/optimize-images`,
  
  // Orders
  ORDERS_ALL: `${API_BASE_URL}/api/orders/all`,
  ORDER_STATUS: (id) => `${API_BASE_URL}/api/orders/${id}/status`,
  ORDER_AUTO_FULFILL: `${API_BASE_URL}/api/orders/auto-fulfill`,
  
  // Coupons
  COUPONS: `${API_BASE_URL}/api/coupons`,
  
  // Analytics
  ANALYTICS_AI_AUDIT: `${API_BASE_URL}/api/analytics/ai-audit`,
  
  // Upload
  UPLOAD: `${API_BASE_URL}/api/upload`,
  
  // AI
  AI: `${API_BASE_URL}/api/ai`,
};

// Helper function to resolve image URLs
export const getImageUrl = (imagePath) => {
  if (!imagePath) return '';
  if (imagePath.startsWith('/uploads')) {
    return `${API_BASE_URL}${imagePath}`;
  }
  return imagePath;
};

// Helper function to get auth headers
export const getAuthHeaders = (token) => {
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  };
};
