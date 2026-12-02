import { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BsStarFill } from 'react-icons/bs';
import { FaQuoteLeft } from 'react-icons/fa';
import { reviewService } from '../services/api';
import './CustomerReviews.css';

gsap.registerPlugin(ScrollTrigger);

// Clearly identifiable demo reviews as fallback
const DEMO_REVIEWS = [
  {
    id: 1,
    name: 'Eleanor de Valois',
    location: 'Paris, France',
    demoLabel: 'Demo Review',
    pieceAcquired: 'The Seraphina Oval Halo Engagement Ring',
    metal: '18K White Gold & 2.20ct Diamond',
    rating: 5,
    date: 'October 2026',
    feedback:
      'The Seraphina oval ring completely surpassed our highest expectations. The fire and scintillation under natural light are mesmerizing. The unboxing experience with the burgundy velvet coffret and embossed GIA passport made our engagement moment truly indelible.',
  },
  {
    id: 2,
    name: 'Devina & Arjun Mehta',
    location: 'Mumbai, India',
    demoLabel: 'Demo Review',
    pieceAcquired: 'The Imperial Maharani Grand Bridal Suite',
    metal: '18K Champagne Gold & Platinum',
    rating: 5,
    date: 'September 2026',
    feedback:
      'Commissioning our bespoke bridal parure was a masterclass in personalized luxury. The virtual consultation allowed us to examine the diamonds under 4K magnification, and the fluid drape across the neckline feels as light as silk.',
  },
  {
    id: 3,
    name: 'Sophia Richardson',
    location: 'London, UK',
    demoLabel: 'Demo Review',
    pieceAcquired: 'The Sovereign 8-Carat Eternity Tennis Bracelet',
    metal: '950 Platinum & Flawless Brilliants',
    rating: 5,
    date: 'August 2026',
    feedback:
      'The Sovereign tennis bracelet is pure liquid fire on the wrist. The invisible clasp is an engineering triumph that never snags on silk sleeves. Knowing every single diamond is 100% Kimberley-certified gave me absolute peace of mind.',
  },
  {
    id: 4,
    name: 'Julian & Marcus Vance',
    location: 'New York, USA',
    demoLabel: 'Demo Review',
    pieceAcquired: 'Place Vendôme Tourbillon Automatic',
    metal: '18K Rose Gold & Baguette Bezel',
    rating: 5,
    date: 'July 2026',
    feedback:
      'As a lifelong collector of Haute Horlogerie, the Place Vendôme Tourbillon is an undeniable triumph. The baguette diamond setting around the tourbillon cage captures light with refined restraint.',
  },
];

export default function CustomerReviews() {
  const sectionRef = useRef(null);
  const headerRef = useRef(null);
  const cardsRef = useRef(null);
  const [reviewsList, setReviewsList] = useState(DEMO_REVIEWS);

  useEffect(() => {
    let isMounted = true;
    reviewService.getReviews()
      .then((data) => {
        if (isMounted && data.success && Array.isArray(data.reviews) && data.reviews.length > 0) {
          setReviewsList(data.reviews);
        }
      })
      .catch(() => {
        // Fall back to DEMO_REVIEWS seamlessly
      });

    return () => {
      isMounted = false;
    };
  }, []);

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
        '.jea-review-card',
        { y: 35, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.12,
          duration: 0.8,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: cardsRef.current,
            start: 'top 88%',
            toggleActions: 'play none none none',
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section className="jea-reviews-section" id="customer-reviews" ref={sectionRef}>
      <div className="jea-reviews-container">

        {/* Section Header */}
        <div className="jea-reviews-header" ref={headerRef}>
          <div className="jea-reviews-eyebrow">
            <span className="jea-reviews-eyebrow-line" />
            <span className="jea-reviews-eyebrow-sparkle">✦</span>
            <span>DEMO COLLECTOR IMPRESSIONS</span>
            <span className="jea-reviews-eyebrow-sparkle">✦</span>
            <span className="jea-reviews-eyebrow-line" />
          </div>

          <h2 className="jea-reviews-heading">
            Voices of Our <span className="jea-reviews-heading-italic">Patrons & Collectors</span>
          </h2>

          <p className="jea-reviews-subtitle">
            Representative demonstrative reviews illustrating client experiences across bespoke bridal, solitaire rings, and high horology. (Clearly identifiable demo content).
          </p>

          <div className="jea-reviews-demo-badge">
            <span>DEMO CONTENT NOTICE: Curated demonstrative reviews for platform evaluation</span>
          </div>
        </div>

        {/* Reviews Grid */}
        <div className="jea-reviews-grid" ref={cardsRef}>
          {reviewsList.map((review, idx) => (
            <div key={review._id || review.id || idx} className="jea-review-card">
              <div className="jea-review-card-top">
                <FaQuoteLeft className="jea-quote-icon" />
                <div className="jea-stars-row">
                  {[...Array(review.rating || 5)].map((_, i) => (
                    <BsStarFill key={i} className="star-icon" />
                  ))}
                </div>
              </div>

              <p className="jea-review-text">&ldquo;{review.feedback}&rdquo;</p>

              <div className="jea-review-piece-badge">
                <span className="piece-lbl">Acquired:</span>
                <span className="piece-name">{review.pieceAcquired || 'Haute Joaillerie Creation'}</span>
              </div>

              <div className="jea-review-card-divider" />

              <div className="jea-review-author">
                <div className="author-avatar">
                  {review.name.charAt(0)}
                </div>
                <div className="author-info">
                  <div className="author-name-row">
                    <span className="author-name">{review.name}</span>
                    <span className="demo-tag">({review.demoLabel})</span>
                  </div>
                  <span className="author-loc">{review.location} • {review.date}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Collector Satisfaction Bar */}
        <div className="jea-reviews-summary-bar">
          <div className="summary-item">
            <span className="summary-val">5.0 / 5.0</span>
            <span className="summary-lbl">Demo Collector Rating</span>
          </div>
          <div className="summary-sep" />
          <div className="summary-item">
            <span className="summary-val">100%</span>
            <span className="summary-lbl">GIA Certified Provenance</span>
          </div>
          <div className="summary-sep" />
          <div className="summary-item">
            <span className="summary-val">30 Days</span>
            <span className="summary-lbl">Complimentary Return Window</span>
          </div>
          <div className="summary-sep" />
          <div className="summary-item">
            <span className="summary-val">Lifetime</span>
            <span className="summary-lbl">Atelier Ultrasonic Cleaning</span>
          </div>
        </div>

      </div>
    </section>
  );
}
