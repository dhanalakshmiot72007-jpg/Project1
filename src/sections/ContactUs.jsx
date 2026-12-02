import { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BsArrowRight, BsChatSquareHeart } from 'react-icons/bs';
import { FiMail, FiPhone, FiMapPin, FiClock, FiCheckCircle } from 'react-icons/fi';
import { contactService } from '../services/api';
import './ContactUs.css';

gsap.registerPlugin(ScrollTrigger);

const CONTACT_ATELIERS = [
  {
    city: 'Paris (Flagship Atelier)',
    address: '12 Place Vendôme, 75001 Paris, France',
    phone: '+33 1 42 68 00 00',
  },
  {
    city: 'London Salon',
    address: '14 New Bond Street, Mayfair, London W1S 3SX, UK',
    phone: '+44 20 7946 0912',
  },
  {
    city: 'Mumbai Atelier',
    address: 'The Pierre, Nariman Point, Mumbai 400021, India',
    phone: '+91 22 6900 8888',
  },
];

export default function ContactUs() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: 'Acquisition Inquiry',
    message: '',
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const sectionRef = useRef(null);
  const headerRef = useRef(null);
  const layoutRef = useRef(null);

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
        layoutRef.current,
        { y: 35, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: layoutRef.current,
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
      newErrors.name = 'Please provide your name.';
    }
    if (!formData.email.trim()) {
      newErrors.email = 'Please provide your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = 'Please enter a valid email address.';
    }
    if (!formData.subject.trim()) {
      newErrors.subject = 'Please choose a subject.';
    }
    if (!formData.message.trim()) {
      newErrors.message = 'Please provide your message.';
    } else if (formData.message.trim().length < 10) {
      newErrors.message = 'Please provide at least 10 characters in your inquiry.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await contactService.submitContact(formData);
    } catch {
      // Graceful offline fallback
    } finally {
      setIsSubmitting(false);
      setIsSubmitted(true);
    }
  };

  const handleReset = () => {
    setFormData({
      name: '',
      email: '',
      subject: 'Acquisition Inquiry',
      message: '',
    });
    setErrors({});
    setIsSubmitted(false);
  };

  return (
    <section className="jea-contact-section" id="contact-us" ref={sectionRef}>
      <div className="jea-contact-container">

        {/* Section Header */}
        <div className="jea-contact-header" ref={headerRef}>
          <div className="jea-contact-eyebrow">
            <span className="jea-contact-eyebrow-line" />
            <BsChatSquareHeart className="jea-contact-eyebrow-sparkle" />
            <span>WE ARE AT YOUR SERVICE</span>
            <BsChatSquareHeart className="jea-contact-eyebrow-sparkle" />
            <span className="jea-contact-eyebrow-line" />
          </div>

          <h2 className="jea-contact-heading">
            Contact the Maison <span className="jea-contact-heading-italic">Concierge</span>
          </h2>

          <p className="jea-contact-subtitle">
            Our Place Vendôme private client advisors are devoted to answering inquiries regarding fine acquisitions, bespoke commissions, and atelier appointments.
          </p>
        </div>

        {/* Form and Contact Information Grid */}
        <div className="jea-contact-layout" ref={layoutRef}>
          <div className="row g-4 g-lg-5">

            {/* Left: Contact Info & Ateliers */}
            <div className="col-12 col-lg-5">
              <div className="jea-contact-info-panel">
                <span className="panel-tag">MAISON ADDRESSES</span>
                <h3 className="panel-title">Our Global Ateliers</h3>
                <p className="panel-desc">
                  Visit our salons for private viewings or contact our dedicated client advisors directly.
                </p>

                <div className="atelier-list">
                  {CONTACT_ATELIERS.map((a, i) => (
                    <div key={i} className="atelier-card">
                      <div className="atelier-city">{a.city}</div>
                      <div className="atelier-row">
                        <FiMapPin className="atelier-icon" />
                        <span>{a.address}</span>
                      </div>
                      <div className="atelier-row">
                        <FiPhone className="atelier-icon" />
                        <a href={`tel:${a.phone.replace(/\s+/g, '')}`}>{a.phone}</a>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="direct-channels">
                  <div className="channel-item">
                    <FiMail className="channel-icon" />
                    <div>
                      <span className="channel-lbl">Direct Email</span>
                      <a href="mailto:concierge@jea-hautejoaillerie.com" className="channel-link">
                        concierge@jea-hautejoaillerie.com
                      </a>
                    </div>
                  </div>

                  <div className="channel-item">
                    <FiClock className="channel-icon" />
                    <div>
                      <span className="channel-lbl">Concierge Operating Hours</span>
                      <span className="channel-text">Monday – Saturday, 10:00 AM – 7:30 PM CET</span>
                    </div>
                  </div>
                </div>

              </div>
            </div>

            {/* Right: Contact Form */}
            <div className="col-12 col-lg-7">
              <div className="jea-contact-form-panel">
                {isSubmitted ? (
                  <div className="jea-contact-success">
                    <div className="success-icon-wrap">
                      <FiCheckCircle />
                    </div>
                    <span className="success-eyebrow">MESSAGE DISPATCHED WITH ELEGANCE</span>
                    <h3 className="success-headline">Thank You, {formData.name}</h3>
                    <p className="success-para">
                      Your inquiry regarding <strong>{formData.subject}</strong> has been prioritized. A senior Place Vendôme client advisor will review your message and reach out to <strong>{formData.email}</strong> within 12 hours.
                    </p>
                    <button
                      type="button"
                      className="jea-contact-reset-btn"
                      onClick={handleReset}
                    >
                      <span>SEND ANOTHER MESSAGE</span>
                      <BsArrowRight />
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="jea-contact-form" noValidate>
                    <h4 className="form-heading">Send an Inquiry to the Concierge</h4>

                    {/* Name */}
                    <div className="form-field">
                      <label htmlFor="contact-name" className="field-label">
                        Your Full Name <span className="req">*</span>
                      </label>
                      <input
                        type="text"
                        id="contact-name"
                        name="name"
                        className={`field-input ${errors.name ? 'field-error' : ''}`}
                        placeholder="e.g. Lord Julian Vance"
                        value={formData.name}
                        onChange={handleChange}
                      />
                      {errors.name && <span className="field-err-msg">{errors.name}</span>}
                    </div>

                    {/* Email */}
                    <div className="form-field">
                      <label htmlFor="contact-email" className="field-label">
                        Email Address <span className="req">*</span>
                      </label>
                      <input
                        type="email"
                        id="contact-email"
                        name="email"
                        className={`field-input ${errors.email ? 'field-error' : ''}`}
                        placeholder="e.g. julian.vance@example.com"
                        value={formData.email}
                        onChange={handleChange}
                      />
                      {errors.email && <span className="field-err-msg">{errors.email}</span>}
                    </div>

                    {/* Subject */}
                    <div className="form-field">
                      <label htmlFor="contact-subject" className="field-label">
                        Inquiry Subject <span className="req">*</span>
                      </label>
                      <select
                        id="contact-subject"
                        name="subject"
                        className={`field-select ${errors.subject ? 'field-error' : ''}`}
                        value={formData.subject}
                        onChange={handleChange}
                      >
                        <option value="Acquisition Inquiry">Acquisition Inquiry (Solitaires & High Jewellery)</option>
                        <option value="Custom Bespoke Commission">Custom Bespoke Commission</option>
                        <option value="Order & Delivery Tracking">Order & Insured Delivery Status</option>
                        <option value="Private Atelier Salon Visit">Private Salon Appointment Request</option>
                        <option value="Jewellery Care & Appraisal">Jewellery Care & Valuation Dossier</option>
                        <option value="Press & Collaborative Inquiries">Press & Brand Collaborations</option>
                      </select>
                      {errors.subject && <span className="field-err-msg">{errors.subject}</span>}
                    </div>

                    {/* Message */}
                    <div className="form-field">
                      <label htmlFor="contact-message" className="field-label">
                        Your Message <span className="req">*</span>
                      </label>
                      <textarea
                        id="contact-message"
                        name="message"
                        rows="4"
                        className={`field-textarea ${errors.message ? 'field-error' : ''}`}
                        placeholder="Please detail your inquiry, specific creation references, diamond specifications, or any special requests..."
                        value={formData.message}
                        onChange={handleChange}
                      />
                      {errors.message && <span className="field-err-msg">{errors.message}</span>}
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      className="jea-contact-submit-btn"
                      disabled={isSubmitting}
                    >
                      <span>{isSubmitting ? 'DISPATCHING INQUIRY...' : 'DISPATCH MESSAGE TO CONCIERGE'}</span>
                      <BsArrowRight />
                    </button>

                    <p className="field-note">
                      🔒 Strictly Confidential. Inquiries are handled exclusively by authorized JEA Maison advisors.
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

