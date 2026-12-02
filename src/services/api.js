/**
 * JEA – Haute Joaillerie Reusable Client API Service
 * 
 * Provides unified, resilient communication between the React frontend
 * and the Express + MongoDB backend.
 * Configured dynamically via Vite environment variables (VITE_API_URL).
 */

// Base API URL configured via Vite environment variables (.env)
export const API_BASE_URL = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  'http://localhost:5000/api'
).replace(/\/+$/, '');

const SERVER_BASE_URL = API_BASE_URL.replace(/\/api\/?$/, '');

const resolveAssetUrl = (url) => {
  if (!url || typeof url !== 'string') return url;
  const trimmed = url.trim();
  if (trimmed.startsWith('/uploads/') && SERVER_BASE_URL) {
    return `${SERVER_BASE_URL}${trimmed}`;
  }
  return trimmed;
};

/**
 * Normalizes MongoDB product document into uniform shape expected by React components
 * ensuring `id` is always available and specs are properly structured.
 */
export const normalizeProduct = (product) => {
  if (!product) return null;

  // Normalize specs if Mongoose Map or object
  let specsObj = {};
  if (product.specs) {
    if (product.specs instanceof Map) {
      specsObj = Object.fromEntries(product.specs);
    } else if (typeof product.specs === 'object') {
      specsObj = { ...product.specs };
    }
  }

  const rawId = product.id ?? product.productId ?? product._id ?? '';
  const normalizedId = rawId !== '' ? String(rawId).trim() : '';
  const normalizedMongoId = product._id ? String(product._id).trim() : normalizedId;
  const normalizedProductId = product.productId ? String(product.productId).trim() : normalizedId;

  return {
    ...product,
    id: normalizedId,
    _id: normalizedMongoId,
    productId: normalizedProductId,
    image: resolveAssetUrl(product.image),
    fallbackImage: resolveAssetUrl(product.fallbackImage || product.image),
    specs: specsObj,
  };
};

/**
 * Helper to normalize an array of products
 */
export const normalizeProducts = (productsList = []) => {
  if (!Array.isArray(productsList)) return [];
  return productsList.map(normalizeProduct).filter(Boolean);
};

/**
 * Generic request helper with timeout and standardized error handling
 */
const request = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

  const defaultHeaders = {
    'Accept': 'application/json',
  };

  if (!(options.body instanceof FormData)) {
    defaultHeaders['Content-Type'] = 'application/json';
  }

  const config = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  };

  const res = await fetch(url, config);
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const errorMessage = data.message || `Request failed with status ${res.status}`;
    const error = new Error(errorMessage);
    error.status = res.status;
    error.data = data;
    throw error;
  }

  return data;
};

/**
 * ============================================================================
 * 1. PRODUCT SERVICE
 * ============================================================================
 */
export const productService = {
  /**
   * Fetch products with optional filtering (category, subCategory, search, isAvailable)
   */
  getProducts: async (params = {}) => {
    const cleanParams = Object.entries(params).reduce((acc, [key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        acc[key] = val;
      }
      return acc;
    }, {});

    const queryString = new URLSearchParams(cleanParams).toString();
    const endpoint = `/products${queryString ? `?${queryString}` : ''}`;
    const data = await request(endpoint, { method: 'GET' });

    return {
      success: data.success,
      count: data.count || (Array.isArray(data.products) ? data.products.length : 0),
      products: normalizeProducts(data.products || []),
    };
  },

  /**
   * Fetch single product by id, productId, or _id
   */
  getProductById: async (id) => {
    const data = await request(`/products/${encodeURIComponent(id)}`, { method: 'GET' });
    return {
      success: data.success,
      product: normalizeProduct(data.product),
    };
  },

  /**
   * Convenience helper to fetch products by category slug
   */
  getProductsByCategory: async (category, extraParams = {}) => {
    return productService.getProducts({ category, ...extraParams });
  },

  /**
   * Convenience helper to search products
   */
  searchProducts: async (query, extraParams = {}) => {
    return productService.getProducts({ search: query, ...extraParams });
  },
};

/**
 * ============================================================================
 * 2. CATEGORY SERVICE
 * ============================================================================
 */
export const categoryService = {
  getCategories: async () => {
    return await request('/categories', { method: 'GET' });
  },

  getCategoryBySlug: async (slug) => {
    return await request(`/categories/${encodeURIComponent(slug)}`, { method: 'GET' });
  },
};

/**
 * ============================================================================
 * 3. REVIEWS SERVICE
 * ============================================================================
 */
export const reviewService = {
  getReviews: async () => {
    return await request('/reviews', { method: 'GET' });
  },

  submitReview: async (reviewData) => {
    return await request('/reviews', {
      method: 'POST',
      body: JSON.stringify(reviewData),
    });
  },
};

/**
 * ============================================================================
 * 4. CONTACT SERVICE
 * ============================================================================
 */
export const contactService = {
  submitContact: async (contactData) => {
    return await request('/contact', {
      method: 'POST',
      body: JSON.stringify(contactData),
    });
  },
};

/**
 * ============================================================================
 * 5. NEWSLETTER SERVICE
 * ============================================================================
 */
export const newsletterService = {
  subscribe: async (email) => {
    return await request('/newsletter', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },
};

/**
 * ============================================================================
 * 6. CUSTOMER AUTHENTICATION & PROFILE SERVICE
 * ============================================================================
 */
const CUSTOMER_TOKEN_KEY = 'jea_customer_token';
const CUSTOMER_USER_KEY = 'jea_customer_user';

const getStoredCustomerToken = () => {
  try {
    return localStorage.getItem(CUSTOMER_TOKEN_KEY);
  } catch {
    return null;
  }
};

const getStoredCustomer = () => {
  try {
    const raw = localStorage.getItem(CUSTOMER_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const setStoredCustomerAuth = (token, customer) => {
  try {
    if (token) localStorage.setItem(CUSTOMER_TOKEN_KEY, token);
    if (customer) localStorage.setItem(CUSTOMER_USER_KEY, JSON.stringify(customer));
  } catch (err) {
    console.warn('Failed to persist customer auth:', err);
  }
};

const clearStoredCustomerAuth = () => {
  try {
    localStorage.removeItem(CUSTOMER_TOKEN_KEY);
    localStorage.removeItem(CUSTOMER_USER_KEY);
  } catch (err) {
    console.warn('Failed to clear customer auth:', err);
  }
};

const customerAuthHeaders = () => {
  const token = getStoredCustomerToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const customerService = {
  getStoredToken: getStoredCustomerToken,
  getStoredCustomer,
  clearStoredAuth: clearStoredCustomerAuth,

  register: async ({ name, email, password, phone = '' }) => {
    const data = await request('/customers/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, phone }),
    });
    if (data.token && data.customer) {
      setStoredCustomerAuth(data.token, data.customer);
    }
    return data;
  },

  login: async ({ email, password }) => {
    const data = await request('/customers/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (data.token && data.customer) {
      setStoredCustomerAuth(data.token, data.customer);
    }
    return data;
  },

  getProfile: async () => {
    const data = await request('/customers/profile', {
      method: 'GET',
      headers: customerAuthHeaders(),
    });
    if (data.customer) {
      setStoredCustomerAuth(getStoredCustomerToken(), data.customer);
    }
    return data;
  },

  updateProfile: async (profileData) => {
    const data = await request('/customers/profile', {
      method: 'PUT',
      headers: customerAuthHeaders(),
      body: JSON.stringify(profileData),
    });
    if (data.customer) {
      setStoredCustomerAuth(getStoredCustomerToken(), data.customer);
    }
    return data;
  },

  logout: async () => {
    try {
      if (getStoredCustomerToken()) {
        await request('/customers/logout', {
          method: 'POST',
          headers: customerAuthHeaders(),
        });
      }
    } catch {
      // Ignore network/expired errors during sign out
    } finally {
      clearStoredCustomerAuth();
    }
  },
};

/**
 * ============================================================================
 * 7. ORDER SERVICE (DEMO CHECKOUT & ORDER HISTORY)
 * ============================================================================
 */
export const orderService = {
  placeOrder: async (orderData) => {
    return await request('/orders', {
      method: 'POST',
      headers: customerAuthHeaders(),
      body: JSON.stringify(orderData),
    });
  },

  getMyOrders: async () => {
    return await request('/orders/my-orders', {
      method: 'GET',
      headers: customerAuthHeaders(),
    });
  },
};

/**
 * ============================================================================
 * 8. HEALTH SERVICE
 * ============================================================================
 */
export const healthService = {
  checkHealth: async () => {
    return await request('/health', { method: 'GET' });
  },
};

// Default aggregated API export
const api = {
  baseUrl: API_BASE_URL,
  normalizeProduct,
  normalizeProducts,
  products: productService,
  categories: categoryService,
  reviews: reviewService,
  contact: contactService,
  newsletter: newsletterService,
  customer: customerService,
  orders: orderService,
  health: healthService,
};

export default api;