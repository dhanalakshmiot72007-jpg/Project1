/**
 * JEA Haute Joaillerie - Admin & Public API Client
 * Provides robust communication with the Express/MongoDB backend,
 * complete with JWT authorization header management and fallback resilience.
 */

const API_BASE = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  'http://localhost:5000/api'
).replace(/\/+$/, '');

const TOKEN_KEY = 'jea_admin_token';
const ADMIN_USER_KEY = 'jea_admin_user';

export const getStoredToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};

export const setStoredAuth = (token, adminUser) => {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    if (adminUser) localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(adminUser));
  } catch (err) {
    console.error('Failed to save auth to localStorage:', err);
  }
};

export const clearStoredAuth = () => {
  try {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(ADMIN_USER_KEY);
  } catch (err) {
    console.error('Failed to clear auth from localStorage:', err);
  }
};

export const getStoredAdminUser = () => {
  try {
    const raw = localStorage.getItem(ADMIN_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const authHeaders = (isMultipart = false) => {
  const token = getStoredToken();
  const headers = {};
  if (!isMultipart) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

// Generic fetch wrapper with timeout
const request = async (endpoint, options = {}) => {
  const url = `${API_BASE}${endpoint}`;
  const res = await fetch(url, options);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `Request failed with status ${res.status}`);
  }
  return data;
};

export const adminApi = {
  // ==========================================
  // 1. AUTHENTICATION
  // ==========================================
  login: async (email, password) => {
    const res = await request('/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    if (res.token) {
      setStoredAuth(res.token, res.admin);
    }
    return res;
  },

  getMe: async () => {
    return await request('/admin/me', {
      method: 'GET',
      headers: authHeaders()
    });
  },

  logout: async () => {
    try {
      await request('/admin/logout', {
        method: 'POST',
        headers: authHeaders()
      });
    } catch {
      // Ignore network errors on logout
    } finally {
      clearStoredAuth();
    }
  },

  // ==========================================
  // 2. DASHBOARD KPI METRICS
  // ==========================================
  getDashboardStats: async () => {
    return await request('/admin/stats', {
      method: 'GET',
      headers: authHeaders()
    });
  },

  // ==========================================
  // 3. PRODUCT MANAGEMENT
  // ==========================================
  getProducts: async (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return await request(`/products${qs ? `?${qs}` : ''}`, {
      method: 'GET'
    });
  },

  getProductById: async (id) => {
    return await request(`/products/${id}`, {
      method: 'GET'
    });
  },

  createProduct: async (formDataOrObj) => {
    const isFormData = formDataOrObj instanceof FormData;
    return await request('/products', {
      method: 'POST',
      headers: authHeaders(isFormData),
      body: isFormData ? formDataOrObj : JSON.stringify(formDataOrObj)
    });
  },

  updateProduct: async (id, formDataOrObj) => {
    const isFormData = formDataOrObj instanceof FormData;
    return await request(`/products/${id}`, {
      method: 'PUT',
      headers: authHeaders(isFormData),
      body: isFormData ? formDataOrObj : JSON.stringify(formDataOrObj)
    });
  },

  deleteProduct: async (id) => {
    return await request(`/products/${id}`, {
      method: 'DELETE',
      headers: authHeaders()
    });
  },

  uploadImage: async (file) => {
    const formData = new FormData();
    formData.append('image', file);
    return await request('/upload', {
      method: 'POST',
      headers: authHeaders(true),
      body: formData
    });
  },

  // ==========================================
  // 4. CATEGORY MANAGEMENT
  // ==========================================
  getCategories: async () => {
    return await request('/categories', {
      method: 'GET'
    });
  },

  createCategory: async (categoryData) => {
    return await request('/categories', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(categoryData)
    });
  },

  updateCategory: async (id, categoryData) => {
    return await request(`/categories/${id}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(categoryData)
    });
  },

  deleteCategory: async (id) => {
    return await request(`/categories/${id}`, {
      method: 'DELETE',
      headers: authHeaders()
    });
  },

  // ==========================================
  // 5. REVIEW MANAGEMENT
  // ==========================================
  getPublicReviews: async () => {
    return await request('/reviews', {
      method: 'GET'
    });
  },

  getAllReviewsAdmin: async (status) => {
    const qs = status ? `?status=${status}` : '';
    return await request(`/reviews/admin${qs}`, {
      method: 'GET',
      headers: authHeaders()
    });
  },

  approveReview: async (id, isApproved = true) => {
    return await request(`/reviews/${id}/approve`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ isApproved })
    });
  },

  deleteReview: async (id) => {
    return await request(`/reviews/${id}`, {
      method: 'DELETE',
      headers: authHeaders()
    });
  },

  submitReview: async (reviewData) => {
    return await request('/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(reviewData)
    });
  },

  // ==========================================
  // 6. CONTACT MANAGEMENT
  // ==========================================
  submitContact: async (contactData) => {
    return await request('/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(contactData)
    });
  },

  getContactsAdmin: async (isRead) => {
    const qs = isRead !== undefined ? `?isRead=${isRead}` : '';
    return await request(`/contact${qs}`, {
      method: 'GET',
      headers: authHeaders()
    });
  },

  markContactRead: async (id, isRead = true) => {
    return await request(`/contact/${id}/read`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ isRead })
    });
  },

  deleteContact: async (id) => {
    return await request(`/contact/${id}`, {
      method: 'DELETE',
      headers: authHeaders()
    });
  },

  // ==========================================
  // 7. NEWSLETTER MANAGEMENT
  // ==========================================
  subscribeNewsletter: async (email) => {
    return await request('/newsletter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
  },

  getSubscribersAdmin: async () => {
    return await request('/newsletter', {
      method: 'GET',
      headers: authHeaders()
    });
  },

  deleteSubscriber: async (id) => {
    return await request(`/newsletter/${id}`, {
      method: 'DELETE',
      headers: authHeaders()
    });
  },

  // ==========================================
  // 8. ORDER MANAGEMENT
  // ==========================================
  getOrdersAdmin: async (status) => {
    const qs = status ? `?status=${encodeURIComponent(status)}` : '';
    return await request(`/orders${qs}`, {
      method: 'GET',
      headers: authHeaders()
    });
  },

  updateOrderStatus: async (id, statusPayload) => {
    return await request(`/orders/${id}/status`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify(statusPayload)
    });
  },

  deleteOrder: async (id) => {
    return await request(`/orders/${id}`, {
      method: 'DELETE',
      headers: authHeaders()
    });
  }
};

