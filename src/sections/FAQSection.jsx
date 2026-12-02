import { useState, useMemo, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BsPlus, BsDash, BsQuestionCircle, BsArrowRight } from 'react-icons/bs';
import './FAQSection.css';

gsap.registerPlugin(ScrollTrigger);

const FAQ_DATA = [
  {
    id: 'faq-1',
    category: 'orders',
    question: 'How do I commission a bespoke engagement ring or high-jewellery parure?',
    answer:
      'Our bespoke journey begins with an atelier consultation (in person or via private video). You will collaborate directly with our gemologists to hand-select your certified diamond, review 3D photorealistic CAD renders, and inspect hand-carved wax prototypes before our master bench jewelers cast and set the final piece in 18K gold or 950 platinum. Bespoke creations typically take 2 to 3 weeks.',
  },
  {
    id: 'faq-2',
    category: 'orders',
    question: 'Can you accommodate custom ring sizes and complimentary laser engraving?',
    answer:
      'Yes, absolutely. We provide complimentary custom ring sizing across all international scales (US, UK, European). We also offer complimentary inside-shank laser engraving—such as wedding vows, initials, or latitude coordinates. If you are unsure of size, our concierge will dispatch a complimentary luxury ring sizer kit to your address with next-day express delivery.',
  },
  {
    id: 'faq-3',
    category: 'delivery',
    question: 'How is high jewellery transported, and is the shipment fully insured?',
    answer:
      'Every JEA acquisition is transported via specialized armored white-glove couriers (such as Malca-Amit or Brink&apos;s) and is 100% insured for full retail valuation from our atelier door until physical handover and required adult signature. For discretion and security, exterior packaging is completely unbranded.',
  },
  {
    id: 'faq-4',
    category: 'delivery',
    question: 'What are the international delivery timelines and customs duties?',
    answer:
      'We offer complimentary worldwide insured express delivery. In-stock creations ship within 24 hours and arrive in 2 to 4 business days across Europe, North America, the Middle East, and Asia. All applicable duties, taxes, and import clearances are handled seamlessly by our logistics concierge without surprise customs fees upon arrival.',
  },
  {
    id: 'faq-5',
    category: 'returns',
    question: 'What is the Maison&apos;s return and exchange policy?',
    answer:
      'We provide a complimentary 30-day return or exchange period for unworn creations in their original condition with unbroken security seals, accompanied by our signature velvet coffret and GIA dossier. Our concierge will coordinate insured courier pickup directly from your residence. (Bespoke commissions and personalized engraved pieces are final sale).',
  },
  {
    id: 'faq-6',
    category: 'payments',
    question: 'Which payment methods, currencies, and split options do you accept?',
    answer:
      'We accept all major international credit cards (Visa, Mastercard, American Express), encrypted direct bank wire transfers, and luxury escrow gateways. For high-jewellery and bespoke commissions exceeding ₹5,00,000, we offer milestone split payments (50% deposit upon design approval, 50% upon final master completion before dispatch).',
  },
  {
    id: 'faq-7',
    category: 'care',
    question: 'Are all diamonds certified by GIA with laser inscriptions?',
    answer:
      'Yes. Every center diamond of 0.50 carats or greater includes an original Gemological Institute of America (GIA) grading dossier detailing cut, color, clarity, and carat weight. Furthermore, each diamond has its unique GIA certificate serial microscopically laser-inscribed directly onto its girdle for irrevocable lifetime provenance.',
  },
  {
    id: 'faq-8',
    category: 'care',
    question: 'What complimentary lifetime maintenance does JEA provide?',
    answer:
      'Every JEA piece comes with our Lifetime Atelier Warranty. This includes complimentary annual ultrasonic sonic-bath cleaning, claw and prong tension verification, white gold rhodium re-plating, and minor surface re-polishing at any of our salons or through our insured mail-in concierge.',
  },
];

const FAQ_CATEGORIES = [
  { id: 'all', label: 'All Questions' },
  { id: 'orders', label: 'Orders & Bespoke' },
  { id: 'delivery', label: 'Delivery & Shipping' },
  { id: 'returns', label: 'Returns & Exchanges' },
  { id: 'payments', label: 'Payments & Financing' },
  { id: 'care', label: 'Care & GIA Certification' },
];

export default function FAQSection({ onContactConcierge }) {
  const [activeCategory, setActiveCategory] = useState('all');
  const [openIds, setOpenIds] = useState(['faq-1', 'faq-3']);
  const sectionRef = useRef(null);
  const headerRef = useRef(null);
  const accordionRef = useRef(null);

  const filteredFaqs = useMemo(() => {
    if (activeCategory === 'all') return FAQ_DATA;
    return FAQ_DATA.filter((f) => f.category === activeCategory);
  }, [activeCategory]);

  const toggleAccordion = (id) => {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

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
        accordionRef.current,
        { y: 35, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: accordionRef.current,
            start: 'top 88%',
            toggleActions: 'play none none none',
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [activeCategory]);

  return (
    <section className="jea-faq-section" id="faq" ref={sectionRef}>
      <div className="jea-faq-container">
        
        {/* Section Header */}
        <div className="jea-faq-header" ref={headerRef}>
          <div className="jea-faq-eyebrow">
            <span className="jea-faq-eyebrow-line" />
            <BsQuestionCircle className="jea-faq-eyebrow-sparkle" />
            <span>CLARITY & CONCIERGE GUIDANCE</span>
            <BsQuestionCircle className="jea-faq-eyebrow-sparkle" />
            <span className="jea-faq-eyebrow-line" />
          </div>

          <h2 className="jea-faq-heading">
            Frequently Asked <span className="jea-faq-heading-italic">Questions</span>
          </h2>

          <p className="jea-faq-subtitle">
            Everything you need to know about acquiring, delivering, returning, and caring for JEA Haute Joaillerie creations.
          </p>

          {/* Filter Tabs */}
          <div className="jea-faq-tabs">
            {FAQ_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`jea-faq-tab ${activeCategory === cat.id ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat.id)}
              >
                <span>{cat.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Accordion */}
        <div className="jea-faq-accordion" ref={accordionRef}>
          {filteredFaqs.map((faq) => {
            const isOpen = openIds.includes(faq.id);
            return (
              <div
                key={faq.id}
                className={`jea-faq-item ${isOpen ? 'is-open' : ''}`}
              >
                <button
                  type="button"
                  className="jea-faq-trigger"
                  onClick={() => toggleAccordion(faq.id)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-body-${faq.id}`}
                >
                  <span className="jea-faq-q">{faq.question}</span>
                  <div className="jea-faq-icon-wrap">
                    {isOpen ? <BsDash className="toggle-icon" /> : <BsPlus className="toggle-icon" />}
                  </div>
                </button>

                <div
                  id={`faq-body-${faq.id}`}
                  className="jea-faq-body"
                  style={{ maxHeight: isOpen ? '400px' : '0' }}
                >
                  <div className="jea-faq-content">
                    <p>{faq.answer}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Need More Assistance Banner */}
        <div className="jea-faq-bottom-card">
          <div className="jea-faq-card-content">
            <h4>Have a unique acquisition question?</h4>
            <p>Our Place Vendôme private client advisors are available 24/7 to assist via secure live chat, phone, or email.</p>
          </div>
          {onContactConcierge && (
            <button
              type="button"
              className="jea-faq-contact-btn"
              onClick={onContactConcierge}
            >
              <span>SPEAK WITH CONCIERGE</span>
              <BsArrowRight />
            </button>
          )}
        </div>

      </div>
    </section>
  );
}

