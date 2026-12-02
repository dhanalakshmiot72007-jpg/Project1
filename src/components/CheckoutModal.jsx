import { useState, useEffect } from 'react';
import {
  IoCloseOutline,
  IoCheckmarkCircleOutline,
  IoAlertCircleOutline,
  IoShieldCheckmarkOutline
} from 'react-icons/io5';
import { BsArrowRight, BsGem } from 'react-icons/bs';
import { orderService } from '../services/api';
import { formatINR } from '../data/productsData';
import './CheckoutModal.css';

const DEMO_PAYMENT_METHODS = [
  'Demo Card',
  'Demo UPI',
  'Demo Bank Transfer',
  'Cash on Delivery (Demo)'
];

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=85';

const buildInitialForm = (customer) => ({
  name: customer?.name || '',
  email: customer?.email || '',
  phone: customer?.phone || '',
  street: customer?.address?.street || '',
  city: customer?.address?.city || '',
  state: customer?.address?.state || '',
  postalCode: customer?.address?.postalCode || '',
  country: customer?.address?.country || 'India',
  paymentMethod: 'Demo Card',
  notes: ''
});

export default function CheckoutModal({
  isOpen,
  cartItems = [],
  cartTotal = 0,
  customer,
  onClose,
  onOrderSuccess,
  onOpenSignIn,
  onViewOrderHistory
}) {
  const [formData, setFormData] = useState(() => buildInitialForm(customer));
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);

  // Close on Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Lock body scroll while open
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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setServerError('');
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const errs = {};
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      errs.name = 'Please enter your full name (at least 2 characters).';
    }
    if (!formData.email.trim() || !/^\S+@\S+\.\S+$/.test(formData.email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }
    if (!formData.phone.trim() || formData.phone.trim().length < 5) {
      errs.phone = 'Please enter a valid contact phone number.';
    }
    if (!formData.street.trim()) errs.street = 'Street address is required.';
    if (!formData.city.trim()) errs.city = 'City is required.';
    if (!formData.state.trim()) errs.state = 'State / Region is required.';
    if (!formData.postalCode.trim()) errs.postalCode = 'Postal code is required.';
    if (!formData.country.trim()) errs.country = 'Country is required.';

    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (cartItems.length === 0) {
      setServerError('Your shopping bag is empty.');
      return;
    }
    if (!validateForm()) return;

    setSubmitting(true);
    setServerError('');

    try {
      const payload = {
        customerDetails: {
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim()
        },
        deliveryAddress: {
          street: formData.street.trim(),
          city: formData.city.trim(),
          state: formData.state.trim(),
          postalCode: formData.postalCode.trim(),
          country: formData.country.trim()
        },
        items: cartItems.map((item) => ({
          productId: item.productId || item.id,
          name: item.name,
          subCategory: item.subCategory || '',
          price: Number(item.price) || 0,
          quantity: Number(item.quantity) || 1,
          image: item.image || ''
        })),
        paymentMethod: formData.paymentMethod,
        notes: formData.notes.trim()
      };

      const res = await orderService.placeOrder(payload);
      if (res.success && res.order) {
        setPlacedOrder(res.order);
        onOrderSuccess(res.order);
      }
    } catch (err) {
      setServerError(err.message || 'Unable to place your order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const totalPieces = cartItems.reduce((sum, item) => sum + (item.quantity || 1), 0);

  return (
    <div
      className="jea-checkout-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="jea-checkout-title"
    >
      <div className="jea-checkout-modal" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="jea-checkout-close-btn"
          onClick={onClose}
          aria-label="Close checkout"
        >
          <IoCloseOutline />
        </button>

        {placedOrder ? (
          <div className="jea-order-success-card">
            <div className="jea-order-success-icon">
              <IoCheckmarkCircleOutline />
            </div>

            <div className="jea-auth-eyebrow">
              <BsGem className="jea-auth-gem-icon" />
              <span>ACQUISITION CONFIRMED (DEMO)</span>
            </div>

            <h2 id="jea-checkout-title" className="jea-auth-title">
              Thank You, {placedOrder.customerDetails?.name}
            </h2>
            <p className="jea-auth-subtitle">
              Your demo order has been recorded in the Maison JEA atelier ledger.
            </p>

            <div className="jea-order-id-pill">
              <span>Order ID:</span>
              <span>{placedOrder.orderId}</span>
            </div>

            <div className="jea-order-confirm-grid">
              <div className="jea-order-confirm-meta">
                <div>
                  <span className="jea-order-confirm-label">Customer</span>
                  <div>{placedOrder.customerDetails?.name}</div>
                  <div style={{ color: '#6e6d7a', fontSize: '0.78rem' }}>
                    {placedOrder.customerDetails?.email} • {placedOrder.customerDetails?.phone}
                  </div>
                </div>
                <div>
                  <span className="jea-order-confirm-label">Delivery Address</span>
                  <div>
                    {placedOrder.deliveryAddress?.street}, {placedOrder.deliveryAddress?.city}
                  </div>
                  <div style={{ color: '#6e6d7a', fontSize: '0.78rem' }}>
                    {placedOrder.deliveryAddress?.state} - {placedOrder.deliveryAddress?.postalCode},{' '}
                    {placedOrder.deliveryAddress?.country}
                  </div>
                </div>
                <div>
                  <span className="jea-order-confirm-label">Demo Payment</span>
                  <div>
                    {placedOrder.paymentMethod} ({placedOrder.paymentStatus})
                  </div>
                </div>
                <div>
                  <span className="jea-order-confirm-label">Total Amount</span>
                  <div style={{ fontWeight: 700, color: '#6D1028', fontSize: '1rem' }}>
                    {formatINR(placedOrder.totalAmount)}
                  </div>
                </div>
              </div>

              <span className="jea-order-confirm-label" style={{ marginBottom: '8px' }}>
                Pieces Ordered ({placedOrder.items?.length || 0})
              </span>
              <div className="jea-checkout-items-list" style={{ marginBottom: 0 }}>
                {(placedOrder.items || []).map((item, idx) => (
                  <div key={`${item.productId}-${idx}`} className="jea-checkout-item-row">
                    <img
                      src={item.image || FALLBACK_IMAGE}
                      alt={item.name}
                      className="jea-checkout-item-thumb"
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_IMAGE;
                      }}
                    />
                    <div className="jea-checkout-item-meta">
                      <div className="jea-checkout-item-name">{item.name}</div>
                      <div className="jea-checkout-item-qty">
                        Qty: {item.quantity} × {formatINR(item.price)}
                      </div>
                    </div>
                    <div className="jea-checkout-item-price">
                      {formatINR(item.price * item.quantity)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="jea-order-confirm-actions">
              {customer && onViewOrderHistory && (
                <button
                  type="button"
                  className="jea-btn-primary"
                  onClick={() => {
                    onClose();
                    onViewOrderHistory();
                  }}
                >
                  <span>VIEW ORDER HISTORY</span>
                  <BsArrowRight />
                </button>
              )}
              <button
                type="button"
                className="jea-btn-secondary"
                onClick={onClose}
              >
                <span>CONTINUE EXPLORING</span>
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="jea-checkout-header">
              <div className="jea-auth-eyebrow">
                <BsGem className="jea-auth-gem-icon" />
                <span>MAISON JEA DEMO CHECKOUT</span>
              </div>
              <h2 id="jea-checkout-title" className="jea-auth-title">
                Complete Your Acquisition
              </h2>
              <p className="jea-auth-subtitle">
                Enter your client details and insured delivery address. Demo payment only—no real charge occurs.
              </p>
            </div>

            {!customer && onOpenSignIn && (
              <div className="jea-checkout-guest-banner">
                <span>
                  Sign in to link this order to your personal profile &amp; Order History.
                </span>
                <button
                  type="button"
                  className="jea-checkout-signin-link"
                  onClick={onOpenSignIn}
                >
                  Sign In / Register
                </button>
              </div>
            )}

            {serverError && (
              <div className="jea-auth-alert danger" role="alert">
                <IoAlertCircleOutline className="jea-auth-alert-icon" />
                <span>{serverError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="row g-4">
                <div className="col-12 col-lg-7">
                  <h3 className="jea-checkout-section-title">1. Customer Details</h3>

                  <div className="mb-3">
                    <label htmlFor="checkout-name" className="jea-form-label">
                      Full Name <span className="jea-required">*</span>
                    </label>
                    <input
                      id="checkout-name"
                      name="name"
                      type="text"
                      className={`jea-auth-input no-left-icon ${fieldErrors.name ? 'is-invalid' : ''}`}
                      placeholder="Lady Clara Vance"
                      value={formData.name}
                      onChange={handleChange}
                      required
                    />
                    {fieldErrors.name && <div className="jea-error-msg">{fieldErrors.name}</div>}
                  </div>

                  <div className="row g-2 mb-3">
                    <div className="col-12 col-sm-6">
                      <label htmlFor="checkout-email" className="jea-form-label">
                        Email Address <span className="jea-required">*</span>
                      </label>
                      <input
                        id="checkout-email"
                        name="email"
                        type="email"
                        className={`jea-auth-input no-left-icon ${fieldErrors.email ? 'is-invalid' : ''}`}
                        placeholder="clara@example.com"
                        value={formData.email}
                        onChange={handleChange}
                        required
                      />
                      {fieldErrors.email && <div className="jea-error-msg">{fieldErrors.email}</div>}
                    </div>

                    <div className="col-12 col-sm-6">
                      <label htmlFor="checkout-phone" className="jea-form-label">
                        Phone Number <span className="jea-required">*</span>
                      </label>
                      <input
                        id="checkout-phone"
                        name="phone"
                        type="tel"
                        className={`jea-auth-input no-left-icon ${fieldErrors.phone ? 'is-invalid' : ''}`}
                        placeholder="+91 98200 00000"
                        value={formData.phone}
                        onChange={handleChange}
                        required
                      />
                      {fieldErrors.phone && <div className="jea-error-msg">{fieldErrors.phone}</div>}
                    </div>
                  </div>

                  <h3 className="jea-checkout-section-title mt-3">2. Delivery Address</h3>

                  <div className="mb-2">
                    <label htmlFor="checkout-street" className="jea-form-label">
                      Street / Residence <span className="jea-required">*</span>
                    </label>
                    <input
                      id="checkout-street"
                      name="street"
                      type="text"
                      className={`jea-auth-input no-left-icon ${fieldErrors.street ? 'is-invalid' : ''}`}
                      placeholder="14 Altamount Road, Suite 4B"
                      value={formData.street}
                      onChange={handleChange}
                      required
                    />
                    {fieldErrors.street && <div className="jea-error-msg">{fieldErrors.street}</div>}
                  </div>

                  <div className="row g-2 mb-3">
                    <div className="col-6">
                      <label htmlFor="checkout-city" className="jea-form-label">
                        City <span className="jea-required">*</span>
                      </label>
                      <input
                        id="checkout-city"
                        name="city"
                        type="text"
                        className={`jea-auth-input no-left-icon ${fieldErrors.city ? 'is-invalid' : ''}`}
                        placeholder="Mumbai"
                        value={formData.city}
                        onChange={handleChange}
                        required
                      />
                      {fieldErrors.city && <div className="jea-error-msg">{fieldErrors.city}</div>}
                    </div>
                    <div className="col-6">
                      <label htmlFor="checkout-state" className="jea-form-label">
                        State <span className="jea-required">*</span>
                      </label>
                      <input
                        id="checkout-state"
                        name="state"
                        type="text"
                        className={`jea-auth-input no-left-icon ${fieldErrors.state ? 'is-invalid' : ''}`}
                        placeholder="Maharashtra"
                        value={formData.state}
                        onChange={handleChange}
                        required
                      />
                      {fieldErrors.state && <div className="jea-error-msg">{fieldErrors.state}</div>}
                    </div>
                    <div className="col-6">
                      <label htmlFor="checkout-postal" className="jea-form-label">
                        Postal Code <span className="jea-required">*</span>
                      </label>
                      <input
                        id="checkout-postal"
                        name="postalCode"
                        type="text"
                        className={`jea-auth-input no-left-icon ${fieldErrors.postalCode ? 'is-invalid' : ''}`}
                        placeholder="400026"
                        value={formData.postalCode}
                        onChange={handleChange}
                        required
                      />
                      {fieldErrors.postalCode && (
                        <div className="jea-error-msg">{fieldErrors.postalCode}</div>
                      )}
                    </div>
                    <div className="col-6">
                      <label htmlFor="checkout-country" className="jea-form-label">
                        Country <span className="jea-required">*</span>
                      </label>
                      <input
                        id="checkout-country"
                        name="country"
                        type="text"
                        className={`jea-auth-input no-left-icon ${fieldErrors.country ? 'is-invalid' : ''}`}
                        placeholder="India"
                        value={formData.country}
                        onChange={handleChange}
                        required
                      />
                      {fieldErrors.country && (
                        <div className="jea-error-msg">{fieldErrors.country}</div>
                      )}
                    </div>
                  </div>

                  <h3 className="jea-checkout-section-title mt-3">3. Demo Payment</h3>
                  <div className="jea-demo-payment-grid">
                    {DEMO_PAYMENT_METHODS.map((method) => (
                      <button
                        key={method}
                        type="button"
                        className={`jea-demo-payment-option ${
                          formData.paymentMethod === method ? 'active' : ''
                        }`}
                        onClick={() =>
                          setFormData((prev) => ({ ...prev, paymentMethod: method }))
                        }
                      >
                        <IoShieldCheckmarkOutline />
                        <span>{method}</span>
                      </button>
                    ))}
                  </div>

                  <div className="jea-demo-notice">
                    <IoShieldCheckmarkOutline style={{ fontSize: '1.1rem', flexShrink: 0 }} />
                    <span>
                      Demo payment simulation only. No real payment gateway or card transaction will be processed.
                    </span>
                  </div>

                  <div>
                    <label htmlFor="checkout-notes" className="jea-form-label">
                      Concierge / Engraving Note <span className="jea-optional">(Optional)</span>
                    </label>
                    <input
                      id="checkout-notes"
                      name="notes"
                      type="text"
                      className="jea-auth-input no-left-icon"
                      placeholder="Preferred delivery window or gift message"
                      value={formData.notes}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="col-12 col-lg-5">
                  <div className="jea-checkout-summary-card">
                    <h3 className="jea-checkout-section-title">
                      Order Summary ({totalPieces} {totalPieces === 1 ? 'Piece' : 'Pieces'})
                    </h3>

                    <div className="jea-checkout-items-list">
                      {cartItems.map((item) => (
                        <div key={item.id} className="jea-checkout-item-row">
                          <img
                            src={item.image || FALLBACK_IMAGE}
                            alt={item.name}
                            className="jea-checkout-item-thumb"
                            onError={(e) => {
                              e.currentTarget.src = FALLBACK_IMAGE;
                            }}
                          />
                          <div className="jea-checkout-item-meta">
                            <div className="jea-checkout-item-name">{item.name}</div>
                            <div className="jea-checkout-item-qty">
                              Qty: {item.quantity || 1} × {formatINR(item.price || 0)}
                            </div>
                          </div>
                          <div className="jea-checkout-item-price">
                            {formatINR((item.price || 0) * (item.quantity || 1))}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="jea-checkout-total-row">
                      <span className="jea-checkout-total-label">Total Amount</span>
                      <span className="jea-checkout-total-val">{formatINR(cartTotal)}</span>
                    </div>

                    <button
                      type="submit"
                      className="jea-btn-primary w-100 justify-content-center mt-3"
                      disabled={submitting || cartItems.length === 0}
                      id="place-demo-order-btn"
                    >
                      <span>{submitting ? 'PLACING ORDER...' : 'PLACE DEMO ORDER'}</span>
                      <BsArrowRight />
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
