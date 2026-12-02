import { useState, useMemo, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BsArrowRight, BsStarFill } from 'react-icons/bs';
import ProductCard from '../components/ProductCard';
import { PRODUCTS_DATA, isProductInWishlist } from '../data/productsData';
import './Bestsellers.css';

gsap.registerPlugin(ScrollTrigger);

// Curated list of iconic bestsellers from PRODUCTS_DATA
const BESTSELLER_IDS = [
  'eb-seraphina-oval',
  'dj-riviera-tennis-necklace',
  'eb-celestial-solitaire',
  'dj-classic-eternity-tennis-bracelet',
  'wt-vendome-tourbillon',
  'eb-aurora-bridal-necklace',
  'dj-cascade-pave-tassel-drops',
  'jw-aurelia-gold-bangle',
];

const BESTSELLER_FILTER_TABS = [
  { id: 'all', label: 'All Bestsellers' },
  { id: 'rings', label: 'Solitaires & Rings' },
  { id: 'necklaces', label: 'Haute Colliers' },
  { id: 'earrings-bracelets', label: 'Earrings & Bracelets' },
  { id: 'watches', label: 'Haute Horlogerie' },
];

export default function Bestsellers({
  wishlistIds = [],
  onToggleWishlist,
  onAddToBag,
  onViewDetails,
  onExploreAll,
}) {
  const [activeTab, setActiveTab] = useState('all');
  const sectionRef = useRef(null);
  const headerRef = useRef(null);
  const gridRef = useRef(null);

  // Retrieve products in exact order of popularity
  const bestsellers = useMemo(() => {
    return BESTSELLER_IDS.map((id) => PRODUCTS_DATA.find((p) => p.id === id)).filter(Boolean);
  }, []);

  // Filter based on active tab
  const filteredBestsellers = useMemo(() => {
    if (activeTab === 'all') return bestsellers;
    if (activeTab === 'rings') {
      return bestsellers.filter((p) =>
        p.subCategory.toLowerCase().includes('ring') ||
        p.name.toLowerCase().includes('ring') ||
        p.name.toLowerCase().includes('solitaire')
      );
    }
    if (activeTab === 'necklaces') {
      return bestsellers.filter((p) =>
        p.subCategory.toLowerCase().includes('necklace') ||
        p.name.toLowerCase().includes('necklace') ||
        p.name.toLowerCase().includes('collier')
      );
    }
    if (activeTab === 'earrings-bracelets') {
      return bestsellers.filter((p) =>
        p.subCategory.toLowerCase().includes('earring') ||
        p.subCategory.toLowerCase().includes('bracelet') ||
        p.subCategory.toLowerCase().includes('bangle') ||
        p.name.toLowerCase().includes('bracelet') ||
        p.name.toLowerCase().includes('drop') ||
        p.name.toLowerCase().includes('cuff')
      );
    }
    if (activeTab === 'watches') {
      return bestsellers.filter((p) => p.category === 'watches');
    }
    return bestsellers;
  }, [bestsellers, activeTab]);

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
        '.jea-bestseller-item',
        { y: 35, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.1,
          duration: 0.8,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: gridRef.current,
            start: 'top 88%',
            toggleActions: 'play none none none',
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [filteredBestsellers]);

  return (
    <section className="jea-bestsellers-section" id="bestsellers" ref={sectionRef}>
      <div className="jea-bestsellers-container">
        
        {/* Section Header */}
        <div className="jea-bestsellers-header" ref={headerRef}>
          <div className="jea-bestsellers-eyebrow">
            <span className="jea-bestsellers-eyebrow-line" />
            <span className="jea-bestsellers-eyebrow-sparkle">✦</span>
            <span>TIMELESS FAVORITES</span>
            <span className="jea-bestsellers-eyebrow-sparkle">✦</span>
            <span className="jea-bestsellers-eyebrow-line" />
          </div>

          <h2 className="jea-bestsellers-heading">
            The Bestseller <span className="jea-bestsellers-heading-italic">Curations</span>
          </h2>

          <p className="jea-bestsellers-subtitle">
            Celebrated by discerning connoisseurs worldwide. Explore the most requested Place Vendôme icons, from brilliant oval halos to eternity tennis coll 예ers.
          </p>

          {/* Category Filter Tabs */}
          <div className="jea-bestsellers-tabs">
            {BESTSELLER_FILTER_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`jea-bestseller-tab ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Product Cards Grid Reusing ProductCard Component */}
        <div className="jea-bestsellers-grid" ref={gridRef}>
          {filteredBestsellers.map((product) => {
            const isWishlisted = isProductInWishlist(wishlistIds, product);
            return (
              <div key={product.id} className="jea-bestseller-item">
                <ProductCard
                  product={product}
                  isWishlisted={isWishlisted}
                  onToggleWishlist={onToggleWishlist}
                  onAddToBag={onAddToBag}
                  onViewDetails={onViewDetails}
                />
              </div>
            );
          })}
        </div>

        {/* Explore All CTA Bar */}
        <div className="jea-bestsellers-footer">
          <div className="jea-bestsellers-rating-pill">
            <BsStarFill className="star-icon" />
            <span>4.9 / 5.0 Average Collector Acclaim across 320+ verified acquisitions</span>
          </div>

          {onExploreAll && (
            <button
              type="button"
              className="jea-bestsellers-explore-btn"
              onClick={onExploreAll}
            >
              <span>VIEW COMPLETE MAISON CATALOGUE</span>
              <BsArrowRight />
            </button>
          )}
        </div>

      </div>
    </section>
  );
}

