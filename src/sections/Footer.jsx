import { BsArrowUp, BsGem, BsShieldCheck } from 'react-icons/bs';
import { 
  FaInstagram, 
  FaPinterestP, 
  FaFacebookF, 
  FaYoutube, 
  FaLinkedinIn 
} from 'react-icons/fa';
import { FiMail, FiPhone, FiMapPin, FiClock } from 'react-icons/fi';
import './Footer.css';

export default function Footer({ onNavigate }) {
  const scrollToTop = (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavClick = (e, route, sectionId) => {
    e.preventDefault();
    if (onNavigate) {
      onNavigate(route, sectionId);
    } else if (sectionId) {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="jea-site-footer" id="main-footer">
      <div className="jea-footer-container">
        
        {/* Top Trust & Heritage Bar */}
        <div className="jea-footer-trust-strip">
          <div className="trust-strip-item">
            <BsGem className="strip-icon" />
            <div>
              <span className="strip-title">100% Conflict-Free</span>
              <span className="strip-sub">Kimberley Process Compliant</span>
            </div>
          </div>

          <div className="trust-strip-sep" />

          <div className="trust-strip-item">
            <BsShieldCheck className="strip-icon" />
            <div>
              <span className="strip-title">GIA Certified Provenance</span>
              <span className="strip-sub">Laser-Inscribed Serial Dossiers</span>
            </div>
          </div>

          <div className="trust-strip-sep" />

          <div className="trust-strip-item">
            <BsGem className="strip-icon" />
            <div>
              <span className="strip-title">White-Glove Transport</span>
              <span className="strip-sub">Complimentary Worldwide Insured</span>
            </div>
          </div>

          <div className="trust-strip-sep" />

          <div className="trust-strip-item">
            <BsShieldCheck className="strip-icon" />
            <div>
              <span className="strip-title">Lifetime Atelier Care</span>
              <span className="strip-sub">Complimentary Sonic-Bath Refresh</span>
            </div>
          </div>
        </div>

        {/* 4 Main Columns Grid */}
        <div className="row g-4 g-lg-5 jea-footer-main-grid">
          
          {/* Column 1: Brand & Maison Description */}
          <div className="col-12 col-md-6 col-lg-4">
            <div className="jea-footer-brand-col">
              <a
                href="#home"
                className="jea-footer-logo-wrap"
                onClick={(e) => handleNavClick(e, 'home')}
              >
                <span className="footer-logo-title">JEA</span>
                <span className="footer-logo-sub">HAUTE JOAILLERIE</span>
              </a>

              <p className="footer-brand-desc">
                Maison de Haute Joaillerie fondée à Place Vendôme. Sculpting certified conflict-free diamonds and noble precious metals into timeless heirlooms of grace, passion, and eternal distinction.
              </p>

              <div className="footer-place-tag">
                <span className="tag-sparkle">✦</span>
                <span>12 PLACE VENDÔME • 75001 PARIS</span>
              </div>

              {/* Social Media Links */}
              <div className="footer-socials">
                <span className="socials-label">Follow the Maison:</span>
                <div className="social-icons-row">
                  <a
                    href="https://instagram.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="social-btn"
                    aria-label="JEA on Instagram"
                  >
                    <FaInstagram />
                  </a>
                  <a
                    href="https://pinterest.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="social-btn"
                    aria-label="JEA on Pinterest"
                  >
                    <FaPinterestP />
                  </a>
                  <a
                    href="https://facebook.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="social-btn"
                    aria-label="JEA on Facebook"
                  >
                    <FaFacebookF />
                  </a>
                  <a
                    href="https://youtube.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="social-btn"
                    aria-label="JEA on YouTube"
                  >
                    <FaYoutube />
                  </a>
                  <a
                    href="https://linkedin.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="social-btn"
                    aria-label="JEA on LinkedIn"
                  >
                    <FaLinkedinIn />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Column 2: Quick Navigation Links */}
          <div className="col-6 col-md-6 col-lg-2">
            <div className="jea-footer-col">
              <h4 className="footer-col-title">The Maison</h4>
              <ul className="footer-links-list">
                <li>
                  <a href="#home" onClick={(e) => handleNavClick(e, 'home')}>
                    Home
                  </a>
                </li>
                <li>
                  <a href="#about" onClick={(e) => handleNavClick(e, 'about')}>
                    About the Maison
                  </a>
                </li>
                <li>
                  <a href="#why-choose-us" onClick={(e) => handleNavClick(e, 'home', 'why-choose-us')}>
                    Why Choose JEA
                  </a>
                </li>
                <li>
                  <a href="#bestsellers" onClick={(e) => handleNavClick(e, 'home', 'bestsellers')}>
                    Bestseller Pieces
                  </a>
                </li>
                <li>
                  <a href="#new-arrivals" onClick={(e) => handleNavClick(e, 'home', 'new-arrivals')}>
                    New Arrivals 2026
                  </a>
                </li>
                <li>
                  <a href="#craftsmanship" onClick={(e) => handleNavClick(e, 'home', 'craftsmanship')}>
                    Our Craftsmanship
                  </a>
                </li>
                <li>
                  <a href="#customer-reviews" onClick={(e) => handleNavClick(e, 'home', 'customer-reviews')}>
                    Patron Reviews (Demo)
                  </a>
                </li>
                <li>
                  <a href="#care-guide" onClick={(e) => handleNavClick(e, 'home', 'care-guide')}>
                    Jewellery Care Guide
                  </a>
                </li>
                <li>
                  <a href="#faq" onClick={(e) => handleNavClick(e, 'home', 'faq')}>
                    Frequently Asked Questions
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Column 3: Jewellery Categories */}
          <div className="col-6 col-md-6 col-lg-3">
            <div className="jea-footer-col">
              <h4 className="footer-col-title">Collections</h4>
              <ul className="footer-links-list">
                <li>
                  <a href="#engagement-bridal" onClick={(e) => handleNavClick(e, 'engagement-bridal')}>
                    Engagement & Bridal
                  </a>
                </li>
                <li>
                  <a href="#diamond-jewellery" onClick={(e) => handleNavClick(e, 'diamond-jewellery')}>
                    Diamond Jewellery
                  </a>
                </li>
                <li>
                  <a href="#jewellery" onClick={(e) => handleNavClick(e, 'jewellery')}>
                    Precious 18K & Platinum
                  </a>
                </li>
                <li>
                  <a href="#watches" onClick={(e) => handleNavClick(e, 'watches')}>
                    Haute Horlogerie Timepieces
                  </a>
                </li>
                <li>
                  <a href="#engagement-bridal" onClick={(e) => handleNavClick(e, 'engagement-bridal')}>
                    Solitaire Diamond Rings
                  </a>
                </li>
                <li>
                  <a href="#diamond-jewellery" onClick={(e) => handleNavClick(e, 'diamond-jewellery')}>
                    Haute Colliers & Festoons
                  </a>
                </li>
                <li>
                  <a href="#diamond-jewellery" onClick={(e) => handleNavClick(e, 'diamond-jewellery')}>
                    Eternity Tennis Bracelets
                  </a>
                </li>
              </ul>

              {/* Newsletter Quick Link */}
              <div className="footer-gazette-callout">
                <span className="gazette-tag">JEA GAZETTE</span>
                <p>Join our private circle for salon exhibitions.</p>
                <a
                  href="#newsletter"
                  className="gazette-link"
                  onClick={(e) => handleNavClick(e, 'home', 'newsletter')}
                >
                  Subscribe to Newsletter &rarr;
                </a>
              </div>
            </div>
          </div>

          {/* Column 4: Client Care & Contact Info */}
          <div className="col-12 col-md-6 col-lg-3">
            <div className="jea-footer-col">
              <h4 className="footer-col-title">Private Concierge</h4>
              
              <div className="footer-contact-block">
                <div className="contact-line">
                  <FiMapPin className="contact-icon" />
                  <span>12 Place Vendôme, 75001 Paris, France</span>
                </div>

                <div className="contact-line">
                  <FiPhone className="contact-icon" />
                  <a href="tel:+33142680000">+33 1 42 68 00 00 (Paris)</a>
                </div>

                <div className="contact-line">
                  <FiPhone className="contact-icon" />
                  <a href="tel:+912269008888">+91 22 6900 8888 (Mumbai)</a>
                </div>

                <div className="contact-line">
                  <FiMail className="contact-icon" />
                  <a href="mailto:concierge@jea-hautejoaillerie.com">concierge@jea-hautejoaillerie.com</a>
                </div>

                <div className="contact-line">
                  <FiClock className="contact-icon" />
                  <span>Mon – Sat, 10:00 AM – 7:30 PM CET</span>
                </div>
              </div>

              <div className="footer-cta-box">
                <a
                  href="#virtual-consultation"
                  className="footer-consult-btn"
                  onClick={(e) => handleNavClick(e, 'home', 'virtual-consultation')}
                >
                  <span>BOOK VIRTUAL SALON</span>
                </a>
                <a
                  href="#contact-us"
                  className="footer-contact-btn"
                  onClick={(e) => handleNavClick(e, 'home', 'contact-us')}
                >
                  <span>WRITE TO CONCIERGE</span>
                </a>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Legal & Copyright Bar */}
        <div className="jea-footer-bottom">
          <div className="footer-copy-text">
            &copy; 2026 JEA Haute Joaillerie. All rights reserved. Registered Maison Place Vendôme.
          </div>

          <div className="footer-legal-links">
            <a href="#privacy" onClick={(e) => e.preventDefault()}>Privacy Discretion</a>
            <span className="dot">•</span>
            <a href="#terms" onClick={(e) => e.preventDefault()}>Terms of Sale</a>
            <span className="dot">•</span>
            <a href="#kimberley" onClick={(e) => e.preventDefault()}>Kimberley Protocol</a>
            <span className="dot">•</span>
            <a href="#cookies" onClick={(e) => e.preventDefault()}>Cookie Preferences</a>
            <span className="dot">•</span>
            <a
              href="#admin"
              className="admin-portal-link"
              onClick={(e) => {
                e.preventDefault();
                if (onNavigate) onNavigate('admin');
                else window.location.hash = '#admin';
              }}
              title="Restricted Atelier Administrator Portal"
            >
              Maison Atelier Admin
            </a>
          </div>

          <button
            type="button"
            className="footer-back-to-top"
            onClick={scrollToTop}
            aria-label="Back to top of page"
            title="Return to top"
          >
            <span>Back to top</span>
            <BsArrowUp />
          </button>
        </div>

      </div>
    </footer>
  );
}

