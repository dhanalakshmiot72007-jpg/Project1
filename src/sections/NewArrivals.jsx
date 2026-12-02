import { useMemo, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BsArrowRight, BsStars } from 'react-icons/bs';
import ProductCard from '../components/ProductCard';
import { PRODUCTS_DATA, isProductInWishlist } from '../data/productsData';
import './NewArrivals.css';

gsap.registerPlugin(ScrollTrigger);

// Newly debuted creations across collections
const NEW_ARRIVAL_IDS = [
  'eb-imperial-bridal-set',
  'wt-diamant-imperial-pave',
  'dj-grand-vendome-solitaire-ring',
  'jw-renaissance-gold-necklace',
  'wt-avant-garde-skeleton',
  'dj-starburst-solitaire-earrings',
  'jw-argentum-choker',
  'eb-solitaire-royal-cushion',
];

export default function NewArrivals({
  wishlistIds = [],
  onToggleWishlist,
  onAddToBag,
  onViewDetails,
  onExploreNew,
}) {
  const sectionRef = useRef(null);
  const headerRef = useRef(null);
  const showcaseRef = useRef(null);
  const gridRef = useRef(null);

  const newProducts = useMemo(() => {
    return NEW_ARRIVAL_IDS.map((id) => PRODUCTS_DATA.find((p) => p.id === id)).filter(Boolean);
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
        showcaseRef.current,
        { y: 35, opacity: 0, scale: 0.98 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.9,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: showcaseRef.current,
            start: 'top 88%',
            toggleActions: 'play none none none',
          },
        }
      );

      gsap.fromTo(
        '.jea-new-grid-item',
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
  }, []);

  return (
    <section className="jea-new-section" id="new-arrivals" ref={sectionRef}>
      <div className="jea-new-container">

        {/* Section Header */}
        <div className="jea-new-header" ref={headerRef}>
          <div className="jea-new-eyebrow">
            <span className="jea-new-eyebrow-line" />
            <BsStars className="jea-new-eyebrow-sparkle" />
            <span>2026 MAISON DEBUTS</span>
            <BsStars className="jea-new-eyebrow-sparkle" />
            <span className="jea-new-eyebrow-line" />
          </div>

          <h2 className="jea-new-heading">
            New Arrivals & <span className="jea-new-heading-italic">Couture Debuts</span>
          </h2>

          <p className="jea-new-subtitle">
            Unveiling the season&apos;s most innovative silhouettes. Explore visionary creations sculpted with rare fancy-cut diamonds, sculptural gold chains, and high-complication horology.
          </p>
        </div>

        {/* Featured Editorial Spotlight Banner */}
        <div className="jea-new-spotlight" ref={showcaseRef}>
          <div className="jea-new-spotlight-visual">
            <img
              src="https://images.unsplash.com/photo-1600003014755-ba31aa59c4b6?auto=format&fit=crop&w=1200&q=85"
              alt="High Jewellery Parure Debut"
              className="jea-new-spotlight-img"
            />
            <div className="jea-new-spotlight-tag">
              <span>SPECIAL RELEASE</span>
            </div>
          </div>
          <div className="jea-new-spotlight-content">
            <span className="jea-new-spotlight-sub">HAUTE JOAILLERIE SUITE 2026</span>
            <h3 className="jea-new-spotlight-title">The Imperial Maharani Grand Suite</h3>
            <p className="jea-new-spotlight-desc">
              Over 380 hours of meticulous hand-assembly by our senior atelier joailliers. Featuring 28.5 carats of certified D-Flawless brilliant and marquise diamonds draped in fluid 18k champagne gold.
            </p>
            <div className="jea-new-spotlight-specs">
              <div className="spec-pill">28.50 Total Carats</div>
              <div className="spec-pill">Kimberley Certified</div>
              <div className="spec-pill">One-of-a-Kind Atelier Edition</div>
            </div>
            <div className="jea-new-spotlight-actions">
              <button
                type="button"
                className="jea-new-btn-primary"
                onClick={() => {
                  const item = PRODUCTS_DATA.find((p) => p.id === 'eb-imperial-bridal-set');
                  if (item && onViewDetails) onViewDetails(item);
                }}
              >
                <span>VIEW SUITE DETAILS</span>
                <BsArrowRight />
              </button>
            </div>
          </div>
        </div>

        {/* Grid of New Arrival Cards */}
        <div className="jea-new-grid" ref={gridRef}>
          {newProducts.slice(1, 7).map((product) => {
            const isWishlisted = isProductInWishlist(wishlistIds, product);
            return (
              <div key={product.id} className="jea-new-grid-item">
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

        {/* Bottom Navigation Link */}
        {onExploreNew && (
          <div className="jea-new-footer">
            <button
              type="button"
              className="jea-new-explore-all-btn"
              onClick={onExploreNew}
            >
              <span>EXPLORE ALL NEW DEBUTS</span>
              <BsArrowRight />
            </button>
          </div>
        )}

      </div>
    </section>
  );
}
