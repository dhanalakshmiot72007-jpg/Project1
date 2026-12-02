import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import gsap from 'gsap';
import {
  IoSearchOutline,
  IoBagOutline,
  IoCloseOutline,
  IoMenuOutline
} from 'react-icons/io5';
import {
  BsArrowRight,
  BsChevronLeft,
  BsChevronRight
} from 'react-icons/bs';
import { FiArrowUpRight, FiHeart, FiTrash2, FiUser } from 'react-icons/fi';
import AboutSection from './sections/AboutSection';
import AboutPage from './sections/AboutPage';
import FeaturedCollections from './sections/FeaturedCollections';
import ConsultationModal from './sections/ConsultationModal';
import WhyChooseUs from './sections/WhyChooseUs';
import Bestsellers from './sections/Bestsellers';
import NewArrivals from './sections/NewArrivals';
import OurCraftsmanship from './sections/OurCraftsmanship';
import CustomerReviews from './sections/CustomerReviews';
import JewelleryCareGuide from './sections/JewelleryCareGuide';
import FAQSection from './sections/FAQSection';
import VirtualConsultation from './sections/VirtualConsultation';
import ContactUs from './sections/ContactUs';
import NewsletterSection from './sections/NewsletterSection';
import Footer from './sections/Footer';
import CategoryPage from './components/CategoryPage';
import ProductDetailModal from './components/ProductDetailModal';
import WishlistDrawer from './components/WishlistDrawer';
import CustomerAuthModal from './components/CustomerAuthModal';
import CheckoutModal from './components/CheckoutModal';
import AdminPortal from './admin/AdminPortal';
import { customerService, productService, normalizeProduct } from './services/api';
import {
  CATEGORY_CONFIGS,
  PRODUCTS_DATA,
  getProductsByCategory,
  getProductById,
  getProductIdCandidates,
  getCanonicalProductId,
  doesProductMatchId,
  isProductInWishlist,
  formatINR
} from './data/productsData';
import './App.css';

// Curated Luxury High-Jewellery Campaign Slides
const CAMPAIGN_SLIDES = [
  {
    id: 1,
    tag: 'HAUTE JOAILLERIE 2026',
    headlineLead: 'Timeless Jewellery.',
    headlineAccent: 'Endless Elegance.',
    description:
      'Meticulously sculpted by master artisans using the rarest conflict-free diamonds and pure 18k precious metals. An eternal expression of distinction, grace, and modern heirloom heritage.',
    mainImage:
      'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1200&q=85',
    mainCaptionTag: 'PARISIAN HIGH JEWELLERY',
    mainCaptionTitle: 'AURORA DIAMOND COLLIER',
    mainCaptionSpec: '18K WHITE GOLD & 14.8 CARAT BRILLIANT PAVE',
    overlapImage:
      'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=85',
    overlapSubtitle: 'SOLITAIRE ATELIER',
    overlapTitle: 'Celestial Emerald Ring',
    overlapPrice: '₹15,40,000',
    priceNumber: 1540000,
    sealText: '100% ETHICALLY CERTIFIED',
  },
  {
    id: 2,
    tag: 'ROYAL HERITAGE SUITE',
    headlineLead: 'Pure Brilliance.',
    headlineAccent: 'Rare Gemstones.',
    description:
      'Indulge in vibrant certified royal sapphires and cascading emerald cuts designed to capture light from every facet. Crafted for memorable galas and lifetime milestones.',
    mainImage:
      'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1000&q=85',
    mainCaptionTag: 'ROYAL SAPPHIRE ARCHIVE',
    mainCaptionTitle: "L'ÉTOILE SAPPHIRE SUITE",
    mainCaptionSpec: 'ROYAL BLUE CEYLON SAPPHIRE & PLATINUM',
    overlapImage:
      'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=85',
    overlapSubtitle: 'EMERALD ARCHITECTURE',
    overlapTitle: 'Verdant Cascade Drops',
    overlapPrice: '₹19,80,000',
    priceNumber: 1980000,
    sealText: 'HANDCRAFTED IN PLACE VENDÔME',
  },
  {
    id: 3,
    tag: 'BRIDAL HEIRLOOMS',
    headlineLead: 'Devotion Eternal.',
    headlineAccent: 'Bespoke Heirlooms.',
    description:
      'Every solitaire tells an unforgettable love story. Our master setters hand-select each stone for exceptional cut, clarity, and incandescent brilliance that spans generations.',
    mainImage:
      'https://images.unsplash.com/photo-1600003014755-ba31aa59c4b6?auto=format&fit=crop&w=1200&q=85',
    mainCaptionTag: 'BRIDAL HIGH COUTURE',
    mainCaptionTitle: 'SERAPHINA SOLITAIRE PARURE',
    mainCaptionSpec: 'FLAWLESS DE BEERS CERTIFIED BRILLIANTS',
    overlapImage:
      'https://images.unsplash.com/photo-1573408301185-9146fe634ad0?auto=format&fit=crop&w=800&q=85',
    overlapSubtitle: 'ENGAGEMENT COUTURE',
    overlapTitle: 'Aurelia Oval Halo Band',
    overlapPrice: '₹12,50,000',
    priceNumber: 1250000,
    sealText: 'LIFETIME GIA GUARANTEE',
  },
];

const NAVIGATION_ITEMS = [
  'ABOUT US',
  'DIAMOND JEWELLERY',
  'JEWELLERY',
  'ENGAGEMENT & BRIDAL',
  'WATCHES',
];

const SEARCH_SUGGESTIONS = [
  { label: 'Diamond Necklaces', targetRoute: 'diamond-jewellery' },
  { label: 'Emerald-Cut Solitaires', targetRoute: 'engagement-bridal' },
  { label: '18K Rose Gold Bangles', targetRoute: 'jewellery' },
  { label: 'Haute Joaillerie Earrings', targetRoute: 'diamond-jewellery' },
  { label: 'Bespoke Bridal Sets', targetRoute: 'engagement-bridal' },
  { label: 'Tourbillon Timepieces', targetRoute: 'watches' },
];

const normalizeWishlistIds = (rawList) => {
  if (!Array.isArray(rawList)) return [];
  const seen = new Set();
  const normalized = [];

  for (const entry of rawList) {
    let id = '';
    if (typeof entry === 'string' || typeof entry === 'number') {
      id = String(entry).trim();
    } else if (entry && typeof entry === 'object') {
      id = getCanonicalProductId(entry);
    }

    if (id && !seen.has(id)) {
      seen.add(id);
      normalized.push(id);
    }
  }

  return normalized;
};

export default function App() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLiked, setIsLiked] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [customer, setCustomer] = useState(() => customerService.getStoredCustomer());
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('login');
  const [authProfileTab, setAuthProfileTab] = useState('profile');
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  // Parse hash to determine route and product deep link
  const parseHash = () => {
    if (typeof window === 'undefined') return { route: 'home', productId: null };
    const hash = window.location.hash.toLowerCase().replace(/^#\/?/, '').trim();

    if (hash.startsWith('product-') || hash.startsWith('product/')) {
      const pId = window.location.hash.replace(/^#\/?product[-/]/i, '').trim();
      return { route: null, productId: pId };
    }

    if (hash === 'admin' || hash.startsWith('admin')) return { route: 'admin', productId: null };
    if (hash.includes('about')) return { route: 'about', productId: null };
    if (hash.includes('engagement') || hash.includes('bridal')) return { route: 'engagement-bridal', productId: null };
    if (hash.includes('watch')) return { route: 'watches', productId: null };
    if (hash.includes('jewellery') || hash.includes('jewelry')) {
      if (hash.includes('diamond')) {
        return { route: 'diamond-jewellery', productId: null };
      }
      return { route: 'jewellery', productId: null };
    }
    if (hash.includes('diamond')) return { route: 'diamond-jewellery', productId: null };

    return { route: 'home', productId: null };
  };

  const initialParsed = parseHash();
  const [currentRoute, setCurrentRoute] = useState(initialParsed.route || 'home');

  const [isConsultationOpen, setIsConsultationOpen] = useState(
    () => typeof window !== 'undefined' && window.location.hash.toLowerCase().includes('consultation')
  );

  // Restore & verify customer session on mount if JWT exists
  useEffect(() => {
    const token = customerService.getStoredToken();
    if (!token) return;

    let active = true;
    customerService
      .getProfile()
      .then((res) => {
        if (active && res?.success && res.customer) {
          setCustomer(res.customer);
        }
      })
      .catch(() => {
        customerService.clearStoredAuth();
        if (active) setCustomer(null);
      });

    return () => {
      active = false;
    };
  }, []);

  const openAuthModal = (mode = 'login', profileTab = 'profile') => {
    setAuthModalMode(mode);
    setAuthProfileTab(profileTab);
    setIsAuthModalOpen(true);
  };

  const findKnownProductRef = useRef((id) => getProductById(id));

  // Synchronize route with hashchange and popstate events (supports browser back/forward)
  useEffect(() => {
    const handleHashChange = () => {
      const { route, productId } = parseHash();
      if (productId) {
        const prod = findKnownProductRef.current(productId);
        if (prod) {
          setSelectedProduct(prod);
          if (prod.category) setCurrentRoute(prod.category);
        } else {
          productService
            .getProductById(productId)
            .then((res) => {
              if (res?.product) {
                setSelectedProduct(res.product);
                if (res.product.category) setCurrentRoute(res.product.category);
              }
            })
            .catch(() => {});
        }
      } else {
        setSelectedProduct(null);
        if (route) setCurrentRoute(route);
      }

      if (window.location.hash.toLowerCase().includes('consultation')) {
        setIsConsultationOpen(true);
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    window.addEventListener('popstate', handleHashChange);

    // Initial check on mount
    handleHashChange();

    return () => {
      window.removeEventListener('hashchange', handleHashChange);
      window.removeEventListener('popstate', handleHashChange);
    };
  }, []);

  // Compute active navbar item from current route
  const activeNav = useMemo(() => {
    switch (currentRoute) {
      case 'about':
        return 'ABOUT US';
      case 'diamond-jewellery':
        return 'DIAMOND JEWELLERY';
      case 'jewellery':
        return 'JEWELLERY';
      case 'engagement-bridal':
        return 'ENGAGEMENT & BRIDAL';
      case 'watches':
        return 'WATCHES';
      default:
        return '';
    }
  }, [currentRoute]);

  const navigateTo = (route, targetId) => {
    setCurrentRoute(route);
    setSelectedProduct(null);

    if (route === 'admin') {
      window.location.hash = '#admin';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (route === 'home') {
      if (targetId) {
        window.location.hash = `#${targetId}`;
        setTimeout(() => {
          const el = document.getElementById(targetId);
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }, 80);
      } else {
        window.location.hash = '#home';
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else {
      window.location.hash = `#${route}`;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // =========================================================================
  // PERSISTENT CART & WISHLIST VIA LOCALSTORAGE
  // =========================================================================
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem('jea_cart_items');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [wishlistIds, setWishlistIds] = useState(() => {
    try {
      const saved = localStorage.getItem('jea_wishlist_ids');
      return saved ? normalizeWishlistIds(JSON.parse(saved)) : [];
    } catch {
      return [];
    }
  });

  // Backend API & session-cached products for resolving wishlist & deep-linked items
  const [apiProducts, setApiProducts] = useState([]);
  const [extraProducts, setExtraProducts] = useState([]);
  const [apiCatalogLoaded, setApiCatalogLoaded] = useState(false);

  const allKnownProducts = useMemo(() => {
    return [...apiProducts, ...extraProducts, ...PRODUCTS_DATA];
  }, [apiProducts, extraProducts]);

  const findKnownProductById = useCallback(
    (id) => getProductById(id, allKnownProducts),
    [allKnownProducts]
  );

  useEffect(() => {
    findKnownProductRef.current = findKnownProductById;
  }, [findKnownProductById]);

  // Fetch backend catalog on mount and when returning from admin portal
  useEffect(() => {
    if (currentRoute === 'admin') return;
    let active = true;

    productService
      .getProducts()
      .then((res) => {
        if (!active) return;
        if (Array.isArray(res?.products)) {
          setApiProducts(res.products);
        }
        setApiCatalogLoaded(true);
      })
      .catch((err) => {
        if (!active) return;
        console.warn('[JEA Atelier] Unable to preload backend products for wishlist:', err.message);
      });

    return () => {
      active = false;
    };
  }, [currentRoute]);

  // Resolve any wishlist IDs not yet found in local/catalog state directly from backend API
  useEffect(() => {
    const unresolvedIds = wishlistIds.filter((id) => !findKnownProductById(id));
    if (unresolvedIds.length === 0) return;

    let active = true;

    Promise.allSettled(
      unresolvedIds.map((id) =>
        productService
          .getProductById(id)
          .then((res) => ({ id, product: res?.product || null }))
          .catch((err) => ({ id, status: err?.status, error: err }))
      )
    ).then((results) => {
      if (!active) return;

      const resolvedProducts = [];
      const notFoundIds = [];

      for (const result of results) {
        if (result.status !== 'fulfilled') continue;
        const val = result.value;
        if (val?.product) {
          resolvedProducts.push(val.product);
        } else if (val?.status === 404 && apiCatalogLoaded) {
          notFoundIds.push(String(val.id).trim());
        }
      }

      if (resolvedProducts.length > 0) {
        setExtraProducts((prev) => {
          const next = [...prev];
          for (const prod of resolvedProducts) {
            const pId = getCanonicalProductId(prod);
            if (!pId) continue;
            const existingIdx = next.findIndex((item) => doesProductMatchId(item, pId));
            if (existingIdx > -1) {
              next[existingIdx] = prod;
            } else {
              next.push(prod);
            }
          }
          return next;
        });
      }

      if (notFoundIds.length > 0) {
        setWishlistIds((prev) =>
          prev.filter((id) => !notFoundIds.includes(String(id).trim()))
        );
      }
    });

    return () => {
      active = false;
    };
  }, [wishlistIds, isWishlistOpen, apiCatalogLoaded, findKnownProductById]);

  // Save cart to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('jea_cart_items', JSON.stringify(cartItems));
    } catch (err) {
      console.warn('Failed to persist cart:', err);
    }
  }, [cartItems]);

  // Save wishlist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('jea_wishlist_ids', JSON.stringify(wishlistIds));
    } catch (err) {
      console.warn('Failed to persist wishlist:', err);
    }
  }, [wishlistIds]);

  // Cart operations
  const cartCount = useMemo(() => {
    return cartItems.reduce((acc, item) => acc + (item.quantity || 1), 0);
  }, [cartItems]);

  const cartTotal = useMemo(() => {
    return cartItems.reduce((acc, item) => acc + (item.price || 0) * (item.quantity || 1), 0);
  }, [cartItems]);

  const handleAddToBag = (product, quantity = 1) => {
    const pId = product.id || `item-${Date.now()}`;
    const pName = product.name || product.title;
    const pSub = product.subCategory || product.subtitle || 'Haute Joaillerie';
    const pPrice = typeof product.price === 'number'
      ? product.price
      : product.priceNumber || 185000;
    const pImage = product.image;

    setCartItems((prev) => {
      const existingIdx = prev.findIndex((i) => i.id === pId);
      if (existingIdx > -1) {
        const next = [...prev];
        next[existingIdx] = {
          ...next[existingIdx],
          quantity: (next[existingIdx].quantity || 1) + quantity,
        };
        return next;
      } else {
        return [
          ...prev,
          {
            id: pId,
            name: pName,
            subCategory: pSub,
            price: pPrice,
            image: pImage,
            quantity: quantity,
          },
        ];
      }
    });

    setIsBagOpen(true);
  };

  const handleUpdateCartQty = (id, delta) => {
    setCartItems((prev) =>
      prev
        .map((item) => {
          if (item.id === id) {
            const nextQty = (item.quantity || 1) + delta;
            return nextQty > 0 ? { ...item, quantity: nextQty } : null;
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  const handleRemoveFromBag = (id) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  // Wishlist operations
  const handleToggleWishlist = (product) => {
    const canonicalId = getCanonicalProductId(product);
    if (!canonicalId) return;

    // Cache product immediately so newly added backend/category items appear in WishlistDrawer
    const normalized = normalizeProduct(product);
    if (normalized) {
      setExtraProducts((prev) => {
        const existingIdx = prev.findIndex((p) => doesProductMatchId(p, canonicalId));
        if (existingIdx > -1) {
          const next = [...prev];
          next[existingIdx] = normalized;
          return next;
        }
        return [...prev, normalized];
      });
    }

    const candidateIds = getProductIdCandidates(product);
    setWishlistIds((prev) => {
      const isAlreadySaved = prev.some((id) => candidateIds.includes(String(id).trim()));
      if (isAlreadySaved) {
        return prev.filter((id) => !candidateIds.includes(String(id).trim()));
      }
      return [...prev, canonicalId];
    });
  };

  const wishlistProducts = useMemo(() => {
    const seenCanonicalIds = new Set();
    return wishlistIds
      .map((id) => findKnownProductById(id))
      .filter((product) => {
        if (!product) return false;
        const canonicalId = getCanonicalProductId(product);
        if (!canonicalId || seenCanonicalIds.has(canonicalId)) return false;
        seenCanonicalIds.add(canonicalId);
        return true;
      });
  }, [wishlistIds, findKnownProductById]);

  // Product detail view handlers (with URL deep linking and browser back compatibility)
  const handleViewDetails = (product) => {
    setSelectedProduct(product);
    const detailId = getCanonicalProductId(product) || product.id;
    window.history.pushState(null, '', `#product-${detailId}`);
  };

  const handleCloseDetails = () => {
    setSelectedProduct(null);
    if (window.location.hash.toLowerCase().includes('product-')) {
      window.history.pushState(null, '', `#${currentRoute}`);
    }
  };

  // Search Results inside Header Overlay
  const liveSearchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    return PRODUCTS_DATA.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.subCategory.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    ).slice(0, 5);
  }, [searchQuery]);

  // Animation Refs
  const containerRef = useRef(null);
  const imageStageRef = useRef(null);
  const textColRef = useRef(null);

  // GSAP Initial Reveal Animation
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.from('.jea-header', {
        y: -30,
        opacity: 0,
        duration: 1.0,
      })
        .from('.jea-nav-link', {
          y: -12,
          opacity: 0,
          stagger: 0.07,
          duration: 0.65,
        }, '-=0.6');

      if (currentRoute === 'home') {
        tl.from(['.jea-eyebrow', '.jea-headline', '.jea-hero-description', '.jea-cta-group', '.jea-slider-indicator-box'], {
          y: 35,
          opacity: 0,
          stagger: 0.12,
          duration: 0.95,
        }, '-=0.45')
          .from('.jea-main-photo-card', {
            scale: 0.93,
            y: 35,
            opacity: 0,
            duration: 1.15,
            ease: 'power2.out',
          }, '-=0.85')
          .from('.jea-overlap-photo-card', {
            scale: 0.85,
            x: 25,
            y: 25,
            opacity: 0,
            duration: 1.0,
            ease: 'back.out(1.4)',
          }, '-=0.75')
          .from('.jea-floating-seal', {
            scale: 0.7,
            opacity: 0,
            duration: 0.7,
            ease: 'back.out(1.6)',
          }, '-=0.7')
          .from('.jea-trust-item', {
            y: 18,
            opacity: 0,
            stagger: 0.08,
            duration: 0.75,
          }, '-=0.4');
      }
    }, containerRef);

    return () => ctx.revert();
  }, [currentRoute]);

  // Animate Slide Change Transition
  const handleSlideChange = (newIndex) => {
    if (newIndex === currentSlide) return;

    gsap.to(['.jea-main-photo-card', '.jea-overlap-photo-card'], {
      opacity: 0.25,
      scale: 0.97,
      duration: 0.25,
      ease: 'power2.in',
      onComplete: () => {
        setCurrentSlide(newIndex);
        gsap.to(['.jea-main-photo-card', '.jea-overlap-photo-card'], {
          opacity: 1,
          scale: 1,
          duration: 0.45,
          ease: 'power2.out',
        });
      },
    });

    gsap.fromTo(
      '.jea-headline',
      { y: 15, opacity: 0.4 },
      { y: 0, opacity: 1, duration: 0.45, ease: 'power2.out' }
    );
  };

  const nextSlide = () => {
    const next = (currentSlide + 1) % CAMPAIGN_SLIDES.length;
    handleSlideChange(next);
  };

  const prevSlide = () => {
    const prev = (currentSlide - 1 + CAMPAIGN_SLIDES.length) % CAMPAIGN_SLIDES.length;
    handleSlideChange(prev);
  };

  const activeSlide = CAMPAIGN_SLIDES[currentSlide];

  if (currentRoute === 'admin') {
    return <AdminPortal onBackToStore={() => navigateTo('home')} />;
  }

  return (
    <div className="jea-page-wrapper">
      {/* Ambient background shimmer */}
      <div className="jea-ambient-glow" />

      {/* Main Centered White Container */}
      <main className="jea-main-container" ref={containerRef}>
        <div className="jea-inner-frame">

          {/* ================= HEADER ================= */}
          <header className="jea-header">
            {/* Left: Search Button */}
            <div className="jea-header-left">
              <button
                type="button"
                className="jea-search-btn"
                onClick={() => setIsSearchOpen(true)}
                aria-label="Open search"
                id="search-btn"
              >
                <IoSearchOutline className="jea-search-icon" />
                <span>Search</span>
              </button>
            </div>

            {/* Center: JEA Logo */}
            <a
              href="#home"
              className="jea-logo-container"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('home');
              }}
              aria-label="JEA Haute Joaillerie Home"
            >
              <span className="jea-brand-logo">JEA</span>
              <span className="jea-brand-subtitle">HAUTE JOAILLERIE</span>
            </a>

            {/* Right: Account, Wishlist, Shopping Bag & Mobile Menu Toggle */}
            <div className="jea-header-right">
              {/* Customer Account / Sign In Button */}
              <button
                type="button"
                className={`jea-bag-btn jea-account-btn ${customer ? 'is-authenticated' : ''}`}
                onClick={() => openAuthModal(customer ? 'profile' : 'login')}
                aria-label={customer ? 'View customer profile' : 'Customer sign in or register'}
                id="customer-account-btn"
                title={customer ? `Signed in as ${customer.name}` : 'Client Sign In / Register'}
              >
                <div className="jea-bag-icon-wrapper">
                  <FiUser className="jea-bag-icon" />
                  {customer && <span className="jea-account-active-dot" />}
                </div>
                <span>{customer ? customer.name.split(' ')[0] : 'Sign In'}</span>
              </button>

              {/* Wishlist Button */}
              <button
                type="button"
                className="jea-bag-btn"
                onClick={() => setIsWishlistOpen(true)}
                aria-label="View curated wishlist"
                id="wishlist-btn"
                title="Curated Wishlist"
              >
                <div className="jea-bag-icon-wrapper">
                  <FiHeart className="jea-bag-icon" />
                  {wishlistIds.length > 0 && (
                    <span className="jea-bag-count-badge">{wishlistIds.length}</span>
                  )}
                </div>
                <span>Wishlist ({wishlistIds.length})</span>
              </button>

              {/* Shopping Bag Button */}
              <button
                type="button"
                className="jea-bag-btn"
                onClick={() => setIsBagOpen(true)}
                aria-label="View shopping bag"
                id="bag-btn"
                title="Shopping Bag"
              >
                <div className="jea-bag-icon-wrapper">
                  <IoBagOutline className="jea-bag-icon" />
                  {cartCount > 0 && (
                    <span className="jea-bag-count-badge">{cartCount}</span>
                  )}
                </div>
                <span>Bag ({cartCount})</span>
              </button>

              <button
                type="button"
                className="jea-mobile-toggle"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label="Toggle navigation"
              >
                {mobileMenuOpen ? <IoCloseOutline /> : <IoMenuOutline />}
              </button>
            </div>
          </header>

          {/* ================= SEARCH OVERLAY ================= */}
          {isSearchOpen && (
            <div className="jea-search-overlay" role="dialog" aria-modal="true">
              <div className="jea-search-input-wrapper">
                <IoSearchOutline style={{ fontSize: '1.6rem', color: '#aa820a' }} />
                <input
                  type="text"
                  className="jea-search-input"
                  placeholder="Search diamond solitaires, bridal sets, Swiss timepieces..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  autoFocus
                />
                <button
                  type="button"
                  className="jea-search-close-btn"
                  onClick={() => setIsSearchOpen(false)}
                  aria-label="Close search"
                >
                  <IoCloseOutline />
                </button>
              </div>

              {/* Real-time Matching Products Dropdown */}
              {liveSearchResults.length > 0 && (
                <div className="jea-search-results-dropdown">
                  {liveSearchResults.map((item) => (
                    <div
                      key={item.id}
                      className="jea-search-result-item"
                      onClick={() => {
                        setIsSearchOpen(false);
                        handleViewDetails(item);
                      }}
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="jea-search-result-thumb"
                      />
                      <div className="jea-search-result-info">
                        <span className="jea-search-result-subcat">{item.subCategory}</span>
                        <div className="jea-search-result-title">{item.name}</div>
                        <div className="jea-search-result-price">{formatINR(item.price)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Trending Search Suggestions */}
              <div className="jea-search-tags">
                <span className="jea-tag-label">Explore Collections:</span>
                {SEARCH_SUGGESTIONS.map((sug, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className="jea-tag-btn"
                    onClick={() => {
                      setIsSearchOpen(false);
                      navigateTo(sug.targetRoute);
                    }}
                  >
                    {sug.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ================= NAVIGATION ================= */}
          <nav className="jea-navigation" aria-label="Main Navigation">
            <ul className="jea-nav-list">
              {NAVIGATION_ITEMS.map((item) => {
                let targetRoute = 'home';
                if (item === 'ABOUT US') targetRoute = 'about';
                else if (item === 'DIAMOND JEWELLERY') targetRoute = 'diamond-jewellery';
                else if (item === 'JEWELLERY') targetRoute = 'jewellery';
                else if (item === 'ENGAGEMENT & BRIDAL') targetRoute = 'engagement-bridal';
                else if (item === 'WATCHES') targetRoute = 'watches';

                return (
                  <li key={item}>
                    <a
                      href={`#${targetRoute}`}
                      className={`jea-nav-link ${activeNav === item ? 'active' : ''}`}
                      onClick={(e) => {
                        e.preventDefault();
                        navigateTo(targetRoute);
                      }}
                    >
                      {item}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Mobile Navigation Drawer */}
          <div className={`jea-mobile-menu ${mobileMenuOpen ? 'open' : ''}`}>
            {NAVIGATION_ITEMS.map((item) => {
              let targetRoute = 'home';
              if (item === 'ABOUT US') targetRoute = 'about';
              else if (item === 'DIAMOND JEWELLERY') targetRoute = 'diamond-jewellery';
              else if (item === 'JEWELLERY') targetRoute = 'jewellery';
              else if (item === 'ENGAGEMENT & BRIDAL') targetRoute = 'engagement-bridal';
              else if (item === 'WATCHES') targetRoute = 'watches';

              return (
                <a
                  key={item}
                  href={`#${targetRoute}`}
                  className={`jea-nav-link ${activeNav === item ? 'active' : ''}`}
                  onClick={(e) => {
                    e.preventDefault();
                    setMobileMenuOpen(false);
                    navigateTo(targetRoute);
                  }}
                >
                  {item}
                </a>
              );
            })}
            <button
              type="button"
              className="jea-nav-link jea-mobile-account-link"
              onClick={() => {
                setMobileMenuOpen(false);
                openAuthModal(customer ? 'profile' : 'login');
              }}
            >
              {customer ? `MY ACCOUNT (${customer.name.split(' ')[0]})` : 'SIGN IN / REGISTER'}
            </button>
          </div>

          {/* ================= ROUTED VIEW CONTENT ================= */}
          {currentRoute === 'home' && (
            <>
              {/* ================= HERO SECTION ================= */}
              <section className="jea-hero-section">
                <div className="row align-items-center g-4 g-lg-5">

                  {/* Left Hero Column */}
                  <div className="col-12 col-lg-6 jea-hero-left" ref={textColRef}>
                    <div className="jea-eyebrow">
                      <span className="jea-eyebrow-sparkle">✦</span>
                      <span>THE ART OF FINE JEWELLERY</span>
                    </div>

                    <h1 className="jea-headline">
                      <span className="jea-headline-light">{activeSlide.headlineLead}</span>
                      <span className="jea-headline-italic">{activeSlide.headlineAccent}</span>
                    </h1>

                    <p className="jea-hero-description">
                      {activeSlide.description}
                    </p>

                    <div className="jea-cta-group">
                      <button
                        type="button"
                        className="jea-btn-primary"
                        onClick={() => navigateTo('engagement-bridal')}
                        id="discover-btn"
                      >
                        <span>DISCOVER THE COLLECTION</span>
                        <BsArrowRight className="btn-icon" />
                      </button>

                      <button
                        type="button"
                        className="jea-btn-secondary"
                        onClick={() => {
                          setIsLiked(!isLiked);
                          setIsConsultationOpen(true);
                        }}
                      >
                        <FiHeart style={{ color: isLiked ? '#e11d48' : 'currentColor', fill: isLiked ? '#e11d48' : 'none' }} />
                        <span>PRIVATE VIEWING</span>
                      </button>
                    </div>

                    {/* Slider Indicator & Controls */}
                    <div className="jea-slider-indicator-box">
                      <div className="jea-slide-counter">
                        <span>0{currentSlide + 1}</span>
                        <span className="jea-slide-total">/ 0{CAMPAIGN_SLIDES.length}</span>
                      </div>

                      <div className="jea-progress-track">
                        <div
                          className="jea-progress-fill"
                          style={{
                            width: `${((currentSlide + 1) / CAMPAIGN_SLIDES.length) * 100}%`,
                          }}
                        />
                      </div>

                      <div className="jea-slider-arrows">
                        <button
                          type="button"
                          className="jea-arrow-btn"
                          onClick={prevSlide}
                          aria-label="Previous slide"
                          id="prev-slide-btn"
                        >
                          <BsChevronLeft />
                        </button>
                        <button
                          type="button"
                          className="jea-arrow-btn"
                          onClick={nextSlide}
                          aria-label="Next slide"
                          id="next-slide-btn"
                        >
                          <BsChevronRight />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Right Hero Column: Dual Overlapping Photographs */}
                  <div className="col-12 col-lg-6 jea-hero-right" ref={imageStageRef}>
                    <div className="jea-image-stage">

                      {/* Floating Luxury Seal */}
                      <div className="jea-floating-seal">
                        <span className="jea-seal-dot" />
                        <span>{activeSlide.sealText}</span>
                      </div>

                      {/* 1. Large Luxury Campaign Photograph */}
                      <div className="jea-main-photo-card">
                        <img
                          src={activeSlide.mainImage}
                          alt={activeSlide.mainCaptionTitle}
                          className="jea-main-img"
                          loading="eager"
                          onError={(e) => {
                            e.currentTarget.src = 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1200&q=85';
                          }}
                        />
                        <div className="jea-main-img-overlay">
                          <span className="jea-main-caption-tag">{activeSlide.mainCaptionTag}</span>
                          <h2 className="jea-main-caption-title">{activeSlide.mainCaptionTitle}</h2>
                          <span className="jea-main-caption-spec">{activeSlide.mainCaptionSpec}</span>
                        </div>
                      </div>

                      {/* 2. Smaller Overlapping Jewellery Photograph */}
                      <div className="jea-overlap-photo-card">
                        <div className="jea-overlap-img-inner">
                          <img
                            src={activeSlide.overlapImage}
                            alt={activeSlide.overlapTitle}
                            className="jea-overlap-img"
                            loading="eager"
                            onError={(e) => {
                              e.currentTarget.src = 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=85';
                            }}
                          />
                        </div>
                        <div className="jea-overlap-caption-box">
                          <div className="jea-overlap-subtitle">{activeSlide.overlapSubtitle}</div>
                          <div className="jea-overlap-title">{activeSlide.overlapTitle}</div>
                          <div className="d-flex justify-content-between align-items-center mt-1">
                            <span className="jea-overlap-price">{activeSlide.overlapPrice}</span>
                            <button
                              type="button"
                              className="btn btn-sm btn-link p-0 text-dark"
                              style={{ fontSize: '0.7rem', textDecoration: 'none' }}
                              onClick={() => {
                                handleAddToBag({
                                  id: `hero-${activeSlide.id}`,
                                  title: activeSlide.overlapTitle,
                                  subtitle: activeSlide.overlapSubtitle,
                                  priceNumber: activeSlide.priceNumber,
                                  image: activeSlide.overlapImage,
                                });
                              }}
                              aria-label={`Add ${activeSlide.overlapTitle} to bag`}
                            >
                              <FiArrowUpRight style={{ color: '#9f1239', fontSize: '1rem' }} />
                            </button>
                          </div>
                        </div>
                      </div>

                    </div>
                  </div>

                </div>
              </section>

              {/* ================= FEATURED COLLECTIONS SECTION ================= */}
              <FeaturedCollections
                onBookConsultation={() => setIsConsultationOpen(true)}
                onSelectCollection={() => {
                  navigateTo('diamond-jewellery');
                }}
              />

              {/* ================= ABOUT SECTION ================= */}
              <AboutSection onDiscoverStory={() => navigateTo('about')} />

              {/* ================= 1. WHY CHOOSE US ================= */}
              <WhyChooseUs
                onExploreCreations={() => navigateTo('diamond-jewellery')}
                onConsultConcierge={() => setIsConsultationOpen(true)}
              />

              {/* ================= 2. BESTSELLERS ================= */}
              <Bestsellers
                wishlistIds={wishlistIds}
                onToggleWishlist={handleToggleWishlist}
                onAddToBag={handleAddToBag}
                onViewDetails={handleViewDetails}
                onExploreAll={() => navigateTo('diamond-jewellery')}
              />

              {/* ================= 3. NEW ARRIVALS ================= */}
              <NewArrivals
                wishlistIds={wishlistIds}
                onToggleWishlist={handleToggleWishlist}
                onAddToBag={handleAddToBag}
                onViewDetails={handleViewDetails}
                onExploreNew={() => navigateTo('engagement-bridal')}
              />

              {/* ================= 4. OUR CRAFTSMANSHIP ================= */}
              <OurCraftsmanship
                onBookConsultation={() => setIsConsultationOpen(true)}
              />

              {/* ================= 5. CUSTOMER REVIEWS ================= */}
              <CustomerReviews />

              {/* ================= 6. JEWELLERY CARE GUIDE ================= */}
              <JewelleryCareGuide
                onBookCleaning={() => setIsConsultationOpen(true)}
              />

              {/* ================= 7. FAQ ================= */}
              <FAQSection
                onContactConcierge={() => {
                  const el = document.getElementById('contact-us');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
              />

              {/* ================= 8. VIRTUAL CONSULTATION ================= */}
              <VirtualConsultation />

              {/* ================= 9. CONTACT US ================= */}
              <ContactUs />

              {/* ================= 10. NEWSLETTER ================= */}
              <NewsletterSection />
            </>
          )}

          {currentRoute === 'about' && (
            <AboutPage
              onBack={() => navigateTo('home')}
              onBookConsultation={() => setIsConsultationOpen(true)}
              onExploreCollections={() => navigateTo('engagement-bridal')}
            />
          )}

          {currentRoute === 'engagement-bridal' && (
            <CategoryPage
              key="engagement-bridal"
              categoryConfig={CATEGORY_CONFIGS['engagement-bridal']}
              products={getProductsByCategory('engagement-bridal')}
              wishlistIds={wishlistIds}
              onToggleWishlist={handleToggleWishlist}
              onAddToBag={handleAddToBag}
              onViewDetails={handleViewDetails}
              onBookConsultation={() => setIsConsultationOpen(true)}
              onBackToHome={() => navigateTo('home')}
            />
          )}

          {currentRoute === 'watches' && (
            <CategoryPage
              key="watches"
              categoryConfig={CATEGORY_CONFIGS['watches']}
              products={getProductsByCategory('watches')}
              wishlistIds={wishlistIds}
              onToggleWishlist={handleToggleWishlist}
              onAddToBag={handleAddToBag}
              onViewDetails={handleViewDetails}
              onBookConsultation={() => setIsConsultationOpen(true)}
              onBackToHome={() => navigateTo('home')}
            />
          )}

          {currentRoute === 'jewellery' && (
            <CategoryPage
              key="jewellery"
              categoryConfig={CATEGORY_CONFIGS['jewellery']}
              products={getProductsByCategory('jewellery')}
              wishlistIds={wishlistIds}
              onToggleWishlist={handleToggleWishlist}
              onAddToBag={handleAddToBag}
              onViewDetails={handleViewDetails}
              onBookConsultation={() => setIsConsultationOpen(true)}
              onBackToHome={() => navigateTo('home')}
            />
          )}

          {currentRoute === 'diamond-jewellery' && (
            <>
              <CategoryPage
                key="diamond-jewellery"
                categoryConfig={CATEGORY_CONFIGS['diamond-jewellery']}
                products={getProductsByCategory('diamond-jewellery')}
                wishlistIds={wishlistIds}
                onToggleWishlist={handleToggleWishlist}
                onAddToBag={handleAddToBag}
                onViewDetails={handleViewDetails}
                onBookConsultation={() => setIsConsultationOpen(true)}
                onBackToHome={() => navigateTo('home')}
              />
              <FeaturedCollections
                onBookConsultation={() => setIsConsultationOpen(true)}
                onSelectCollection={() => {
                  window.scrollTo({ top: 350, behavior: 'smooth' });
                }}
              />
            </>
          )}

          {/* ================= 11. FOOTER ================= */}
          <Footer onNavigate={navigateTo} />

        </div>
      </main>

      {/* ================= SHOPPING BAG DRAWER ================= */}
      {isBagOpen && (
        <div className="jea-bag-backdrop" onClick={() => setIsBagOpen(false)}>
          <aside
            className="jea-bag-drawer"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="Shopping Bag"
          >
            <div className="jea-bag-header">
              <h3 className="jea-bag-title">Your Shopping Bag ({cartCount})</h3>
              <button
                type="button"
                className="jea-search-close-btn"
                onClick={() => setIsBagOpen(false)}
                aria-label="Close bag drawer"
              >
                <IoCloseOutline />
              </button>
            </div>

            <div className="jea-bag-body">
              {cartItems.length === 0 ? (
                <div className="jea-bag-empty">
                  <IoBagOutline className="jea-bag-empty-icon" />
                  <p style={{ fontWeight: 600, color: '#1a1a1c', fontSize: '1.05rem' }}>Your bag is currently empty</p>
                  <p style={{ fontSize: '0.84rem', color: '#7b7886', lineHeight: 1.5 }}>
                    Explore our High Jewellery creations and add your chosen heirloom.
                  </p>
                  <button
                    type="button"
                    className="jea-btn-primary mt-3"
                    onClick={() => {
                      setIsBagOpen(false);
                      navigateTo('engagement-bridal');
                    }}
                  >
                    <span>EXPLORE BRIDAL & HIGH JEWELLERY</span>
                  </button>
                </div>
              ) : (
                <div className="jea-cart-items-list">
                  {cartItems.map((item) => (
                    <div key={item.id} className="jea-cart-item-card">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="jea-cart-item-img"
                        onError={(e) => {
                          e.currentTarget.src = 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=85';
                        }}
                      />
                      <div className="jea-cart-item-details">
                        <span className="jea-cart-item-subcat">{item.subCategory}</span>
                        <div className="jea-cart-item-name">{item.name}</div>
                        <div className="jea-cart-item-price">{formatINR(item.price)}</div>

                        <div className="jea-cart-item-controls">
                          <div className="jea-cart-qty-ctrl">
                            <button
                              type="button"
                              className="jea-cart-qty-btn"
                              onClick={() => handleUpdateCartQty(item.id, -1)}
                              aria-label="Decrease quantity"
                            >
                              -
                            </button>
                            <span className="jea-cart-qty-count">{item.quantity}</span>
                            <button
                              type="button"
                              className="jea-cart-qty-btn"
                              onClick={() => handleUpdateCartQty(item.id, 1)}
                              aria-label="Increase quantity"
                            >
                              +
                            </button>
                          </div>

                          <button
                            type="button"
                            className="jea-cart-remove-btn"
                            onClick={() => handleRemoveFromBag(item.id)}
                            aria-label={`Remove ${item.name} from bag`}
                            title="Remove"
                          >
                            <FiTrash2 />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Curated Preview Card in Bag */}
              <div className="jea-bag-featured-preview">
                <span style={{ fontSize: '0.65rem', letterSpacing: '0.18em', color: '#aa820a', fontWeight: 700 }}>
                  COMPLIMENTARY CONCIERGE & INSURED DELIVERY
                </span>
                <p style={{ fontSize: '0.78rem', color: '#555', margin: '4px 0 0 0', lineHeight: 1.45 }}>
                  Each creation arrives in a signature velvet box with an embossed GIA certificate of authenticity and complimentary lifetime maintenance.
                </p>
              </div>
            </div>

            {cartItems.length > 0 && (
              <div className="jea-bag-footer">
                <div className="jea-cart-summary">
                  <span className="jea-cart-subtotal-label">Subtotal ({cartCount} pieces):</span>
                  <span className="jea-cart-subtotal-val">{formatINR(cartTotal)}</span>
                </div>
                <button
                  type="button"
                  className="jea-btn-primary w-100 justify-content-center"
                  onClick={() => {
                    setIsBagOpen(false);
                    setIsCheckoutOpen(true);
                  }}
                >
                  <span>PROCEED TO SECURE CHECKOUT</span>
                  <BsArrowRight />
                </button>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* ================= WISHLIST DRAWER ================= */}
      <WishlistDrawer
        isOpen={isWishlistOpen}
        onClose={() => setIsWishlistOpen(false)}
        wishlistProducts={wishlistProducts}
        onRemoveFromWishlist={(id) => {
          const matchedProduct = findKnownProductById(id);
          const idsToRemove = matchedProduct
            ? getProductIdCandidates(matchedProduct)
            : [String(id ?? '').trim()].filter(Boolean);
          setWishlistIds((prev) =>
            prev.filter((itemId) => !idsToRemove.includes(String(itemId).trim()))
          );
        }}
        onMoveToBag={(item) => {
          handleAddToBag(item);
        }}
        onViewProduct={(item) => {
          handleViewDetails(item);
        }}
      />

      {/* ================= PRODUCT DETAIL MODAL ================= */}
      <ProductDetailModal
        product={selectedProduct}
        isOpen={Boolean(selectedProduct)}
        onClose={handleCloseDetails}
        isWishlisted={selectedProduct ? isProductInWishlist(wishlistIds, selectedProduct) : false}
        onToggleWishlist={handleToggleWishlist}
        onAddToBag={handleAddToBag}
        onBookConsultation={() => {
          setIsConsultationOpen(true);
        }}
      />

      {/* ================= ATELIER CONSULTATION MODAL ================= */}
      <ConsultationModal
        isOpen={isConsultationOpen}
        onClose={() => {
          setIsConsultationOpen(false);
          if (window.location.hash.toLowerCase().includes('consultation')) {
            window.location.hash = currentRoute === 'home' ? '#home' : `#${currentRoute}`;
          }
        }}
      />

      {/* ================= CUSTOMER AUTHENTICATION & PROFILE MODAL ================= */}
      {isAuthModalOpen && (
        <CustomerAuthModal
          isOpen={isAuthModalOpen}
          initialMode={authModalMode}
          initialProfileTab={authProfileTab}
          customer={customer}
          wishlistCount={wishlistIds.length}
          bagCount={cartCount}
          onAuthSuccess={(authenticatedCustomer) => setCustomer(authenticatedCustomer)}
          onLogoutSuccess={() => setCustomer(null)}
          onClose={() => setIsAuthModalOpen(false)}
        />
      )}

      {/* ================= DEMO CHECKOUT & ORDER CONFIRMATION MODAL ================= */}
      {isCheckoutOpen && (
        <CheckoutModal
          key={customer?.id || customer?._id || 'guest'}
          isOpen={isCheckoutOpen}
          cartItems={cartItems}
          cartTotal={cartTotal}
          customer={customer}
          onClose={() => setIsCheckoutOpen(false)}
          onOrderSuccess={() => setCartItems([])}
          onOpenSignIn={() => openAuthModal('login')}
          onViewOrderHistory={() => openAuthModal('profile', 'orders')}
        />
      )}

    </div>
  );
}
