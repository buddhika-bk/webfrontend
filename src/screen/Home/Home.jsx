import React, { useEffect, useState } from 'react';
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
  FiLock,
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
import { GlassBackdrop, GlassOrbs, SectionHead, TiltCard } from '../../components/glass/Glass';
import { useReveal } from '../../components/glass/motion';
import FeaturedSystems from '../../components/FeaturedSystems';
import CreativeStudio from '../../components/glass/CreativeStudio';
import styles from './HomeStyle.module.css';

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

const basePackages = [
  {
    name: 'Starter',
    usd: 150,
    description: 'Perfect for small businesses',
    features: ['5 pages website', 'Responsive design', 'Contact form', 'Basic SEO', '1 month support'],
  },
  {
    name: 'Professional',
    usd: 250,
    description: 'Ideal for growing businesses',
    features: ['10 pages website', 'CMS integration', 'Basic SEO', '3 months support', 'Mobile friendly'],
    recommended: true,
  },
  {
    name: 'Enterprise',
    usd: 350,
    description: 'For large organisations',
    features: ['20 pages website', 'Advanced SEO', 'E-commerce ready', '5 months support', 'Custom design'],
  },
];

const heroLines = ['Software', 'That Drives', 'Growth'];

const Home = () => {
  const navigate = useNavigate();
  const [usdRate, setUsdRate] = useState(336);
  useReveal();

  // indicative LKR rate shown beside the USD prices
  useEffect(() => {
    const id = setInterval(() => {
      setUsdRate((prev) => Math.max(300, Math.min(370, prev + (Math.random() - 0.5) * 2)));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const scrollTo = (id) => document.querySelector(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const rate = Math.round(usdRate);

  return (
    <div className={`wp ${styles.home}`}>
      <GlassBackdrop />

      {/* ═════════════ HERO — glass frame ═════════════ */}
      <section className={`wp-hero ${styles.hero}`} id="home">
        <GlassOrbs
          items={[
            { size: 180, left: '2%', top: '22%', depth: 40 },
            { size: 120, right: '6%', top: '14%', depth: -36, orange: true },
            { size: 70, right: '30%', bottom: '8%', depth: 60 },
          ]}
        />

        <div className={`wp-frame wp-glass wp-glass--lg ${styles.frame}`}>
          <div className="wp-frame-lines" aria-hidden="true" />

          <div className={styles.heroTop}>
            <span className="wp-eyebrow">
              <i />
              Trusted by 100+ Sri Lankan businesses
            </span>
            <span className={styles.heroMeta}>Web · POS · Software · Design</span>
          </div>

          <h1 className={styles.heroTitle} aria-label="Software that drives growth">
            {heroLines.map((line, i) => (
              <span key={line} className={styles.heroLine} style={{ '--i': i }} aria-hidden="true">
                <span>
                  {line}
                  {i === 2 && <em className={styles.heroDot}>.</em>}
                </span>
              </span>
            ))}
          </h1>

          <div className={styles.heroMid}>
            <div className={styles.heroActions}>
              <button className="wp-btn wp-btn--primary" onClick={() => navigate('/contact')}>
                Let&apos;s Talk <FiArrowRight />
              </button>
              <button className="wp-btn" onClick={() => scrollTo('#services')}>
                Explore Services
              </button>
            </div>

            <p className={styles.heroLead}>
              Turn your ideas into fast websites, reliable POS and custom software. We blend clarity, trust and
              innovation — helping Sri Lankan businesses sell more and decide faster.
            </p>
          </div>

          <div className={styles.heroBottom}>
            <div className={styles.heroCaption}>
              <p>
                <i aria-hidden="true" />
                48-hour website delivery, 24/7 support and 99.9% client satisfaction.
              </p>
              <button className="wp-scroll-cue" onClick={() => scrollTo('#services')}>
                <span aria-hidden="true" />
                Scroll down
              </button>
            </div>

            <div className={styles.heroCards}>
              <TiltCard className={styles.heroCard} max={10}>
                <h3>Accelerate Growth</h3>
                <p>Scale with precision and confidence.</p>
                <svg className={styles.chart} viewBox="0 0 260 120" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
                  {[52, 38, 26, 92, 80].map((h, i) => (
                    <rect key={i} x={6 + i * 52} y={120 - h} width="40" height={h} rx="5" />
                  ))}
                  <path d="M6 88 C 40 70, 60 92, 90 84 S 140 104, 170 62 S 220 18, 252 34" />
                </svg>
              </TiltCard>
              <TiltCard className={`${styles.heroCard} ${styles.heroCardAlt}`} max={10}>
                <h3>Secure &amp; Cloud-Ready</h3>
                <p>Protect your data while you innovate.</p>
                <div className={styles.lock} aria-hidden="true">
                  <FiLock />
                </div>
              </TiltCard>
            </div>
          </div>
        </div>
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
            lead="Priced in USD — billed in LKR at the daily bank rate."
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
                  <strong>${pkg.usd}</strong>
                  <span>one-time</span>
                </div>
                <p className={styles.planLkr}>≈ LKR {(pkg.usd * rate).toLocaleString()}</p>
                <ul className="wp-ticks">
                  {pkg.features.map((f) => (
                    <li key={f}>
                      <FiCheck /> {f}
                    </li>
                  ))}
                </ul>
                <button
                  className={`wp-btn wp-btn--block ${pkg.recommended ? 'wp-btn--primary' : ''}`}
                  onClick={() => navigate('/contact')}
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
              <button className="wp-btn wp-btn--primary" onClick={() => navigate('/contact')}>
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
