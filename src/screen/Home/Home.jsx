import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiArrowRight,
  FiArrowUpRight,
  FiBookOpen,
  FiCheck,
  FiClock,
  FiCloud,
  FiCoffee,
  FiCpu,
  FiDollarSign,
  FiMove,
  FiMonitor,
  FiPenTool,
  FiPlusSquare,
  FiShoppingBag,
  FiShoppingCart,
  FiStar,
  FiTarget,
  FiTool,
  FiWifiOff,
  FiZap,
} from 'react-icons/fi';
import { GlassBackdrop, SectionHead, TiltCard } from '../../components/glass/Glass';
import useStartProject from '../../components/useStartProject';
import { useReveal } from '../../components/glass/motion';
import FeaturedSystems from '../../components/FeaturedSystems';
import DemoShowcase from '../../components/DemoShowcase';
import CreativeStudio from '../../components/glass/CreativeStudio';
import HeroScene from '../../components/glass/HeroScene';
import styles from './HomeStyle.module.css';
import { SERVICES } from '../../data/serviceCatalog';
import { useUsdLkr, dual } from '../../data/fx';

const services = [
  {
    title: 'Web Development',
    description: 'Professional websites designed and built around your business — with 48-hour delivery available.',
    icon: FiMonitor,
    features: ['Responsive design', 'SEO optimised', 'Custom UI/UX', 'CMS integration', '48-hour delivery'],
    path: '/webservice',
    tag: '01',
  },
  {
    title: 'POS Systems',
    description: 'Complete point-of-sale for supermarkets, restaurants, bookshops, pharmacies and hardware stores.',
    icon: FiShoppingCart,
    features: ['Offline & cloud', 'Inventory', 'Sales tracking', 'Customers', 'Analytics'],
    path: '/pos-system',
    tag: '02',
    orange: true,
  },
  {
    title: 'Concept Flyers & 3D Design',
    description: 'Film posters, concert posters, 3D designs and brand identity that make your marketing stand out.',
    icon: FiPenTool,
    features: ['Film posters', 'Concert posters', '3D design', 'Brand identity'],
    path: '/digital-solution',
    tag: '03',
  },
  {
    title: 'Custom Software',
    description: 'Tailored software that streamlines operations and solves the problems off-the-shelf tools can’t.',
    icon: FiCpu,
    features: ['Custom solutions', 'System integration', 'API development', 'Cloud', 'Maintenance'],
    path: '/systems',
    tag: '04',
    orange: true,
  },
];

const posCategories = [
  { name: 'Supermarkets', icon: FiShoppingBag, description: 'Barcode scanning, inventory and multi-branch management' },
  { name: 'Restaurants', icon: FiCoffee, description: 'Tables, order tracking, kitchen display and billing' },
  { name: 'Bookshops', icon: FiBookOpen, description: 'ISBN scanning, stock control and loyalty programmes' },
  { name: 'Pharmacies', icon: FiPlusSquare, description: 'Expiry tracking, prescriptions and compliance' },
  { name: 'Hardware Stores', icon: FiTool, description: 'Heavy inventory, suppliers and bulk pricing' },
];

const posTypes = [
  {
    title: 'Offline POS',
    description: 'Keeps working without internet — ideal for remote locations or unreliable connections.',
    icon: FiWifiOff,
    features: ['Works offline', 'Local data storage', 'Syncs when online', 'Reliable performance'],
  },
  {
    title: 'Cloud POS',
    description: 'Run your business from anywhere with real-time sync across every location.',
    icon: FiCloud,
    features: ['Real-time sync', 'Access anywhere', 'Automatic backups', 'Multi-branch'],
    orange: true,
  },
];

const whyChooseUs = [
  { title: '24/7 Service', description: 'Round-the-clock support so your business never stops.', icon: FiClock, wide: true },
  { title: '48-Hour Delivery', description: 'Your professional website, live in just 48 hours.', icon: FiZap, orange: true },
  { title: 'Expertise & Experience', description: 'Years of delivering digital solutions that exceed expectations.', icon: FiTarget },
  { title: 'Creative Design', description: 'Visually striking work that leaves a lasting impression.', icon: FiPenTool, orange: true },
  { title: 'Customer Satisfaction', description: 'Your success is our success — on every single project.', icon: FiStar },
  { title: 'Affordable Pricing', description: 'Competitive pricing without compromising on quality.', icon: FiDollarSign, wide: true, orange: true },
];

// Web Development plans — same list and LKR prices as the Services page (data/serviceCatalog.js)
const WEB_BLURB = { Starter: 'Perfect for small businesses', Professional: 'Ideal for growing businesses', Enterprise: 'For large organisations' };
const basePackages = SERVICES.find((x) => x.id === 'website').packages.map((p, i) => ({
  name: p.name, amount: p.amount, currency: p.currency, features: p.features,
  description: WEB_BLURB[p.name] || '', recommended: i === 1,
}));

const heroWords = [
  { text: 'Websites', grad: 'linear-gradient(100deg, #9cc4ff, #3b82f6)' },
  { text: 'POS Systems', grad: 'linear-gradient(100deg, #ffb27a, #ff6a00)' },
  { text: 'ERP Software', grad: 'linear-gradient(100deg, #c7b8ff, #6366f1)' },
  { text: 'Mobile Apps', grad: 'linear-gradient(100deg, #7cf0d0, #22c55e)' },
  { text: 'Brands', grad: 'linear-gradient(100deg, #ffd27a, #ff7a1a)' },
];

const heroScreens = [
  { key: 'web', code: 'WEB', name: 'Websites', kind: 'Web development', accent: '#3b82f6', path: '/webservice' },
  { key: 'pos', code: 'POS', name: 'POS Systems', kind: 'Offline & cloud', accent: '#ff7a1a', path: '/pos-system' },
  { key: 'erp', code: 'ERP', name: 'Webpoint One', kind: 'ERP system', accent: '#6366f1', path: '/webpoint-one' },
  { key: 'salon', code: 'SAL', name: 'SalonFlow', kind: 'Salon management', accent: '#f97316', path: '/salonflow', logo: '/images/logos/salonflow.svg' },
  { key: 'lms', code: 'LMS', name: 'LMS System', kind: 'Schools & classes', accent: '#2bc48a', path: '/webpoint-lms', logo: '/images/lms-system/mark.webp' },
  { key: 'app', code: 'APP', name: 'Mobile Apps', kind: 'iOS & Android', accent: '#22c55e', path: '/service' },
]

const heroStats = [
  { to: 100, suffix: '+', label: 'Projects delivered' },
  { to: 48, suffix: 'h', label: 'Website delivery' },
  { to: 24, suffix: '/7', label: 'Support' },
  { to: 99.9, suffix: '%', label: 'Satisfaction', decimals: 1 },
];

/** Counts up to `to` once it scrolls into view. */
function CountUp({ to, suffix = '', decimals = 0 }) {
  const ref = useRef(null);
  const [val, setVal] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVal(to);
      return undefined;
    }
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - start) / 1600);
        setVal(to * (1 - Math.pow(1 - p, 3)));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to]);
  return (
    <span ref={ref}>
      {val.toFixed(decimals)}
      {suffix}
    </span>
  );
}


const Home = () => {
  const navigate = useNavigate();
  const start = useStartProject();
  const fx = useUsdLkr(); // live USD ⇄ LKR (daily rate from our backend)
  const [front, setFront] = useState(0);
  const [wordIdx, setWordIdx] = useState(0);
  useReveal();

  // rotating headline word
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const id = setInterval(() => setWordIdx((i) => (i + 1) % heroWords.length), 2600);
    return () => clearInterval(id);
  }, []);


  const scrollTo = (id) => document.querySelector(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const rate = fx.rate.toFixed(2);

  return (
    <div className={`wp ${styles.home}`}>
      <GlassBackdrop />

      {/* ═════════════ HERO — 3D product universe ═════════════ */}
      <section className={styles.hero} id="home">
        <div className={styles.heroFloor} aria-hidden="true" />
        <div className={styles.heroBeam} aria-hidden="true" />

        <HeroScene
          className={styles.heroScene}
          screens={heroScreens}
          onFront={setFront}
          onSelect={(key) => navigate(heroScreens.find((x) => x.key === key)?.path || '/service')}
        />

        <div className={styles.heroInner}>
          <div className={styles.heroCopy}>
            <span className={`wp-eyebrow ${styles.heroEyebrow}`}>
              <i />
              Trusted by 100+ Sri Lankan businesses
            </span>

            <h1 className={styles.heroTitle}>
              <span className={styles.heroRow}>We build</span>
              <span className={styles.heroRotator}>
                {heroWords.map((w, i) => {
                  const state =
                    i === wordIdx ? styles.wordIn : i === (wordIdx + heroWords.length - 1) % heroWords.length ? styles.wordOut : '';
                  return (
                    <span key={w.text} className={`${styles.heroWord} ${state}`} style={{ '--g': w.grad }} aria-hidden={i !== wordIdx}>
                      {w.text}
                    </span>
                  );
                })}
              </span>
              <span className={styles.heroRow}>
                that drive growth<em>.</em>
              </span>
            </h1>

            <p className={styles.heroLead}>
              Websites, POS, ERP and creative work — designed, engineered and supported in-house by WebPoint.lk, so Sri
              Lankan businesses sell more and decide faster.
            </p>

            <div className={styles.heroActions}>
              <button className="wp-btn wp-btn--primary" onClick={() => navigate('/contact')}>
                Let&apos;s Talk <FiArrowRight />
              </button>
              <button className="wp-btn" onClick={() => scrollTo('#webpoint-one-flagship')}>
                Explore products <FiArrowUpRight />
              </button>
            </div>

            <div className={styles.heroStats}>
              {heroStats.map((st) => (
                <div key={st.label} className={styles.heroStat}>
                  <strong>
                    <CountUp to={st.to} suffix={st.suffix} decimals={st.decimals} />
                  </strong>
                  <span>{st.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* which product is facing the viewer */}
        <button
          type="button"
          className={`wp-glass ${styles.heroNow}`}
          style={{ '--accent': heroScreens[front].accent }}
          onClick={() => navigate(heroScreens[front].path)}
          key={heroScreens[front].key}
        >
          <i aria-hidden="true" />
          <span>
            <small>Now orbiting · {heroScreens[front].kind}</small>
            <b>{heroScreens[front].name}</b>
          </span>
          <FiArrowUpRight />
        </button>

        <div className={styles.heroHint} aria-hidden="true">
          <FiMove /> Drag to spin · tap a tile
        </div>

        <button className={`wp-scroll-cue ${styles.heroCue}`} onClick={() => scrollTo('#services')}>
          <span aria-hidden="true" />
          Scroll down
        </button>
      </section>

      {/* ═════════════ INDUSTRIES MARQUEE ═════════════ */}
      <div className={styles.marqueeWrap} aria-label="Industries we serve">
        <div className="wp-marquee">
          <div className="wp-marquee-track">
            {[...posCategories, ...posCategories, ...posCategories, ...posCategories].map((c, i) => {
              const Icon = c.icon;
              return (
                <span key={i} className={styles.marqueeItem}>
                  <Icon /> {c.name}
                </span>
              );
            })}
          </div>
        </div>
      </div>

      {/* ═════════════ SERVICES ═════════════ */}
      <section className="wp-section" id="services">
        <div className="wp-container">
          <SectionHead
            eyebrow="Our expertise"
            title={
              <>
                Comprehensive <span className="wp-grad">digital solutions</span>
              </>
            }
            aside="From web development to custom software, we deliver excellence for Sri Lankan businesses — designed, built and supported in-house."
          />

          <div className={`${styles.servicesGrid} wp-rail`}>
            {services.map((s, i) => {
              const Icon = s.icon;
              return (
                <TiltCard
                  key={s.title}
                  className={styles.serviceCard}
                  data-reveal
                  style={{ '--delay': `${i * 0.08}s` }}
                  onClick={() => navigate(s.path)}
                  role="link"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && navigate(s.path)}
                >
                  <div className={styles.serviceTop}>
                    <span className={`wp-icon ${s.orange ? 'wp-icon--orange' : ''}`}>
                      <Icon />
                    </span>
                    <span className={styles.serviceTag}>{s.tag}</span>
                  </div>
                  <h3>{s.title}</h3>
                  <p>{s.description}</p>
                  <div className={styles.serviceChips}>
                    {s.features.map((f) => (
                      <span key={f} className="wp-chip">
                        {f}
                      </span>
                    ))}
                  </div>
                  <span className={styles.serviceLink}>
                    Learn more <FiArrowUpRight />
                  </span>
                </TiltCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═════════════ PRODUCTS ═════════════ */}
      <FeaturedSystems />

      {/* ═════════════ WEBSITE DEMOS ═════════════ */}
      <DemoShowcase
        eyebrow="Website demos"
        title={<>Try a website <span className="wp-grad">before you order one.</span></>}
        lead="Eight working demo sites, from a 3D perfume launch to a full checkout. Open one and click around."
        portfolioLink
      />

      {/* ═════════════ CREATIVE & DIGITAL MARKETING ═════════════ */}
      <CreativeStudio />

      {/* ═════════════ POS ═════════════ */}
      <section className="wp-section" id="pos-system">
        <div className="wp-container">
          <SectionHead
            align="center"
            eyebrow="Point of sale systems"
            title={
              <>
                Complete POS, <span className="wp-grad">online or off.</span>
              </>
            }
            lead="Offline and cloud-based systems for every business type."
          />

          <div className={`${styles.posTypes} wp-rail`}>
            {posTypes.map((t, i) => {
              const Icon = t.icon;
              return (
                <TiltCard
                  key={t.title}
                  className={styles.posType}
                  max={6}
                  data-reveal={i === 0 ? 'left' : 'right'}
                >
                  <span className={`wp-icon ${t.orange ? 'wp-icon--orange' : ''}`}>
                    <Icon />
                  </span>
                  <h3>{t.title}</h3>
                  <p>{t.description}</p>
                  <ul className="wp-ticks">
                    {t.features.map((f) => (
                      <li key={f}>
                        <FiCheck /> {f}
                      </li>
                    ))}
                  </ul>
                </TiltCard>
              );
            })}
          </div>

          <h3 className={styles.subTitle} data-reveal>
            Industries we serve
          </h3>
          <div className={`${styles.industries} wp-rail wp-rail--narrow`}>
            {posCategories.map((c, i) => {
              const Icon = c.icon;
              return (
                <TiltCard
                  key={c.name}
                  className={styles.industry}
                  max={12}
                  data-reveal
                  style={{ '--delay': `${i * 0.06}s` }}
                >
                  <Icon className={styles.industryIcon} />
                  <h4>{c.name}</h4>
                  <p>{c.description}</p>
                </TiltCard>
              );
            })}
          </div>

          <div className={styles.center} data-reveal>
            <button className="wp-btn wp-btn--blue" onClick={() => navigate('/pos-system')}>
              Explore POS solutions <FiArrowRight />
            </button>
          </div>
        </div>
      </section>

      {/* ═════════════ PRICING ═════════════ */}
      <section className="wp-section" id="pricing">
        <div className="wp-container">
          <SectionHead
            align="center"
            eyebrow="Simple, transparent pricing"
            title={
              <>
                Choose your <span className="wp-grad">perfect plan</span>
              </>
            }
            lead="Priced in LKR — US dollar value shown at today's exchange rate."
          />

          <div className={styles.rate} data-reveal>
            <span className={styles.rateLive}>
              <i /> Rate
            </span>
            <span>
              1 USD ≈ LKR <b>{rate}</b>
            </span>
          </div>

          <div className={`${styles.plans} wp-rail`}>
            {basePackages.map((pkg, i) => (
              <TiltCard
                key={pkg.name}
                max={5}
                className={`${styles.plan} ${pkg.recommended ? styles.planHot : ''}`}
                data-reveal
                style={{ '--delay': `${i * 0.1}s` }}
              >
                {pkg.recommended && <span className={styles.planBadge}>Most popular</span>}
                <h3>{pkg.name}</h3>
                <p className={styles.planDesc}>{pkg.description}</p>
                <div className={styles.planPrice}>
                  <strong>{dual(pkg.amount, pkg.currency, fx.rate).main}</strong>
                  <span>one-time</span>
                </div>
                <p className={styles.planLkr}>{dual(pkg.amount, pkg.currency, fx.rate).alt}</p>
                <ul className="wp-ticks">
                  {pkg.features.map((f) => (
                    <li key={f}>
                      <FiCheck /> {f}
                    </li>
                  ))}
                </ul>
                <button
                  className={`wp-btn wp-btn--block ${pkg.recommended ? 'wp-btn--primary' : ''}`}
                  onClick={start}
                >
                  Get started <FiArrowRight />
                </button>
                <small className={styles.planFoot}>24/7 support included</small>
              </TiltCard>
            ))}
          </div>

          <div className={styles.guarantees} data-reveal>
            <span className="wp-chip"><FiCheck /> 30-day money-back guarantee</span>
            <span className="wp-chip"><FiZap /> 48-hour website delivery</span>
            <span className="wp-chip"><FiClock /> 24/7 customer support</span>
          </div>
        </div>
      </section>

      {/* ═════════════ WHY US — bento ═════════════ */}
      <section className="wp-section" id="about">
        <div className="wp-container">
          <SectionHead
            eyebrow="Why choose us"
            title={
              <>
                Your trusted <span className="wp-grad">digital partner</span>
              </>
            }
            aside="We deliver excellence with speed, quality and unwavering support — from first call to long after launch."
          />
          <div className={`${styles.bento} wp-rail wp-rail--narrow`}>
            {whyChooseUs.map((f, i) => {
              const Icon = f.icon;
              return (
                <TiltCard
                  key={f.title}
                  max={6}
                  className={`${styles.bentoItem} ${f.wide ? styles.bentoWide : ''}`}
                  data-reveal
                  style={{ '--delay': `${(i % 3) * 0.08}s` }}
                >
                  <span className={`wp-icon ${f.orange ? 'wp-icon--orange' : ''}`}>
                    <Icon />
                  </span>
                  <div>
                    <h3>{f.title}</h3>
                    <p>{f.description}</p>
                  </div>
                  <span className={styles.bentoNum}>0{i + 1}</span>
                </TiltCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═════════════ CTA ═════════════ */}
      <section className="wp-section" style={{ paddingTop: 0 }}>
        <div className="wp-container">
          <div className="wp-cta wp-glass wp-glass--lg" data-reveal="zoom">
            <span className="wp-eyebrow">
              <i />
              Let&apos;s build something together
            </span>
            <h2 className="wp-h2" style={{ maxWidth: 820 }}>
              Ready to transform your <span className="wp-grad">business?</span>
            </h2>
            <p className="wp-lead" style={{ maxWidth: 560 }}>
              Tell us about your project and get a free consultation. We respond within one business day.
            </p>
            <div className="wp-hero-actions" style={{ justifyContent: 'center', marginTop: 10 }}>
              <button className="wp-btn wp-btn--primary" onClick={start}>
                Start your project <FiArrowRight />
              </button>
              <button className="wp-btn" onClick={() => scrollTo('#services')}>
                Explore services
              </button>
            </div>
            <div className="wp-cta-guarantees">
              <span className="wp-chip"><FiZap /> 48-hour delivery</span>
              <span className="wp-chip"><FiClock /> 24/7 support</span>
              <span className="wp-chip"><FiStar /> 100% satisfaction</span>
              <span className="wp-chip"><FiDollarSign /> Best value</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
