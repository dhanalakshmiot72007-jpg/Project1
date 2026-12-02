import { useState, useEffect, useCallback } from 'react';
import {
  FiGrid,
  FiPackage,
  FiLayers,
  FiStar,
  FiMail,
  FiSend,
  FiShoppingBag,
  FiLogOut,
  FiExternalLink,
  FiMenu,
  FiX,
  FiCheckCircle,
  FiAlertCircle
} from 'react-icons/fi';
import AdminLogin from './AdminLogin';
import AdminDashboardOverview from './AdminDashboardOverview';
import AdminProductManager from './AdminProductManager';
import AdminCategoryManager from './AdminCategoryManager';
import AdminReviewManager from './AdminReviewManager';
import AdminContactManager from './AdminContactManager';
import AdminNewsletterManager from './AdminNewsletterManager';
import AdminOrderManager from './AdminOrderManager';
import {
  adminApi,
  getStoredToken,
  getStoredAdminUser,
  clearStoredAuth
} from '../services/adminApi';
import { PRODUCTS_DATA, CATEGORY_CONFIGS } from '../data/productsData';
import './AdminStyles.css';

export default function AdminPortal({ onBackToStore }) {
  // Auth State
  const [token, setToken] = useState(() => getStoredToken());
  const [adminUser, setAdminUser] = useState(() => getStoredAdminUser());
  const [authChecking, setAuthChecking] = useState(true);

  // Layout & Navigation State
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Data Collections State
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalCategories: 0,
    totalReviews: 0,
    pendingReviews: 0,
    approvedReviews: 0,
    totalContacts: 0,
    unreadContacts: 0,
    newsletterSubscribers: 0,
    totalOrders: 0,
    confirmedOrders: 0
  });
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [recentData, setRecentData] = useState({ contacts: [], reviews: [], orders: [] });

  // Notifications State
  const [toast, setToast] = useState({ message: '', type: '' });

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast({ message: '', type: '' });
    }, 4500);
  }, []);

  // Verify Admin Session on mount
  useEffect(() => {
    const verifyToken = async () => {
      const stored = getStoredToken();
      if (!stored) {
        setToken(null);
        setAdminUser(null);
        setAuthChecking(false);
        return;
      }

      try {
        const res = await adminApi.getMe();
        if (res.success && res.admin) {
          setAdminUser(res.admin);
          setToken(stored);
        } else {
          clearStoredAuth();
          setToken(null);
          setAdminUser(null);
        }
      } catch (err) {
        console.warn('Admin token verification failed:', err.message);
        clearStoredAuth();
        setToken(null);
        setAdminUser(null);
      } finally {
        setAuthChecking(false);
      }
    };

    verifyToken();
  }, []);

  // Fetch all dashboard data from backend
  const loadDashboardData = useCallback(async () => {
    if (!token) return;

    try {
      // 1. Stats & Recents
      try {
        const statsRes = await adminApi.getDashboardStats();
        if (statsRes.success) {
          setStats(statsRes.stats);
          setRecentData(statsRes.recent || {});
        }
      } catch (e) {
        console.warn('Could not fetch stats:', e.message);
      }

      // 2. Products
      try {
        const prodRes = await adminApi.getProducts();
        if (prodRes.success && Array.isArray(prodRes.products)) {
          setProducts(prodRes.products);
        } else if (PRODUCTS_DATA) {
          setProducts(PRODUCTS_DATA);
        }
      } catch {
        if (PRODUCTS_DATA) setProducts(PRODUCTS_DATA);
      }

      // 3. Categories
      try {
        const catRes = await adminApi.getCategories();
        if (catRes.success && Array.isArray(catRes.categories)) {
          setCategories(catRes.categories);
        } else {
          const fallback = Object.values(CATEGORY_CONFIGS).map((c) => ({
            slug: c.id,
            name: c.navLabel,
            eyebrow: c.eyebrow,
            heading: c.heading,
            badge: c.badge,
            subCategories: c.subCategories || [],
            productCount: 0
          }));
          setCategories(fallback);
        }
      } catch {
        const fallback = Object.values(CATEGORY_CONFIGS).map((c) => ({
          slug: c.id,
          name: c.navLabel,
          eyebrow: c.eyebrow,
          heading: c.heading,
          badge: c.badge,
          subCategories: c.subCategories || [],
          productCount: 0
        }));
        setCategories(fallback);
      }

      // 4. Reviews
      try {
        const revRes = await adminApi.getAllReviewsAdmin();
        if (revRes.success && Array.isArray(revRes.reviews)) {
          setReviews(revRes.reviews);
        }
      } catch (e) {
        console.warn('Could not fetch reviews:', e.message);
      }

      // 5. Contacts
      try {
        const conRes = await adminApi.getContactsAdmin();
        if (conRes.success && Array.isArray(conRes.contacts)) {
          setContacts(conRes.contacts);
        }
      } catch (e) {
        console.warn('Could not fetch contacts:', e.message);
      }

      // 6. Subscribers
      try {
        const newsRes = await adminApi.getSubscribersAdmin();
        if (newsRes.success && Array.isArray(newsRes.subscribers)) {
          setSubscribers(newsRes.subscribers);
        }
      } catch (e) {
        console.warn('Could not fetch newsletter subscribers:', e.message);
      }

      // 7. Customer Orders
      try {
        const ordersRes = await adminApi.getOrdersAdmin();
        if (ordersRes.success && Array.isArray(ordersRes.orders)) {
          setOrders(ordersRes.orders);
        }
      } catch (e) {
        console.warn('Could not fetch orders:', e.message);
      }

    } catch (err) {
      console.error('Data load error:', err);
    }
  }, [token]);

  useEffect(() => {
    if (!token) return;
    let isCancelled = false;
    const fetchPortalData = async () => {
      await loadDashboardData();
    };
    if (!isCancelled) {
      fetchPortalData();
    }
    return () => {
      isCancelled = true;
    };
  }, [token, loadDashboardData]);

  // Handle Login
  const handleLoginSuccess = (admin) => {
    setToken(getStoredToken());
    setAdminUser(admin);
    showToast(`Welcome back, ${admin.name}. Atelier session authenticated.`);
  };

  // Handle Logout
  const handleLogout = async () => {
    try {
      await adminApi.logout();
    } catch {
      clearStoredAuth();
    } finally {
      setToken(null);
      setAdminUser(null);
      showToast('You have been logged out securely.');
    }
  };

  // Quick 1-click approvals
  const handleQuickApproveReview = async (reviewId) => {
    try {
      await adminApi.approveReview(reviewId, true);
      showToast('Review approved and published to public site.');
      loadDashboardData();
    } catch (err) {
      showToast(err.message || 'Failed to approve review', 'danger');
    }
  };

  const handleQuickMarkContactRead = async (contactId) => {
    try {
      await adminApi.markContactRead(contactId, true);
      showToast('Contact inquiry marked as read.');
      loadDashboardData();
    } catch (err) {
      showToast(err.message || 'Failed to update contact inquiry', 'danger');
    }
  };

  // Render Login view if not authenticated
  if (authChecking) {
    return (
      <div className="jea-login-container">
        <div style={{ textAlign: 'center', color: '#d4af37' }}>
          <div style={{ fontSize: '1.2rem', letterSpacing: '0.2em' }}>JEA HAUTE JOAILLERIE</div>
          <div style={{ fontSize: '0.8rem', color: '#9aa1b3', marginTop: '8px' }}>
            Verifying Atelier Security Credentials...
          </div>
        </div>
      </div>
    );
  }

  if (!token) {
    return (
      <AdminLogin
        onLoginSuccess={handleLoginSuccess}
        onBackToStore={onBackToStore}
      />
    );
  }

  // Pending badges for sidebar
  const pendingReviewsCount = reviews.filter((r) => !r.isApproved).length;
  const unreadContactsCount = contacts.filter((c) => !c.isRead).length;
  const confirmedOrdersCount = orders.filter((o) => o.orderStatus === 'Confirmed').length;

  return (
    <div className="jea-admin-root">
      
      {/* Toast Alert Banner */}
      {toast.message && (
        <div
          style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '12px 20px',
            borderRadius: '6px',
            background: toast.type === 'danger' ? 'rgba(239, 68, 68, 0.95)' : 'rgba(20, 24, 36, 0.95)',
            border: `1px solid ${toast.type === 'danger' ? '#ef4444' : '#d4af37'}`,
            color: '#fff',
            boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
            fontSize: '0.85rem'
          }}
        >
          {toast.type === 'danger' ? <FiAlertCircle /> : <FiCheckCircle style={{ color: '#d4af37' }} />}
          <span>{toast.message}</span>
        </div>
      )}

      <div className="jea-admin-layout">
        
        {/* ================= SIDEBAR ================= */}
        <aside className={`jea-admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
          
          <div className="jea-sidebar-brand">
            <div>
              <span className="jea-sidebar-logo-text">JEA</span>
              <span className="jea-sidebar-logo-sub">ATELIER CONSOLE</span>
            </div>
            <button
              type="button"
              className="jea-sidebar-close"
              onClick={() => setSidebarOpen(false)}
            >
              <FiX />
            </button>
          </div>

          <div className="jea-sidebar-nav">
            
            <div className="jea-sidebar-section-title">Core Management</div>

            <button
              type="button"
              className={`jea-sidebar-item ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('overview');
                setSidebarOpen(false);
              }}
            >
              <div className="jea-sidebar-item-left">
                <FiGrid />
                <span>Dashboard</span>
              </div>
            </button>

            <button
              type="button"
              className={`jea-sidebar-item ${activeTab === 'products' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('products');
                setSidebarOpen(false);
              }}
            >
              <div className="jea-sidebar-item-left">
                <FiPackage />
                <span>Products ({products.length})</span>
              </div>
            </button>

            <button
              type="button"
              className={`jea-sidebar-item ${activeTab === 'categories' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('categories');
                setSidebarOpen(false);
              }}
            >
              <div className="jea-sidebar-item-left">
                <FiLayers />
                <span>Categories ({categories.length})</span>
              </div>
            </button>

            <div className="jea-sidebar-section-title">Client Relations</div>

            <button
              type="button"
              className={`jea-sidebar-item ${activeTab === 'orders' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('orders');
                setSidebarOpen(false);
              }}
            >
              <div className="jea-sidebar-item-left">
                <FiShoppingBag />
                <span>Orders ({orders.length})</span>
              </div>
              {confirmedOrdersCount > 0 && (
                <span className="jea-sidebar-badge warning">
                  {confirmedOrdersCount}
                </span>
              )}
            </button>

            <button
              type="button"
              className={`jea-sidebar-item ${activeTab === 'reviews' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('reviews');
                setSidebarOpen(false);
              }}
            >
              <div className="jea-sidebar-item-left">
                <FiStar />
                <span>Reviews</span>
              </div>
              {pendingReviewsCount > 0 && (
                <span className="jea-sidebar-badge warning">
                  {pendingReviewsCount}
                </span>
              )}
            </button>

            <button
              type="button"
              className={`jea-sidebar-item ${activeTab === 'contacts' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('contacts');
                setSidebarOpen(false);
              }}
            >
              <div className="jea-sidebar-item-left">
                <FiMail />
                <span>Inquiries</span>
              </div>
              {unreadContactsCount > 0 && (
                <span className="jea-sidebar-badge danger">
                  {unreadContactsCount}
                </span>
              )}
            </button>

            <button
              type="button"
              className={`jea-sidebar-item ${activeTab === 'newsletter' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('newsletter');
                setSidebarOpen(false);
              }}
            >
              <div className="jea-sidebar-item-left">
                <FiSend />
                <span>Privilege Circle ({subscribers.length})</span>
              </div>
            </button>

          </div>

          <div className="jea-sidebar-footer">
            <div className="jea-sidebar-user-pill">
              <div className="jea-user-avatar">
                {adminUser?.name ? adminUser.name.charAt(0) : 'A'}
              </div>
              <div className="jea-user-info">
                <div className="jea-user-name">{adminUser?.name || 'Administrator'}</div>
                <div className="jea-user-role">{adminUser?.role || 'admin'}</div>
              </div>
            </div>

            <button
              type="button"
              className="jea-btn-logout w-100 justify-content-center"
              onClick={handleLogout}
            >
              <FiLogOut />
              <span>Secure Logout</span>
            </button>
          </div>

        </aside>

        {/* ================= MAIN CONTENT ================= */}
        <div className="jea-admin-main">
          
          {/* Top Bar */}
          <header className="jea-admin-topbar">
            
            <div className="jea-topbar-left">
              <button
                type="button"
                className="jea-hamburger-btn"
                onClick={() => setSidebarOpen(true)}
              >
                <FiMenu />
              </button>
              <h1 className="jea-topbar-page-title">
                {activeTab === 'overview' && 'Atelier Overview & Metrics'}
                {activeTab === 'products' && 'Product Inventory Management'}
                {activeTab === 'categories' && 'Jewellery Category Management'}
                {activeTab === 'orders' && 'Customer Order Acquisitions'}
                {activeTab === 'reviews' && 'Client Testimonial Moderation'}
                {activeTab === 'contacts' && 'Private Concierge Messages'}
                {activeTab === 'newsletter' && 'Privilege Circle Subscribers'}
              </h1>
            </div>

            <div className="jea-topbar-right">
              <button
                type="button"
                className="jea-btn-store-view"
                onClick={onBackToStore}
                title="View the public customer-facing store"
              >
                <FiExternalLink />
                <span>View Public Store</span>
              </button>

              <button
                type="button"
                className="jea-btn-logout"
                onClick={handleLogout}
                title="Terminate Admin Session"
              >
                <FiLogOut />
                <span>Logout</span>
              </button>
            </div>

          </header>

          {/* Body Section */}
          <main className="jea-admin-body">
            
            {activeTab === 'overview' && (
              <AdminDashboardOverview
                stats={{
                  ...stats,
                  totalProducts: products.length,
                  totalCategories: categories.length,
                  totalReviews: reviews.length,
                  pendingReviews: pendingReviewsCount,
                  totalContacts: contacts.length,
                  unreadContacts: unreadContactsCount,
                  newsletterSubscribers: subscribers.length,
                  totalOrders: orders.length,
                  confirmedOrders: confirmedOrdersCount
                }}
                recentData={recentData}
                onNavigateTab={(tab) => setActiveTab(tab)}
                onQuickApproveReview={handleQuickApproveReview}
                onQuickMarkContactRead={handleQuickMarkContactRead}
              />
            )}

            {activeTab === 'products' && (
              <AdminProductManager
                products={products}
                categories={categories}
                onRefresh={loadDashboardData}
                onError={(msg) => showToast(msg, 'danger')}
                onSuccess={(msg) => showToast(msg, 'success')}
              />
            )}

            {activeTab === 'categories' && (
              <AdminCategoryManager
                categories={categories}
                onRefresh={loadDashboardData}
                onError={(msg) => showToast(msg, 'danger')}
                onSuccess={(msg) => showToast(msg, 'success')}
              />
            )}

            {activeTab === 'orders' && (
              <AdminOrderManager
                orders={orders}
                onRefresh={loadDashboardData}
                onError={(msg) => showToast(msg, 'danger')}
                onSuccess={(msg) => showToast(msg, 'success')}
              />
            )}

            {activeTab === 'reviews' && (
              <AdminReviewManager
                reviews={reviews}
                onRefresh={loadDashboardData}
                onError={(msg) => showToast(msg, 'danger')}
                onSuccess={(msg) => showToast(msg, 'success')}
              />
            )}

            {activeTab === 'contacts' && (
              <AdminContactManager
                contacts={contacts}
                onRefresh={loadDashboardData}
                onError={(msg) => showToast(msg, 'danger')}
                onSuccess={(msg) => showToast(msg, 'success')}
              />
            )}

            {activeTab === 'newsletter' && (
              <AdminNewsletterManager
                subscribers={subscribers}
                onRefresh={loadDashboardData}
                onError={(msg) => showToast(msg, 'danger')}
                onSuccess={(msg) => showToast(msg, 'success')}
              />
            )}

          </main>

        </div>

      </div>

    </div>
  );
}

