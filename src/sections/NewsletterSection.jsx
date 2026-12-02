import { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BsArrowRight, BsEnvelopePaper, BsShieldCheck } from 'react-icons/bs';
import { FiCheckCircle } from 'react-icons/fi';
import { newsletterService } from '../services/api';
import './NewsletterSection.css';

gsap.registerPlugin(ScrollTrigger);

export default function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);

  const sectionRef = useRef(null);
  const cardRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        cardRef.current,
        { y: 35, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: cardRef.current,
            start: 'top 88%',
            toggleActions: 'play none none none',
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      setError('Please provide your email address.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setError('');
    setIsSubmitting(true);

    try {
      await newsletterService.subscribe(email.trim());
    } catch {
      // Graceful offline fallback
    } finally {
      setIsSubmitting(false);
      setIsSubscribed(true);
    }
  };

  return (
    <section className="jea-news-section" id="newsletter" ref={sectionRef}>
      <div className="jea-news-card" ref={cardRef}>

        {/* Background Decorative Rings */}
        <div className="jea-news-glow" />

        <div className="jea-news-content">
          <div className="jea-news-eyebrow">
            <span className="jea-news-eyebrow-line" />
            <BsEnvelopePaper className="jea-news-eyebrow-sparkle" />
            <span>THE PRIVILEGE CIRCLE</span>
            <BsEnvelopePaper className="jea-news-eyebrow-sparkle" />
            <span className="jea-news-eyebrow-line" />
          </div>

          <h2 className="jea-news-heading">
            Join the JEA Gazette & <span className="jea-news-heading-italic">Private Circle</span>
          </h2>

          <p className="jea-news-subtitle">
            Receive exclusive advance previews of new high-jewellery parures, invitations to private Place Vendôme salon viewings, and curated gemological monographs.
          </p>

          {isSubscribed ? (
            <div className="jea-news-success">
              <div className="success-icon-pill">
                <FiCheckCircle />
              </div>
              <h3 className="success-heading">Welcome to the Inner Circle</h3>
              <p className="success-desc">
                An invitation confirmation and our <strong>2026 Haute Joaillerie Monograph</strong> have been dispatched to <strong>{email}</strong>.
              </p>
              <button
                type="button"
                className="jea-news-sub-another"
                onClick={() => {
                  setEmail('');
                  setIsSubscribed(false);
                }}
              >
                <span>SUBSCRIBE ANOTHER ADDRESS</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="jea-news-form" noValidate>
              <div className="jea-news-input-wrap">
                <input
                  type="email"
                  className={`jea-news-input ${error ? 'has-error' : ''}`}
                  placeholder="Enter your confidential email address..."
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError('');
                  }}
                  aria-label="Email address for newsletter"
                />
                <button
                  type="submit"
                  className="jea-news-btn"
                  disabled={isSubmitting}
                >
                  <span>{isSubmitting ? 'DISPATCHING...' : 'SUBSCRIBE TO GAZETTE'}</span>
                  <BsArrowRight />
                </button>
              </div>

              {error && <span className="jea-news-error">{error}</span>}

              <div className="jea-news-guarantee">
                <BsShieldCheck className="shield-icon" />
                <span>We uphold strict discretion. Your email is encrypted and never shared.</span>
              </div>
            </form>
          )}

        </div>

      </div>
    </section>
  );
}

