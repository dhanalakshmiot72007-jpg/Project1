import { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BsGem, BsShieldCheck, BsArrowRight } from 'react-icons/bs';
import { FiCheck, FiAlertCircle } from 'react-icons/fi';
import './JewelleryCareGuide.css';

gsap.registerPlugin(ScrollTrigger);

const CARE_GUIDES = [
  {
    id: 'diamonds',
    category: 'Diamonds & Solitaires',
    tag: 'SOLITAIRE BRILLIANCE',
    icon: BsGem,
    summary: 'Diamonds naturally attract sebum and oils. Regular gentle care restores maximum optical fire.',
    dos: [
      'Soak for 15 minutes in lukewarm water with a drop of gentle dish soap.',
      'Gently clean behind the prongs using an extra-soft baby toothbrush.',
      'Rinse under lukewarm running water (ensure sink drain is safely covered) and pat dry with microfiber.',
    ],
    donts: [
      'Never expose diamonds to household chlorine, bleach, or ultrasonic kitchen cleaners.',
      'Do not touch the diamond table facet directly with fingers when putting the piece on.',
    ],
    storageTip: 'Store in individual soft velvet compartments so diamond facets do not scratch softer gemstones.',
  },
  {
    id: 'rings',
    category: 'Rings & Bands',
    tag: 'PRONG & METAL HEALTH',
    icon: BsShieldCheck,
    summary: 'Rings endure the most daily contact. Protecting prong integrity ensures a lifetime of security.',
    dos: [
      'Remove your ring before heavy lifting, workouts, tennis, or gardening.',
      'Have your prongs inspected by a master jeweller once a year for claw tightness.',
      'Wipe down the inside of the shank with a lint-free cloth after daily wear.',
    ],
    donts: [
      'Avoid wearing rings while swimming in chlorinated pools or natural hot springs.',
      'Do not resize eternity pavé bands without consulting a certified high-jewellery master.',
    ],
    storageTip: 'Keep rings in individual ring slots inside your JEA signature velvet coffret.',
  },
  {
    id: 'necklaces',
    category: 'Necklaces & Colliers',
    tag: 'FLUID ARTICULATION',
    icon: BsGem,
    summary: 'Colliers drape against delicate skin and perfumes. Maintain their pristine luster with the "last on" rule.',
    dos: [
      'Follow the golden rule: "Last on, first off." Put your necklace on after perfume and cosmetics dry.',
      'Fasten the clasp securely immediately after removing to avoid chain entanglements.',
      'Gently wipe the chain links with a dry jeweler rouge cloth to revive metal mirror gloss.',
    ],
    donts: [
      'Never spray eau de parfum or hairspray directly onto diamond colliers.',
      'Do not sleep while wearing articulated colliers to prevent micro-hinge tension.',
    ],
    storageTip: 'Lay flat on padded velvet trays or suspend vertically from protected hooks.',
  },
  {
    id: 'earrings',
    category: 'Earrings & Drops',
    tag: 'POSTS & CLASPS',
    icon: BsShieldCheck,
    summary: 'From timeless studs to cascading chandeliers, keeping posts hygienic and clasps firm is essential.',
    dos: [
      'Gently wipe posts and butterfly backings with an alcohol-free sanitizing wipe after each wear.',
      'Check tension on French clip backings and screw backs periodically to ensure a snug fit.',
      'Store pairs together in dedicated velvet earring slots to prevent loss or mismatching.',
    ],
    donts: [
      'Never sleep with long chandelier drops or dangling diamond earrings.',
      'Do not force push-backs onto posts; slide gently to maintain spring tension.',
    ],
    storageTip: 'Secure backings in place before storing in your velvet travel pouch.',
  },
];

export default function JewelleryCareGuide({ onBookCleaning }) {
  const [activeTab, setActiveTab] = useState('diamonds');
  const sectionRef = useRef(null);
  const headerRef = useRef(null);
  const cardsRef = useRef(null);

  const activeGuide = CARE_GUIDES.find((g) => g.id === activeTab) || CARE_GUIDES[0];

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
        cardsRef.current,
        { y: 35, opacity: 0 },
        {
          y: 0,
          opacity: 1,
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
  }, [activeTab]);

  return (
    <section className="jea-care-section" id="care-guide" ref={sectionRef}>
      <div className="jea-care-container">
        
        {/* Section Header */}
        <div className="jea-care-header" ref={headerRef}>
          <div className="jea-care-eyebrow">
            <span className="jea-care-eyebrow-line" />
            <span className="jea-care-eyebrow-sparkle">✦</span>
            <span>PRESERVING ETERNAL RADIANCE</span>
            <span className="jea-care-eyebrow-sparkle">✦</span>
            <span className="jea-care-eyebrow-line" />
          </div>

          <h2 className="jea-care-heading">
            The Haute Joaillerie <span className="jea-care-heading-italic">Care Guide</span>
          </h2>

          <p className="jea-care-subtitle">
            Cherish your fine jewellery for generations. Simple, expert care principles from our Place Vendôme master conservators to keep your diamonds ablaze.
          </p>

          {/* Category Tabs */}
          <div className="jea-care-tabs">
            {CARE_GUIDES.map((guide) => (
              <button
                key={guide.id}
                type="button"
                className={`jea-care-tab ${activeTab === guide.id ? 'active' : ''}`}
                onClick={() => setActiveTab(guide.id)}
              >
                <span>{guide.category}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Active Guide Card */}
        <div className="jea-care-display-card" ref={cardsRef}>
          <div className="jea-care-display-top">
            <div>
              <span className="jea-care-badge">{activeGuide.tag}</span>
              <h3 className="jea-care-display-title">{activeGuide.category} Care Principles</h3>
            </div>
            <p className="jea-care-display-summary">{activeGuide.summary}</p>
          </div>

          <div className="row g-4 mt-2">
            
            {/* Recommended Care Column */}
            <div className="col-12 col-md-6">
              <div className="jea-care-box dos-box">
                <div className="box-title-row">
                  <FiCheck className="box-icon do-icon" />
                  <h4>Essential Care Rituals (Do)</h4>
                </div>
                <ul className="care-list">
                  {activeGuide.dos.map((item, i) => (
                    <li key={i}>
                      <span className="bullet-point">✦</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Things to Avoid Column */}
            <div className="col-12 col-md-6">
              <div className="jea-care-box donts-box">
                <div className="box-title-row">
                  <FiAlertCircle className="box-icon dont-icon" />
                  <h4>Practices to Avoid (Don&apos;t)</h4>
                </div>
                <ul className="care-list">
                  {activeGuide.donts.map((item, i) => (
                    <li key={i}>
                      <span className="bullet-cross">✕</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

          </div>

          {/* Storage Advice */}
          <div className="jea-care-storage-box">
            <span className="storage-lbl">ATELIER STORAGE RECOMMENDATION:</span>
            <p className="storage-text">{activeGuide.storageTip}</p>
          </div>
        </div>

        {/* Lifetime Maintenance Callout */}
        <div className="jea-care-lifetime-banner">
          <div className="banner-content">
            <BsShieldCheck className="shield-icon" />
            <div>
              <h4>Complimentary Lifetime Atelier Maintenance</h4>
              <p>
                Every JEA acquisition includes complimentary annual ultrasonic sonic-bath cleaning, claw-tightening, and rhodium refreshment at our Paris, London, and Mumbai ateliers.
              </p>
            </div>
          </div>
          {onBookCleaning && (
            <button
              type="button"
              className="jea-care-btn-primary"
              onClick={onBookCleaning}
            >
              <span>BOOK ATELIER CLEANING</span>
              <BsArrowRight />
            </button>
          )}
        </div>

      </div>
    </section>
  );
}

