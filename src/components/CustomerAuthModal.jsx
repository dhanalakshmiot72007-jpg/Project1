import { useState, useEffect, useCallback } from 'react';
import {
  IoCloseOutline,
  IoMailOutline,
  IoLockClosedOutline,
  IoPersonOutline,
  IoCallOutline,
  IoCheckmarkCircleOutline,
  IoAlertCircleOutline
} from 'react-icons/io5';
import { FiEye, FiEyeOff, FiLogOut, FiSave, FiPackage, FiRefreshCw } from 'react-icons/fi';
import { BsArrowRight, BsGem } from 'react-icons/bs';
import { customerService, orderService } from '../services/api';
import { formatINR } from '../data/productsData';
import './CustomerAuthModal.css';

const createInitialProfileForm = (customer) => ({
  name: customer?.name || '',
  phone: customer?.phone || '',
  street: customer?.address?.street || '',
  city: customer?.address?.city || '',
  state: customer?.address?.state || '',
  postalCode: customer?.address?.postalCode || '',
  country: customer?.address?.country || ''
});

function CustomerProfileView({
  customer,
  wishlistCount,
  bagCount,
  initialProfileTab = 'profile',
  onAuthSuccess,
  onLogoutSuccess,
  onClose
}) {
  const [activeProfileTab, setActiveProfileTab] = useState(initialProfileTab);
  const [profileForm, setProfileForm] = useState(() => createInitialProfileForm(customer));
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState('');

  const fetchOrderHistory = useCallback(async () => {
    setOrdersLoading(true);
    setOrdersError('');
    try {
      const res = await orderService.getMyOrders();
      if (res.success && Array.isArray(res.orders)) {
        setOrders(res.orders);
      }
    } catch (err) {
      setOrdersError(err.message || 'Unable to load your order history.');
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    orderService
      .getMyOrders()
      .then((res) => {
        if (active && res.success && Array.isArray(res.orders)) {
          setOrders(res.orders);
        }
      })
      .catch((err) => {
        if (active) {
          setOrdersError(err.message || 'Unable to load your order history.');
        }
      })
      .finally(() => {
        if (active) setOrdersLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileForm((prev) => ({ ...prev, [name]: value }));
    setErrorMsg('');
    setSuccessMsg('');
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!profileForm.name.trim() || profileForm.name.trim().length < 2) {
      setErrorMsg('Full name must be at least 2 characters long.');
      return;
    }

    setSaving(true);
    try {
      const res = await customerService.updateProfile({
        name: profileForm.name.trim(),
        phone: profileForm.phone.trim(),
        address: {
          street: profileForm.street.trim(),
          city: profileForm.city.trim(),
          state: profileForm.state.trim(),
          postalCode: profileForm.postalCode.trim(),
          country: profileForm.country.trim()
        }
      });

      if (res.success && res.customer) {
        onAuthSuccess(res.customer);
        setSuccessMsg('Your private salon profile has been updated.');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Unable to update your profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await customerService.logout();
      onLogoutSuccess();
      onClose();
    } finally {
      setLoggingOut(false);
    }
  };

  const initials = (customer?.name || 'J')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  return (
    <div>
      <div className="jea-auth-header">
        <div className="jea-auth-eyebrow">
          <BsGem className="jea-auth-gem-icon" />
          <span>PRIVATE SALON ACCOUNT</span>
        </div>
        <h2 id="customer-auth-modal-title" className="jea-auth-title">
          Welcome, {customer?.name?.split(' ')[0] || 'Client'}
        </h2>
        <p className="jea-auth-subtitle">
          Manage your personal concierge details and insured delivery preferences.
        </p>
      </div>

      <div className="jea-profile-badge-row">
        <div className="jea-profile-identity">
          <div className="jea-profile-avatar">{initials}</div>
          <div>
            <div className="jea-profile-name">{customer?.name}</div>
            <div className="jea-profile-email">{customer?.email}</div>
          </div>
        </div>
        <span className="jea-profile-tier">Maison Client</span>
      </div>

      <div className="jea-profile-stats" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <div className="jea-profile-stat-box">
          <span className="jea-profile-stat-label">Saved Wishlist</span>
          <span className="jea-profile-stat-value">{wishlistCount} Creations</span>
        </div>
        <div className="jea-profile-stat-box">
          <span className="jea-profile-stat-label">Shopping Bag</span>
          <span className="jea-profile-stat-value">{bagCount} Pieces</span>
        </div>
        <div className="jea-profile-stat-box">
          <span className="jea-profile-stat-label">Orders Placed</span>
          <span className="jea-profile-stat-value">{orders.length} Orders</span>
        </div>
      </div>

      <div className="jea-auth-tabs" role="tablist" aria-label="Customer profile sections">
        <button
          type="button"
          role="tab"
          aria-selected={activeProfileTab === 'profile'}
          className={`jea-auth-tab-btn ${activeProfileTab === 'profile' ? 'active' : ''}`}
          onClick={() => setActiveProfileTab('profile')}
        >
          Profile &amp; Address
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeProfileTab === 'orders'}
          className={`jea-auth-tab-btn ${activeProfileTab === 'orders' ? 'active' : ''}`}
          onClick={() => {
            setActiveProfileTab('orders');
            fetchOrderHistory();
          }}
        >
          Order History ({orders.length})
        </button>
      </div>

      {activeProfileTab === 'orders' ? (
        <div>
          <div className="d-flex justify-content-between align-items-center mb-2">
            <span className="jea-form-label mb-0">Your Acquisitions</span>
            <button
              type="button"
              className="jea-auth-switch-link"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.78rem' }}
              onClick={fetchOrderHistory}
              disabled={ordersLoading}
            >
              <FiRefreshCw />
              <span>{ordersLoading ? 'Refreshing...' : 'Refresh'}</span>
            </button>
          </div>

          {ordersError && (
            <div className="jea-auth-alert danger" role="alert">
              <IoAlertCircleOutline className="jea-auth-alert-icon" />
              <span>{ordersError}</span>
            </div>
          )}

          {ordersLoading && orders.length === 0 ? (
            <div className="jea-order-history-empty">Loading your order history...</div>
          ) : orders.length === 0 ? (
            <div className="jea-order-history-empty">
              <FiPackage style={{ fontSize: '1.8rem', color: '#aa820a', marginBottom: '6px' }} />
              <div style={{ fontWeight: 600, color: '#1a1a1c' }}>No orders placed yet</div>
              <div style={{ fontSize: '0.78rem', marginTop: '4px' }}>
                Complete a demo checkout from your Shopping Bag to view your orders here.
              </div>
            </div>
          ) : (
            <div className="jea-order-history-list">
              {orders.map((order) => {
                const statusLower = (order.orderStatus || 'Confirmed').toLowerCase();
                const statusClass =
                  statusLower === 'delivered'
                    ? 'delivered'
                    : statusLower === 'cancelled'
                    ? 'cancelled'
                    : '';
                const dateLabel = order.createdAt
                  ? new Date(order.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric'
                    })
                  : '';

                return (
                  <div key={order._id || order.orderId} className="jea-order-history-card">
                    <div className="jea-order-history-top">
                      <div>
                        <div className="jea-order-history-id">{order.orderId}</div>
                        <div className="jea-order-history-date">
                          {dateLabel} • {order.paymentMethod} ({order.paymentStatus})
                        </div>
                      </div>
                      <span className={`jea-order-status-badge ${statusClass}`}>
                        {order.orderStatus || 'Confirmed'}
                      </span>
                    </div>

                    <div className="jea-order-history-items">
                      {(order.items || []).map((item, idx) => (
                        <div key={`${item.productId}-${idx}`} className="jea-order-history-item-row">
                          <span>
                            {item.name} <strong>× {item.quantity}</strong>
                          </span>
                          <span>{formatINR((item.price || 0) * (item.quantity || 1))}</span>
                        </div>
                      ))}
                    </div>

                    <div className="jea-order-history-footer">
                      <span>
                        Ship to: {order.deliveryAddress?.city}, {order.deliveryAddress?.state}
                      </span>
                      <span className="jea-order-history-total">
                        Total: {formatINR(order.totalAmount || 0)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="jea-profile-actions">
            <button
              type="button"
              className="jea-btn-logout w-100"
              onClick={handleLogout}
              disabled={loggingOut}
            >
              <FiLogOut />
              <span>{loggingOut ? 'SIGNING OUT...' : 'SIGN OUT'}</span>
            </button>
          </div>
        </div>
      ) : (
        <>
          {errorMsg && (
            <div className="jea-auth-alert danger" role="alert">
              <IoAlertCircleOutline className="jea-auth-alert-icon" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="jea-auth-alert success" role="status">
              <IoCheckmarkCircleOutline className="jea-auth-alert-icon" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSaveProfile} noValidate>
        <div className="row g-3 mb-3">
          <div className="col-12 col-md-6">
            <label htmlFor="profile-name" className="jea-form-label">
              Full Name <span className="jea-required">*</span>
            </label>
            <div className="jea-auth-input-wrap">
              <IoPersonOutline className="jea-input-icon" />
              <input
                id="profile-name"
                name="name"
                type="text"
                className="jea-auth-input"
                value={profileForm.name}
                onChange={handleProfileChange}
                required
              />
            </div>
          </div>

          <div className="col-12 col-md-6">
            <label htmlFor="profile-phone" className="jea-form-label">
              Phone <span className="jea-optional">(Optional)</span>
            </label>
            <div className="jea-auth-input-wrap">
              <IoCallOutline className="jea-input-icon" />
              <input
                id="profile-phone"
                name="phone"
                type="tel"
                className="jea-auth-input"
                placeholder="+91 98200 00000"
                value={profileForm.phone}
                onChange={handleProfileChange}
              />
            </div>
          </div>
        </div>

        <div className="mb-3">
          <label htmlFor="profile-street" className="jea-form-label">
            Delivery Address <span className="jea-optional">(Optional)</span>
          </label>
          <input
            id="profile-street"
            name="street"
            type="text"
            className="jea-auth-input no-left-icon"
            placeholder="Street / Residence"
            value={profileForm.street}
            onChange={handleProfileChange}
          />
        </div>

        <div className="row g-2 mb-2">
          <div className="col-6">
            <input
              name="city"
              type="text"
              className="jea-auth-input no-left-icon"
              placeholder="City"
              aria-label="City"
              value={profileForm.city}
              onChange={handleProfileChange}
            />
          </div>
          <div className="col-6">
            <input
              name="state"
              type="text"
              className="jea-auth-input no-left-icon"
              placeholder="State / Region"
              aria-label="State or Region"
              value={profileForm.state}
              onChange={handleProfileChange}
            />
          </div>
          <div className="col-6">
            <input
              name="postalCode"
              type="text"
              className="jea-auth-input no-left-icon"
              placeholder="Postal Code"
              aria-label="Postal Code"
              value={profileForm.postalCode}
              onChange={handleProfileChange}
            />
          </div>
          <div className="col-6">
            <input
              name="country"
              type="text"
              className="jea-auth-input no-left-icon"
              placeholder="Country"
              aria-label="Country"
              value={profileForm.country}
              onChange={handleProfileChange}
            />
          </div>
        </div>

        <div className="jea-profile-actions">
          <button
            type="submit"
            className="jea-btn-primary flex-grow-1 justify-content-center"
            disabled={saving}
          >
            <FiSave />
            <span>{saving ? 'SAVING...' : 'SAVE PROFILE'}</span>
          </button>

          <button
            type="button"
            className="jea-btn-logout"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            <FiLogOut />
            <span>{loggingOut ? 'SIGNING OUT...' : 'SIGN OUT'}</span>
          </button>
        </div>
      </form>
        </>
      )}
    </div>
  );
}

export default function CustomerAuthModal({
  isOpen,
  initialMode = 'login',
  initialProfileTab = 'profile',
  customer,
  wishlistCount = 0,
  bagCount = 0,
  onAuthSuccess,
  onLogoutSuccess,
  onClose
}) {
  const [mode, setMode] = useState(() => (customer ? 'profile' : initialMode));
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [registerData, setRegisterData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Lock body scroll while modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setServerError('');
    setFieldErrors({});
    setShowPassword(false);
  };

  const handleLoginChange = (e) => {
    const { name, value } = e.target;
    setLoginData((prev) => ({ ...prev, [name]: value }));
    setServerError('');
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleRegisterChange = (e) => {
    const { name, value } = e.target;
    setRegisterData((prev) => ({ ...prev, [name]: value }));
    setServerError('');
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validateLogin = () => {
    const errs = {};
    if (!loginData.email.trim()) {
      errs.email = 'Please enter your email address.';
    } else if (!/^\S+@\S+\.\S+$/.test(loginData.email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }
    if (!loginData.password) {
      errs.password = 'Please enter your password.';
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateRegister = () => {
    const errs = {};
    if (!registerData.name.trim() || registerData.name.trim().length < 2) {
      errs.name = 'Please enter your full name (at least 2 characters).';
    }
    if (!registerData.email.trim()) {
      errs.email = 'Please enter your email address.';
    } else if (!/^\S+@\S+\.\S+$/.test(registerData.email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }
    if (!registerData.password || registerData.password.length < 8) {
      errs.password = 'Password must be at least 8 characters long.';
    }
    if (registerData.confirmPassword !== registerData.password) {
      errs.confirmPassword = 'Passwords do not match.';
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!validateLogin()) return;

    setLoading(true);
    setServerError('');
    try {
      const res = await customerService.login({
        email: loginData.email.trim(),
        password: loginData.password
      });
      if (res.success && res.customer) {
        onAuthSuccess(res.customer);
        setLoginData({ email: '', password: '' });
      }
    } catch (err) {
      setServerError(err.message || 'Sign in failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (!validateRegister()) return;

    setLoading(true);
    setServerError('');
    try {
      const res = await customerService.register({
        name: registerData.name.trim(),
        email: registerData.email.trim(),
        phone: registerData.phone.trim(),
        password: registerData.password
      });
      if (res.success && res.customer) {
        onAuthSuccess(res.customer);
        setRegisterData({
          name: '',
          email: '',
          phone: '',
          password: '',
          confirmPassword: ''
        });
      }
    } catch (err) {
      setServerError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="jea-auth-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="customer-auth-modal-title"
    >
      <div className="jea-auth-modal" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="jea-auth-close-btn"
          onClick={onClose}
          aria-label="Close account modal"
        >
          <IoCloseOutline />
        </button>

        {customer ? (
          <CustomerProfileView
            key={`${customer.id || customer._id}-${initialProfileTab}`}
            customer={customer}
            wishlistCount={wishlistCount}
            bagCount={bagCount}
            initialProfileTab={initialProfileTab}
            onAuthSuccess={onAuthSuccess}
            onLogoutSuccess={onLogoutSuccess}
            onClose={onClose}
          />
        ) : (
          <div>
            <div className="jea-auth-header">
              <div className="jea-auth-eyebrow">
                <BsGem className="jea-auth-gem-icon" />
                <span>MAISON JEA CLIENTELE</span>
              </div>
              <h2 id="customer-auth-modal-title" className="jea-auth-title">
                {mode === 'register' ? 'Create Your Account' : 'Client Sign In'}
              </h2>
              <p className="jea-auth-subtitle">
                {mode === 'register'
                  ? 'Join Place Vendôme Maison for personalised concierge care and bespoke acquisitions.'
                  : 'Sign in to access your JEA private client profile and saved preferences.'}
              </p>
            </div>

            <div className="jea-auth-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                className={`jea-auth-tab-btn ${mode === 'login' ? 'active' : ''}`}
                onClick={() => switchMode('login')}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'register'}
                className={`jea-auth-tab-btn ${mode === 'register' ? 'active' : ''}`}
                onClick={() => switchMode('register')}
              >
                Create Account
              </button>
            </div>

            {serverError && (
              <div className="jea-auth-alert danger" role="alert">
                <IoAlertCircleOutline className="jea-auth-alert-icon" />
                <span>{serverError}</span>
              </div>
            )}

            {mode === 'login' ? (
              <form onSubmit={handleLoginSubmit} noValidate>
                <div className="mb-3">
                  <label htmlFor="customer-login-email" className="jea-form-label">
                    Email Address <span className="jea-required">*</span>
                  </label>
                  <div className="jea-auth-input-wrap">
                    <IoMailOutline className="jea-input-icon" />
                    <input
                      id="customer-login-email"
                      name="email"
                      type="email"
                      className={`jea-auth-input ${fieldErrors.email ? 'is-invalid' : ''}`}
                      placeholder="you@example.com"
                      value={loginData.email}
                      onChange={handleLoginChange}
                      autoComplete="email"
                      autoFocus
                      required
                    />
                  </div>
                  {fieldErrors.email && <div className="jea-error-msg">{fieldErrors.email}</div>}
                </div>

                <div className="mb-4">
                  <label htmlFor="customer-login-password" className="jea-form-label">
                    Password <span className="jea-required">*</span>
                  </label>
                  <div className="jea-auth-input-wrap">
                    <IoLockClosedOutline className="jea-input-icon" />
                    <input
                      id="customer-login-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      className={`jea-auth-input ${fieldErrors.password ? 'is-invalid' : ''}`}
                      placeholder="••••••••"
                      value={loginData.password}
                      onChange={handleLoginChange}
                      autoComplete="current-password"
                      required
                    />
                    <button
                      type="button"
                      className="jea-auth-pwd-toggle"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <FiEyeOff /> : <FiEye />}
                    </button>
                  </div>
                  {fieldErrors.password && <div className="jea-error-msg">{fieldErrors.password}</div>}
                </div>

                <button
                  type="submit"
                  className="jea-btn-primary w-100 justify-content-center"
                  disabled={loading}
                >
                  <span>{loading ? 'SIGNING IN...' : 'SIGN IN TO MAISON'}</span>
                  <BsArrowRight />
                </button>

                <div className="jea-auth-switch-hint">
                  New to JEA Haute Joaillerie?
                  <button
                    type="button"
                    className="jea-auth-switch-link"
                    onClick={() => switchMode('register')}
                  >
                    Create an account
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} noValidate>
                <div className="row g-3 mb-3">
                  <div className="col-12 col-md-6">
                    <label htmlFor="customer-reg-name" className="jea-form-label">
                      Full Name <span className="jea-required">*</span>
                    </label>
                    <div className="jea-auth-input-wrap">
                      <IoPersonOutline className="jea-input-icon" />
                      <input
                        id="customer-reg-name"
                        name="name"
                        type="text"
                        className={`jea-auth-input ${fieldErrors.name ? 'is-invalid' : ''}`}
                        placeholder="Lady Clara Vance"
                        value={registerData.name}
                        onChange={handleRegisterChange}
                        autoComplete="name"
                        autoFocus
                        required
                      />
                    </div>
                    {fieldErrors.name && <div className="jea-error-msg">{fieldErrors.name}</div>}
                  </div>

                  <div className="col-12 col-md-6">
                    <label htmlFor="customer-reg-phone" className="jea-form-label">
                      Phone <span className="jea-optional">(Optional)</span>
                    </label>
                    <div className="jea-auth-input-wrap">
                      <IoCallOutline className="jea-input-icon" />
                      <input
                        id="customer-reg-phone"
                        name="phone"
                        type="tel"
                        className="jea-auth-input"
                        placeholder="+91 98200 00000"
                        value={registerData.phone}
                        onChange={handleRegisterChange}
                        autoComplete="tel"
                      />
                    </div>
                  </div>
                </div>

                <div className="mb-3">
                  <label htmlFor="customer-reg-email" className="jea-form-label">
                    Email Address <span className="jea-required">*</span>
                  </label>
                  <div className="jea-auth-input-wrap">
                    <IoMailOutline className="jea-input-icon" />
                    <input
                      id="customer-reg-email"
                      name="email"
                      type="email"
                      className={`jea-auth-input ${fieldErrors.email ? 'is-invalid' : ''}`}
                      placeholder="clara@example.com"
                      value={registerData.email}
                      onChange={handleRegisterChange}
                      autoComplete="email"
                      required
                    />
                  </div>
                  {fieldErrors.email && <div className="jea-error-msg">{fieldErrors.email}</div>}
                </div>

                <div className="row g-3 mb-4">
                  <div className="col-12 col-md-6">
                    <label htmlFor="customer-reg-password" className="jea-form-label">
                      Password <span className="jea-required">*</span>
                    </label>
                    <div className="jea-auth-input-wrap">
                      <IoLockClosedOutline className="jea-input-icon" />
                      <input
                        id="customer-reg-password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        className={`jea-auth-input ${fieldErrors.password ? 'is-invalid' : ''}`}
                        placeholder="Min 8 characters"
                        value={registerData.password}
                        onChange={handleRegisterChange}
                        autoComplete="new-password"
                        required
                      />
                      <button
                        type="button"
                        className="jea-auth-pwd-toggle"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <FiEyeOff /> : <FiEye />}
                      </button>
                    </div>
                    {fieldErrors.password && <div className="jea-error-msg">{fieldErrors.password}</div>}
                  </div>

                  <div className="col-12 col-md-6">
                    <label htmlFor="customer-reg-confirm" className="jea-form-label">
                      Confirm Password <span className="jea-required">*</span>
                    </label>
                    <div className="jea-auth-input-wrap">
                      <IoLockClosedOutline className="jea-input-icon" />
                      <input
                        id="customer-reg-confirm"
                        name="confirmPassword"
                        type={showPassword ? 'text' : 'password'}
                        className={`jea-auth-input ${fieldErrors.confirmPassword ? 'is-invalid' : ''}`}
                        placeholder="Re-enter password"
                        value={registerData.confirmPassword}
                        onChange={handleRegisterChange}
                        autoComplete="new-password"
                        required
                      />
                    </div>
                    {fieldErrors.confirmPassword && (
                      <div className="jea-error-msg">{fieldErrors.confirmPassword}</div>
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  className="jea-btn-primary w-100 justify-content-center"
                  disabled={loading}
                >
                  <span>{loading ? 'CREATING ACCOUNT...' : 'CREATE PRIVATE ACCOUNT'}</span>
                  <BsArrowRight />
                </button>

                <div className="jea-auth-switch-hint">
                  Already registered with the Maison?
                  <button
                    type="button"
                    className="jea-auth-switch-link"
                    onClick={() => switchMode('login')}
                  >
                    Sign in here
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
