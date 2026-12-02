import { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BsGem, BsArrowRight } from 'react-icons/bs';
import { FiCheckCircle } from 'react-icons/fi';
import './OurCraftsmanship.css';

gsap.registerPlugin(ScrollTrigger);

const CRAFTSMANSHIP_STEPS = [
  {
    id: 'sketch',
    number: '01',
    title: 'Gouache Painting & Architectural Vision',
    subtitle: 'From Paper to Precious Metal',
    description:
      'Every JEA masterpiece begins at our Place Vendôme design studio with life-sized gouache watercolors painted on velvety dark paper. Master designers calculate stone weights, light reflection angles, and articulation drape so the jewel breathes and moves organically with the body.',
    details: [
      'Hand-rendered 1:1 scale gouache watercolors',
      'Precise mathematical calculations of gemstone facet reflections',
      'Ergonomic articulation testing for supreme wearability',
    ],
    image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1000&q=85',
    caption: 'Hand-painted gouache blueprint calibrating diamond pavé angles',
  },
  {
    id: 'selection',
    number: '02',
    title: 'The 0.1% Rare Gemstone Selection',
    subtitle: 'Triple Excellent & Conflict-Free',
    description:
      'Our certified gemologists inspect tens of thousands of ethically mined rough diamonds, rejecting 99.9% to isolate stones possessing pure crystalline transparency, zero visual fluorescence, and mathematical symmetry that maximizes white light dispersion (fire) and colored scintillation.',
    details: [
      'GIA certified D-F colorless, IF-VVS clarity stones only',
      'Laser-inscribed serial identification matching GIA dossiers',
      '100% Kimberley Process ethical provenance guarantee',
    ],
    image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1000&q=85',
    caption: 'Precision gemological inspection under 40x stereoscopic loupe',
  },
  {
    id: 'setting',
    number: '03',
    title: 'Microscopic Pavé & Master Setting',
    subtitle: 'Hand-Carved Platinum & 18K Gold',
    description:
      'At the bench, our joailliers pierce solid 950 platinum and 18k gold baskets with microscopic precision. Every diamond is seated by hand; tiny beads of precious metal are raised and burnished around each girdle, ensuring the stones sit virtually seamless like a solid sheet of pure light.',
    details: [
      'Micro-pavé setting conducted under high magnification microscopes',
      'Hand-shaped claw prongs engineered to prevent thread snagging',
      'Concealed double-safety clasps hand-calibrated for smooth click action',
    ],
    image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1000&q=85',
    caption: 'Master setter securing brilliant cuts into hand-pierced platinum',
  },
  {
    id: 'polish',
    number: '04',
    title: 'Rouge Polishing & The Maison Hallmark',
    subtitle: 'The Mirror Finish of Distinction',
    description:
      'Before a jewel leaves our atelier, it undergoes a seven-stage hand-polishing ritual utilizing specialized Parisian jeweler rouge strings and soft cotton discs. Finally, the creation is struck with the official JEA Maison hallmark—our irreversible pledge of heirloom perfection.',
    details: [
      'Multi-stage cotton wheel buffing for distortion-free mirror sheen',
      'Ultrasonic purity baths revealing deep internal luminescence',
      'Official French State hallmark & unique registered Maison serial',
    ],
    image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1000&q=85',
    caption: 'Seven-stage polishing ritual delivering an eternal mirror glow',
  },
];

const ATELIER_METRICS = [
  { value: '350+', label: 'Hours of Master Bench Handcraft per Parure' },
  { value: '0.1%', label: 'Diamond Selection Rate for Triple-Ex Fire' },
  { value: '100%', label: 'Conflict-Free Kimberley Process Certified' },
  { value: '950 & 750', label: 'Purity Platinum & 18K Solid Gold Only' },
];

export default function OurCraftsmanship({ onBookConsultation }) {
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const sectionRef = useRef(null);
  const headerRef = useRef(null);
  const contentRef = useRef(null);
  const metricsRef = useRef(null);

  const activeStep = CRAFTSMANSHIP_STEPS[activeStepIdx];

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
        contentRef.current,
        { y: 35, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: contentRef.current,
            start: 'top 88%',
            toggleActions: 'play none none none',
          },
        }
      );

      gsap.fromTo(
        '.jea-metric-col',
        { y: 25, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.1,
          duration: 0.8,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: metricsRef.current,
            start: 'top 90%',
            toggleActions: 'play none none none',
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section className="jea-craft-section" id="craftsmanship" ref={sectionRef}>
      <div className="jea-craft-container">
        
        {/* Section Header */}
        <div className="jea-craft-header" ref={headerRef}>
          <div className="jea-craft-eyebrow">
            <span className="jea-craft-eyebrow-line" />
            <BsGem className="jea-craft-eyebrow-sparkle" />
            <span>THE ATELIER MASTERWORK</span>
            <BsGem className="jea-craft-eyebrow-sparkle" />
            <span className="jea-craft-eyebrow-line" />
          </div>

          <h2 className="jea-craft-heading">
            The Pinnacle of <span className="jea-craft-heading-italic">Haute Craftsmanship</span>
          </h2>

          <p className="jea-craft-subtitle">
            Every jewel sculpted at JEA represents a harmonious union of mathematical diamond precision and ancestral Place Vendôme goldsmithing traditions.
          </p>
        </div>

        {/* Interactive Step Navigator */}
        <div className="jea-craft-nav-steps">
          {CRAFTSMANSHIP_STEPS.map((step, idx) => (
            <button
              key={step.id}
              type="button"
              className={`jea-craft-nav-btn ${activeStepIdx === idx ? 'active' : ''}`}
              onClick={() => setActiveStepIdx(idx)}
            >
              <span className="step-num">{step.number}</span>
              <span className="step-label">{step.title.split('&')[0]}</span>
            </button>
          ))}
        </div>

        {/* Active Stage Content Display */}
        <div className="jea-craft-stage" ref={contentRef}>
          <div className="row g-4 g-lg-5 align-items-center">
            
            {/* Visual Column */}
            <div className="col-12 col-lg-6">
              <div className="jea-craft-img-wrapper">
                <div className="jea-craft-gold-border" />
                <img
                  src={activeStep.image}
                  alt={activeStep.title}
                  className="jea-craft-main-img"
                  key={activeStep.id}
                />
                <div className="jea-craft-img-badge">
                  <span>STEP {activeStep.number} OF 04</span>
                </div>
                <div className="jea-craft-caption">
                  <span>{activeStep.caption}</span>
                </div>
              </div>
            </div>

            {/* Storytelling Content Column */}
            <div className="col-12 col-lg-6">
              <div className="jea-craft-story-body">
                <span className="jea-craft-story-sub">{activeStep.subtitle}</span>
                <h3 className="jea-craft-story-title">{activeStep.title}</h3>
                
                <p className="jea-craft-story-p">
                  {activeStep.description}
                </p>

                <div className="jea-craft-highlights-box">
                  <span className="jea-craft-hl-label">ATELIER BENCH BENCHMARKS:</span>
                  <ul className="jea-craft-hl-list">
                    {activeStep.details.map((d, i) => (
                      <li key={i}>
                        <FiCheckCircle className="check-icon" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {onBookConsultation && (
                  <button
                    type="button"
                    className="jea-craft-btn-primary"
                    onClick={onBookConsultation}
                  >
                    <span>REQUEST PRIVATE ATELIER WALKTHROUGH</span>
                    <BsArrowRight />
                  </button>
                )}
              </div>
            </div>

          </div>
        </div>

        {/* Quantitative Metrics Bar */}
        <div className="jea-craft-metrics" ref={metricsRef}>
          <div className="row g-3">
            {ATELIER_METRICS.map((metric, i) => (
              <div key={i} className="col-6 col-lg-3 jea-metric-col">
                <div className="jea-metric-card">
                  <div className="jea-metric-val">{metric.value}</div>
                  <div className="jea-metric-lbl">{metric.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}

