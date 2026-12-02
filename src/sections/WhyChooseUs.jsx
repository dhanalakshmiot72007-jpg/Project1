import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BsGem, BsShieldCheck, BsBoxSeam, BsHeadset, BsArrowRight } from 'react-icons/bs';
import { FiCheckCircle } from 'react-icons/fi';
import './WhyChooseUs.css';

gsap.registerPlugin(ScrollTrigger);

const WHY_CHOOSE_ITEMS = [
  {
    id: 'craftsmanship',
    icon: BsGem,
    title: 'Premium Craftsmanship',
    subtitle: 'Place Vendôme Heritage',
    description:
      'Every creation is sculpted by master bench joailliers with decades of haute horlogerie and jewellery expertise. Microscopic pavé settings, hand-pierced baskets, and mirror-finished gold ensure flawless brilliance from every perspective.',
    highlights: [
      'Over 120 hours of hand-sculpting per piece',
      'Micro-pavé settings inspected under 40x zoom',
      'Solid 18K gold and pure 950 platinum only',
    ],
    badge: 'MASTER ATELIER',
  },
  {
    id: 'quality',
    icon: BsShieldCheck,
    title: 'Quality Assurance',
    subtitle: 'Certified Diamond Integrity',
    description:
      'We work exclusively with 100% conflict-free, ethically mined diamonds adhering strictly to the Kimberley Process. Every center stone is certified by GIA with individual laser-engraved serial inscriptions and documented dossiers.',
    highlights: [
      'GIA and IGI individual grading certification',
      'Triple Excellent standard: Cut, Polish, Symmetry',
      '100% Kimberley Process ethical compliance',
    ],
    badge: '100% ETHICAL & GIA',
  },
  {
    id: 'packaging',
    icon: BsBoxSeam,
    title: 'Elegant Packaging',
    subtitle: 'The Signature JEA Coffret',
    description:
      'Unboxing an heirloom is an indelible memory. Each piece arrives encased within a hand-stitched burgundy velvet jewel case with champagne gold accents, accompanied by a leather travel pouch, microfiber buffer, and sealed certificate folio.',
    highlights: [
      'Signature hand-stitched velvet jewel coffret',
      'Embossed gold foil certificate folio & passport',
      'Protective Italian leather travel case included',
    ],
    badge: 'SIGNATURE VELVET COFFRET',
  },
  {
    id: 'support',
    icon: BsHeadset,
    title: 'Customer Support',
    subtitle: 'Dedicated Private Concierge',
    description:
      'Enjoy seamless, confidential guidance from our Place Vendôme private client advisors. From personalized ring sizing and bespoke customisations to lifetime complimentary cleaning and worldwide insured white-glove transport.',
    highlights: [
      'Personal 24/7 client advisor assigned to you',
      'Lifetime complimentary ultrasonic cleaning',
      'Fully insured white-glove global transport',
    ],
    badge: 'CONCIERGE CARE',
  },
];

export default function WhyChooseUs({ onExploreCreations, onConsultConcierge }) {
  const sectionRef = useRef(null);
  const headerRef = useRef(null);
  const cardsRef = useRef(null);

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
        '.jea-why-card',
        { y: 35, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.14,
          duration: 0.85,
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
    <section className="jea-why-section" id="why-choose-us" ref={sectionRef}>
      <div className="jea-why-container">
        
        {/* Section Header */}
        <div className="jea-why-header" ref={headerRef}>
          <div className="jea-why-eyebrow">
            <span className="jea-why-eyebrow-line" />
            <span className="jea-why-eyebrow-sparkle">✦</span>
            <span>THE MAISON DISTINCTION</span>
            <span className="jea-why-eyebrow-sparkle">✦</span>
            <span className="jea-why-eyebrow-line" />
          </div>

          <h2 className="jea-why-heading">
            Why Choose <span className="jea-why-heading-italic">JEA Haute Joaillerie</span>
          </h2>

          <p className="jea-why-subtitle">
            Defined by uncompromising devotion to the art of fine jewellery. Discover the pillars of precision, trust, and luxury that distinguish every JEA creation.
          </p>
        </div>

        {/* 4 Feature Columns Grid */}
        <div className="jea-why-grid" ref={cardsRef}>
          {WHY_CHOOSE_ITEMS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div key={item.id} className="jea-why-card">
                <div className="jea-why-card-inner">
                  {/* Card Header with Icon and Index */}
                  <div className="jea-why-card-top">
                    <div className="jea-why-icon-bubble">
                      <Icon className="jea-why-icon" />
                    </div>
                    <span className="jea-why-idx">0{idx + 1}</span>
                  </div>

                  <span className="jea-why-badge">{item.badge}</span>

                  <h3 className="jea-why-card-title">{item.title}</h3>
                  <div className="jea-why-card-subtitle">{item.subtitle}</div>

                  <p className="jea-why-card-desc">{item.description}</p>

                  <div className="jea-why-card-divider" />

                  {/* Highlighting Points */}
                  <ul className="jea-why-highlights">
                    {item.highlights.map((h, i) => (
                      <li key={i}>
                        <FiCheckCircle className="jea-why-check" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Assurance Banner */}
        <div className="jea-why-bottom-banner">
          <div className="jea-why-banner-text">
            <h4>Bespoke Commissions & Private Consultations</h4>
            <p>
              Looking for a custom engagement solitaire or one-of-a-kind high-jewellery parure? Our master artisans bring your unique story to life.
            </p>
          </div>
          <div className="jea-why-banner-actions">
            {onConsultConcierge && (
              <button
                type="button"
                className="jea-why-btn-primary"
                onClick={onConsultConcierge}
              >
                <span>BOOK ATELIER CONSULTATION</span>
                <BsArrowRight />
              </button>
            )}
            {onExploreCreations && (
              <button
                type="button"
                className="jea-why-btn-secondary"
                onClick={onExploreCreations}
              >
                <span>EXPLORE ALL COLLECTIONS</span>
              </button>
            )}
          </div>
        </div>

      </div>
    </section>
  );
}

