import { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BsCalendarCheck, BsCameraVideo, BsShieldCheck, BsArrowRight } from 'react-icons/bs';
import { FiCheckCircle } from 'react-icons/fi';
import './VirtualConsultation.css';

gsap.registerPlugin(ScrollTrigger);

export default function VirtualConsultation() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    preferredDate: '',
    preferredTime: 'afternoon',
    interest: 'engagement-solitaire',
    message: '',
  });

  const [errors, setErrors] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const sectionRef = useRef(null);
  const headerRef = useRef(null);
  const formBoxRef = useRef(null);

  // Minimum date today formatted as YYYY-MM-DD
  const todayStr = new Date().toISOString().split('T')[0];

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        headerRef.current,
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: headerRef.current,
            start: 'top 90%',
            toggleActions: 'play none none none',
          },
        }
      );

      gsap.fromTo(
        formBoxRef.current,
        { y: 35, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: formBoxRef.current,
            start: 'top 88%',
            toggleActions: 'play none none none',
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) {
      newErrors.name = 'Please provide your full name.';
    }
    if (!formData.email.trim()) {
      newErrors.email = 'Please provide your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = 'Please enter a valid email address.';
    }
    if (!formData.preferredDate) {
      newErrors.preferredDate = 'Please select your preferred date.';
    }
    if (!formData.message.trim()) {
      newErrors.message = 'Please provide a brief message or describe your preferred jewellery focus.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    // Simulate luxury salon appointment booking
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
    }, 800);
  };

  const handleReset = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      preferredDate: '',
      preferredTime: 'afternoon',
      interest: 'engagement-solitaire',
      message: '',
    });
    setErrors({});
    setIsSubmitted(false);
  };

  return (
    <section className="jea-consult-section" id="virtual-consultation" ref={sectionRef}>
      <div className="jea-consult-container">
        
        {/* Section Header */}
        <div className="jea-consult-header" ref={headerRef}>
          <div className="jea-consult-eyebrow">
            <span className="jea-consult-eyebrow-line" />
            <BsCameraVideo className="jea-consult-eyebrow-sparkle" />
            <span>PRIVATE PLACE VENDÔME SALON</span>
            <BsCameraVideo className="jea-consult-eyebrow-sparkle" />
            <span className="jea-consult-eyebrow-line" />
          </div>

          <h2 className="jea-consult-heading">
            Book a Virtual <span className="jea-consult-heading-italic">Consultation</span>
          </h2>

          <p className="jea-consult-subtitle">
            Meet one-on-one with a senior Place Vendôme gemologist via private high-definition video. Inspect certified diamonds, discuss bespoke designs, and discover heirloom creations from the sanctuary of your residence.
          </p>
        </div>

        {/* Form and Expectations Layout */}
        <div className="jea-consult-card" ref={formBoxRef}>
          <div className="row g-4 g-lg-5">
            
            {/* Left Column: Salon Experience Details */}
            <div className="col-12 col-lg-5">
              <div className="jea-consult-info-pane">
                <span className="info-tag">WHAT TO EXPECT</span>
                <h3 className="info-title">An Indelible Private Experience</h3>
                <p className="info-desc">
                  Our private virtual appointments are designed to mirror an in-person visit to our Parisian salon at 12 Place Vendôme.
                </p>

                <div className="info-features">
                  <div className="feature-item">
                    <div className="feature-icon-bubble">
                      <BsCameraVideo />
                    </div>
                    <div>
                      <h5>4K Macro Gemological Inspection</h5>
                      <p>View live high-magnification diamond light performance, fire, and laser girdle inscriptions.</p>
                    </div>
                  </div>

                  <div className="feature-item">
                    <div className="feature-icon-bubble">
                      <BsCalendarCheck />
                    </div>
                    <div>
                      <h5>Bespoke CAD & Wax Preview</h5>
                      <p>Review 3D architectural renders and explore custom gemstone mountings tailored to you.</p>
                    </div>
                  </div>

                  <div className="feature-item">
                    <div className="feature-icon-bubble">
                      <BsShieldCheck />
                    </div>
                    <div>
                      <h5>Confidential & Obligation-Free</h5>
                      <p>Enjoy relaxed, discreet guidance with no purchase expectations. Complimentary international ring sizer kit dispatched post-session.</p>
                    </div>
                  </div>
                </div>

                <div className="info-seal-box">
                  <span className="seal-sparkle">✦</span>
                  <span>COMPLIMENTARY 45-MINUTE PRIVATE SALON SESSION</span>
                </div>
              </div>
            </div>

            {/* Right Column: Appointment Booking Form */}
            <div className="col-12 col-lg-7">
              <div className="jea-consult-form-pane">
                {isSubmitted ? (
                  <div className="jea-consult-success-card">
                    <div className="success-icon-bubble">
                      <FiCheckCircle />
                    </div>
                    <span className="success-tag">APPOINTMENT REQUESTED</span>
                    <h3 className="success-title">Salon Invitation Dispatched</h3>
                    <p className="success-msg">
                      Thank you, <strong>{formData.name}</strong>. A dedicated Place Vendôme client advisor has received your consultation request for <strong>{formData.preferredDate}</strong>.
                    </p>
                    <p className="success-submsg">
                      An encrypted calendar invitation and your private video salon link have been sent to <strong>{formData.email}</strong>. Our concierge will contact you within 4 hours to confirm timings.
                    </p>
                    <button
                      type="button"
                      className="jea-consult-reset-btn"
                      onClick={handleReset}
                    >
                      <span>BOOK ANOTHER CONSULTATION</span>
                      <BsArrowRight />
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="jea-consult-form" noValidate>
                    <h4 className="form-legend">Request Your Virtual Salon Session</h4>

                    {/* Full Name Field */}
                    <div className="form-group">
                      <label htmlFor="consult-name" className="form-label">
                        Full Name <span className="req">*</span>
                      </label>
                      <input
                        type="text"
                        id="consult-name"
                        name="name"
                        className={`form-input ${errors.name ? 'has-error' : ''}`}
                        placeholder="e.g. Lady Vivienne Montgomery"
                        value={formData.name}
                        onChange={handleChange}
                      />
                      {errors.name && <span className="error-text">{errors.name}</span>}
                    </div>

                    {/* Email & Phone Grid */}
                    <div className="row g-3">
                      <div className="col-12 col-md-6">
                        <div className="form-group">
                          <label htmlFor="consult-email" className="form-label">
                            Email Address <span className="req">*</span>
                          </label>
                          <input
                            type="email"
                            id="consult-email"
                            name="email"
                            className={`form-input ${errors.email ? 'has-error' : ''}`}
                            placeholder="e.g. vivienne@example.com"
                            value={formData.email}
                            onChange={handleChange}
                          />
                          {errors.email && <span className="error-text">{errors.email}</span>}
                        </div>
                      </div>

                      <div className="col-12 col-md-6">
                        <div className="form-group">
                          <label htmlFor="consult-phone" className="form-label">
                            Phone / WhatsApp (Optional)
                          </label>
                          <input
                            type="tel"
                            id="consult-phone"
                            name="phone"
                            className="form-input"
                            placeholder="+33 or +91 ..."
                            value={formData.phone}
                            onChange={handleChange}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Preferred Date & Time Slot Grid */}
                    <div className="row g-3">
                      <div className="col-12 col-md-6">
                        <div className="form-group">
                          <label htmlFor="consult-date" className="form-label">
                            Preferred Date <span className="req">*</span>
                          </label>
                          <input
                            type="date"
                            id="consult-date"
                            name="preferredDate"
                            min={todayStr}
                            className={`form-input ${errors.preferredDate ? 'has-error' : ''}`}
                            value={formData.preferredDate}
                            onChange={handleChange}
                          />
                          {errors.preferredDate && (
                            <span className="error-text">{errors.preferredDate}</span>
                          )}
                        </div>
                      </div>

                      <div className="col-12 col-md-6">
                        <div className="form-group">
                          <label htmlFor="consult-time" className="form-label">
                            Preferred Salon Time
                          </label>
                          <select
                            id="consult-time"
                            name="preferredTime"
                            className="form-select"
                            value={formData.preferredTime}
                            onChange={handleChange}
                          >
                            <option value="morning">Morning Salon (10:00 AM – 1:00 PM CET)</option>
                            <option value="afternoon">Afternoon Salon (2:00 PM – 5:00 PM CET)</option>
                            <option value="evening">Evening Salon (6:00 PM – 8:30 PM CET)</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Area of Interest */}
                    <div className="form-group">
                      <label htmlFor="consult-interest" className="form-label">
                        Area of Interest
                      </label>
                      <select
                        id="consult-interest"
                        name="interest"
                        className="form-select"
                        value={formData.interest}
                        onChange={handleChange}
                      >
                        <option value="engagement-solitaire">Engagement Ring & Solitaire Diamond</option>
                        <option value="bridal-suite">Bridal Parure & Wedding Heirlooms</option>
                        <option value="diamond-collier">High Jewellery Necklaces & Colliers</option>
                        <option value="earrings-bracelets">Diamond Earrings & Tennis Bracelets</option>
                        <option value="haute-horlogerie">Haute Horlogerie & Timepieces</option>
                        <option value="bespoke-commission">Custom Bespoke Remodeling or Redesign</option>
                      </select>
                    </div>

                    {/* Message / Special Requests */}
                    <div className="form-group">
                      <label htmlFor="consult-message" className="form-label">
                        Message / Diamond Specifications <span className="req">*</span>
                      </label>
                      <textarea
                        id="consult-message"
                        name="message"
                        rows="3"
                        className={`form-textarea ${errors.message ? 'has-error' : ''}`}
                        placeholder="Please share any preferred diamond cuts (oval, emerald, round), metal choices (18k yellow, white, rose, or platinum), target carat weight, or special occasions..."
                        value={formData.message}
                        onChange={handleChange}
                      />
                      {errors.message && <span className="error-text">{errors.message}</span>}
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      className="jea-consult-submit-btn"
                      disabled={isSubmitting}
                    >
                      <span>{isSubmitting ? 'SCHEDULING SALON APPOINTMENT...' : 'CONFIRM VIRTUAL SALON REQUEST'}</span>
                      <BsArrowRight />
                    </button>

                    <p className="form-privacy-note">
                      🔒 Discretion Guaranteed. Your personal details are strictly encrypted and never shared.
                    </p>
                  </form>
                )}
              </div>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
}

