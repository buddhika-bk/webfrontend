import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiAlertTriangle,
  FiArrowRight,
  FiBarChart2,
  FiBattery,
  FiBookOpen,
  FiCheck,
  FiClock,
  FiCloud,
  FiCoffee,
  FiCpu,
  FiCreditCard,
  FiDatabase,
  FiDollarSign,
  FiHardDrive,
  FiLock,
  FiMaximize,
  FiMessageCircle,
  FiMinus,
  FiMonitor,
  FiPackage,
  FiPlusSquare,
  FiPrinter,
  FiShoppingBag,
  FiSmartphone,
  FiStar,
  FiTag,
  FiTool,
  FiTrendingUp,
  FiUsers,
  FiWifiOff,
  FiZap,
} from 'react-icons/fi';
import { GlassBackdrop, GlassOrbs, SectionHead, TiltCard } from '../../components/glass/Glass';
import { useReveal } from '../../components/glass/motion';
import styles from './POSSystem.module.css';

const plans = [
  {
    key: 'offline',
    name: 'Offline POS',
    tag: 'Desktop · No internet needed',
    icon: FiWifiOff,
    image: '/images/pos/offline-desktop.webp',
    priceLabel: 'One-time payment',
    price: 'LKR 50,000',
    priceNote: 'Pay once, own it',
    description:
      'A fast desktop billing system that runs fully on your shop computer. Perfect for locations with unreliable internet.',
    features: [
      'Works without internet',
      'Barcode & item-code billing',
      'Label, our-price & wholesale pricing',
      'Discounts by value or %',
      'Cash, card & balance calculation',
      'Customer credit balances',
      'Print & e-print bills',
      'Local data storage, full admin control',
    ],
  },
  {
    key: 'cloud',
    name: 'Cloud POS',
    tag: 'Web + mobile · Multi-branch',
    icon: FiCloud,
    image: '/images/pos/cloud-desktop.webp',
    priceLabel: 'Starting price',
    price: 'LKR 60,000',
    priceNote: 'down payment',
    monthly: 'LKR 4,999 / month',
    featured: true,
    description:
      'Run your shop from anywhere. Real-time dashboard on desktop and phone, with alerts, credit tracking and reports.',
    features: [
      'Real-time sync across branches',
      'Desktop + mobile app access',
      'Low-stock & near-expiry alerts',
      'Customer outstanding balances',
      'Sales trend & top products',
      'Suppliers, GRN & returns',
      'Staff, finance & reports',
      'Automatic backups & live chat support',
    ],
  },
];

const tour = [
  {
    key: 'cloud-desktop',
    label: 'Cloud dashboard',
    kind: 'Cloud POS · Desktop',
    image: '/images/pos/cloud-desktop.webp',
    title: 'Your shop at a glance',
    points: [
      { icon: FiAlertTriangle, text: 'Low-stock and near-expiry alerts the moment you sign in' },
      { icon: FiDollarSign, text: "Today's sales, transactions, customers and outstanding balance" },
      { icon: FiUsers, text: 'Collect customer credit with one-click "Receive payment"' },
      { icon: FiTrendingUp, text: '14-day sales trend and your top-selling products' },
    ],
  },
  {
    key: 'cloud-mobile',
    label: 'Cloud on mobile',
    kind: 'Cloud POS · Phone',
    image: '/images/pos/cloud-mobile.webp',
    phone: true,
    title: 'The whole shop in your pocket',
    points: [
      { icon: FiSmartphone, text: 'Same live data on your phone — wherever you are' },
      { icon: FiZap, text: 'Quick actions: new sale, customers, suppliers, reports' },
      { icon: FiBarChart2, text: 'Last 7 days of sales in one swipe' },
      { icon: FiAlertTriangle, text: 'Stock and expiry warnings on the home screen' },
    ],
  },
  {
    key: 'offline',
    label: 'Offline billing',
    kind: 'Offline POS · Desktop',
    image: '/images/pos/offline-desktop.webp',
    title: 'Billing built for busy counters',
    points: [
      { icon: FiMaximize, text: 'Scan barcode or type item code — add in a keystroke' },
      { icon: FiTag, text: 'Switch between our price and wholesale price per bill' },
      { icon: FiCreditCard, text: 'Cash or card, automatic cash balance and discounts' },
      { icon: FiPrinter, text: 'Print or e-print the bill, with customer balance carried forward' },
    ],
  },
];

const compare = [
  ['Internet required', 'No — runs locally', 'Yes — online, anywhere'],
  ['Payment', 'LKR 50,000 one-time', 'LKR 60,000 down + LKR 4,999 / month'],
  ['Where your data lives', 'On your shop computer', 'Secure cloud, auto-backed up'],
  ['Multi-branch', false, true],
  ['Mobile app access', false, true],
  ['Stock & expiry alerts', false, true],
  ['Customer credit balances', true, true],
  ['Barcode billing & bill printing', true, true],
  ['Live chat support', false, true],
];

const features = [
  { icon: FiBarChart2, title: 'Real-time analytics', description: 'Track sales, inventory and customers with live dashboards.' },
  { icon: FiPackage, title: 'Inventory management', description: 'Stock levels, movements, low-stock and expiry tracking.' },
  { icon: FiUsers, title: 'Customer management', description: 'Profiles, purchase history, credit balances and loyalty.' },
  { icon: FiSmartphone, title: 'Mobile POS', description: 'Sell and check your shop from any device, anywhere.' },
  { icon: FiLock, title: 'Secure payments', description: 'Cash, card and credit with secure, accurate records.' },
  { icon: FiTrendingUp, title: 'Sales reports', description: 'Clear reports and AI-assisted insights to plan ahead.' },
];

const hardware = [
  { icon: FiMonitor, title: 'Monitor', description: 'Clear, high-resolution view of every transaction.' },
  { icon: FiCpu, title: 'POS terminal', description: 'Fast processing for smooth checkouts.' },
  { icon: FiMaximize, title: 'Barcode reader', description: 'Quick, accurate scanning at the counter.' },
  { icon: FiPrinter, title: 'Bill printer', description: 'High-speed thermal receipts.' },
  { icon: FiTag, title: 'Barcode printer', description: 'Print your own product labels.' },
  { icon: FiHardDrive, title: 'Touch display', description: 'Tap-to-sell, intuitive interface.' },
  { icon: FiBattery, title: 'UPS', description: 'Keep selling through power cuts.' },
  { icon: FiDatabase, title: 'Cash drawer', description: 'Secure cash, opens with each sale.' },
];

const industries = [
  { icon: FiShoppingBag, title: 'Supermarkets', description: 'Barcode scanning, inventory and multi-branch management.' },
  { icon: FiCoffee, title: 'Restaurants', description: 'Tables, order tracking, kitchen display and billing.' },
  { icon: FiBookOpen, title: 'Bookshops', description: 'ISBN scanning, stock control and loyalty.' },
  { icon: FiPlusSquare, title: 'Pharmacies', description: 'Expiry tracking, prescriptions and compliance.' },
  { icon: FiTool, title: 'Hardware stores', description: 'Heavy inventory, suppliers and bulk pricing.' },
];

const Cell = ({ v }) =>
  typeof v === 'boolean' ? (
    v ? (
      <span className={styles.yes} aria-label="Included">
        <FiCheck />
      </span>
    ) : (
      <span className={styles.no} aria-label="Not included">
        <FiMinus />
      </span>
    )
  ) : (
    <span>{v}</span>
  );

const POSSystem = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  useReveal([step]);
  const scene = tour[step];

  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

  return (
    <div className="wp">
      <GlassBackdrop />

      {/* ═════════════ HERO ═════════════ */}
      <section className="wp-hero">
        <GlassOrbs
          items={[
            { size: 150, left: '3%', top: '30%', depth: 34 },
            { size: 96, right: '5%', top: '14%', depth: -30, orange: true },
          ]}
        />
        <div className="wp-frame wp-glass wp-glass--lg">
          <div className="wp-frame-lines" aria-hidden="true" />
          <div className="wp-hero-grid">
            <div>
              <span className="wp-eyebrow" data-reveal>
                <i />
                WebPoint POS systems
              </span>
              <h1 className="wp-hero-title" data-reveal style={{ '--delay': '0.08s' }}>
                <span>Point of sale,</span>
                <span className="wp-grad">online or off.</span>
              </h1>
              <p className="wp-lead" data-reveal style={{ '--delay': '0.16s', maxWidth: 560 }}>
                Choose a fast offline counter system you own outright, or a cloud POS that puts every branch on your
                desktop and phone. Built in Sri Lanka for supermarkets, pharmacies, restaurants and more.
              </p>
              <div className="wp-hero-actions" data-reveal style={{ '--delay': '0.24s' }}>
                <button className="wp-btn wp-btn--primary" onClick={() => navigate('/contact')}>
                  Get your POS <FiArrowRight />
                </button>
                <button className="wp-btn" onClick={() => scrollTo('plans')}>
                  Compare plans
                </button>
              </div>
              <div className="wp-stats" data-reveal style={{ '--delay': '0.32s' }}>
                {[
                  ['50K', 'Offline · once'],
                  ['4,999', 'Cloud · month'],
                  ['24/7', 'Live support'],
                ].map(([n, l]) => (
                  <div key={l} className="wp-stat">
                    <strong>{n}</strong>
                    <span>{l}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className={styles.heroVisual} data-reveal="right">
              <div className={`wp-glass ${styles.heroBrowser}`}>
                <div className={styles.chrome}>
                  <i />
                  <i />
                  <i />
                  <span>cloud.webpoint.lk / dashboard</span>
                </div>
                <img src="/images/pos/cloud-desktop.webp" alt="WebPoint Cloud POS dashboard" />
              </div>
              <div className={`wp-glass ${styles.heroPhone}`}>
                <img src="/images/pos/cloud-mobile.webp" alt="WebPoint Cloud POS on mobile" />
              </div>
              <div className={`wp-glass ${styles.heroBadge}`}>
                <span className={styles.badgeIcon}>
                  <FiWifiOff />
                </span>
                <div>
                  <b>Offline ready</b>
                  <small>Keeps billing without internet</small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═════════════ PLANS ═════════════ */}
      <section className="wp-section" id="plans">
        <div className="wp-container">
          <SectionHead
            align="center"
            eyebrow="Choose your POS"
            title={
              <>
                Two ways to sell, <span className="wp-grad">one trusted team.</span>
              </>
            }
            lead="Start with the system that fits your shop today — both come with setup, training and support."
          />

          <div className={`${styles.plans} wp-rail`}>
            {plans.map((p, i) => {
              const Icon = p.icon;
              return (
                <TiltCard
                  key={p.key}
                  max={4}
                  className={`${styles.plan} ${p.featured ? styles.planHot : ''}`}
                  data-reveal={i ? 'right' : 'left'}
                >
                  {p.featured && <span className={styles.planBadge}>Most flexible</span>}
                  <div className={styles.planHead}>
                    <span className={`wp-icon ${p.featured ? 'wp-icon--orange' : ''}`}>
                      <Icon />
                    </span>
                    <div>
                      <h3>{p.name}</h3>
                      <small>{p.tag}</small>
                    </div>
                  </div>

                  <div className={styles.planShot}>
                    <img src={p.image} alt={`${p.name} screen`} loading="lazy" />
                  </div>

                  <p className={styles.planDesc}>{p.description}</p>

                  <div className={styles.price}>
                    <small>{p.priceLabel}</small>
                    <div>
                      <strong>{p.price}</strong>
                      <span>{p.priceNote}</span>
                    </div>
                    {p.monthly && (
                      <div className={styles.monthly}>
                        <FiClock /> + {p.monthly}
                      </div>
                    )}
                  </div>

                  <ul className="wp-ticks">
                    {p.features.map((f) => (
                      <li key={f}>
                        <FiCheck /> {f}
                      </li>
                    ))}
                  </ul>

                  <button
                    className={`wp-btn wp-btn--block ${p.featured ? 'wp-btn--primary' : ''}`}
                    onClick={() => navigate('/contact')}
                  >
                    Get {p.name} <FiArrowRight />
                  </button>
                </TiltCard>
              );
            })}
          </div>
          <p className={styles.footnote} data-reveal>
            Starting prices in LKR. Hardware, setup and customisation are confirmed with our team.
          </p>
        </div>
      </section>

      {/* ═════════════ PRODUCT TOUR ═════════════ */}
      <section className="wp-section" style={{ paddingTop: 0 }} id="tour">
        <div className="wp-container">
          <SectionHead
            eyebrow="Product tour"
            title={
              <>
                See it <span className="wp-grad">in action.</span>
              </>
            }
            aside="Real screens from our Cloud and Offline POS. Pick a view to explore what your team works with every day."
          />

          <div className={styles.tabs} role="tablist" aria-label="POS screens">
            {tour.map((t, i) => (
              <button
                key={t.key}
                role="tab"
                aria-selected={i === step}
                className={i === step ? styles.tabActive : ''}
                onClick={() => setStep(i)}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className={`wp-glass wp-glass--lg ${styles.tour}`} key={scene.key}>
            <div className={`${styles.tourShot} ${scene.phone ? styles.tourShotPhone : ''}`}>
              {!scene.phone && (
                <div className={styles.chrome}>
                  <i />
                  <i />
                  <i />
                  <span>{scene.kind}</span>
                </div>
              )}
              <img src={scene.image} alt={scene.title} />
            </div>
            <div className={styles.tourCopy}>
              <small>{scene.kind}</small>
              <h3>{scene.title}</h3>
              <ul>
                {scene.points.map(({ icon: Icon, text }, i) => (
                  <li key={text} style={{ animationDelay: `${0.08 * i}s` }}>
                    <span className={i % 2 ? styles.ptOrange : ''}>
                      <Icon />
                    </span>
                    {text}
                  </li>
                ))}
              </ul>
              <button className="wp-btn wp-btn--sm" onClick={() => navigate('/contact')}>
                Book a live demo <FiArrowRight />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ═════════════ COMPARE ═════════════ */}
      <section className="wp-section" style={{ paddingTop: 0 }}>
        <div className="wp-container">
          <SectionHead
            align="center"
            eyebrow="Side by side"
            title={
              <>
                Offline vs <span className="wp-grad">Cloud</span>
              </>
            }
          />
          <div className={`wp-glass wp-glass--lg ${styles.compare}`} data-reveal="zoom">
            <div className={`${styles.row} ${styles.rowHead}`}>
              <span />
              <span>
                <FiWifiOff /> Offline POS
              </span>
              <span>
                <FiCloud /> Cloud POS
              </span>
            </div>
            {compare.map(([label, a, b]) => (
              <div key={label} className={styles.row}>
                <span>{label}</span>
                <Cell v={a} />
                <Cell v={b} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═════════════ FEATURES ═════════════ */}
      <section className="wp-section" style={{ paddingTop: 0 }}>
        <div className="wp-container">
          <SectionHead
            eyebrow="Powerful features"
            title={
              <>
                Everything a modern <span className="wp-grad">counter needs</span>
              </>
            }
            aside="Faster checkouts, accurate stock, happier customers and decisions backed by data."
          />
          <div className={`${styles.features} wp-rail`}>
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <TiltCard key={f.title} className={styles.feature} data-reveal style={{ '--delay': `${(i % 3) * 0.07}s` }}>
                  <span className={`wp-icon ${i % 2 ? 'wp-icon--orange' : ''}`}>
                    <Icon />
                  </span>
                  <h3>{f.title}</h3>
                  <p>{f.description}</p>
                </TiltCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═════════════ HARDWARE ═════════════ */}
      <section className="wp-section" style={{ paddingTop: 0 }}>
        <div className="wp-container">
          <SectionHead
            align="center"
            eyebrow="Complete hardware"
            title={
              <>
                Counter-ready <span className="wp-grad">hardware</span>
              </>
            }
            lead="We can supply and set up everything around your POS."
          />
          <div className={`${styles.hardware} wp-rail wp-rail--narrow`}>
            {hardware.map((h, i) => {
              const Icon = h.icon;
              return (
                <TiltCard key={h.title} max={12} className={styles.hw} data-reveal style={{ '--delay': `${(i % 4) * 0.05}s` }}>
                  <Icon className={styles.hwIcon} />
                  <h4>{h.title}</h4>
                  <p>{h.description}</p>
                </TiltCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═════════════ INDUSTRIES ═════════════ */}
      <section className="wp-section" style={{ paddingTop: 0 }}>
        <div className="wp-container">
          <SectionHead
            eyebrow="Industries we serve"
            title={
              <>
                Tuned for <span className="wp-grad">your trade</span>
              </>
            }
          />
          <div className={`${styles.industries} wp-rail wp-rail--narrow`}>
            {industries.map((ind, i) => {
              const Icon = ind.icon;
              return (
                <TiltCard key={ind.title} max={10} className={styles.industry} data-reveal style={{ '--delay': `${i * 0.06}s` }}>
                  <span className={`wp-icon ${i % 2 ? 'wp-icon--orange' : ''}`}>
                    <Icon />
                  </span>
                  <h4>{ind.title}</h4>
                  <p>{ind.description}</p>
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
              Ready when you are
            </span>
            <h2 className="wp-h2">
              Upgrade your counter <span className="wp-grad">this week.</span>
            </h2>
            <p className="wp-lead" style={{ maxWidth: 600 }}>
              Tell us about your shop and we&apos;ll recommend Offline or Cloud, quote the hardware and get you selling.
            </p>
            <div className="wp-hero-actions" style={{ justifyContent: 'center', marginTop: 10 }}>
              <button className="wp-btn wp-btn--primary" onClick={() => navigate('/contact')}>
                Get a free quote <FiArrowRight />
              </button>
              <a className="wp-btn" href="https://wa.me/94721202070" target="_blank" rel="noopener noreferrer">
                <FiMessageCircle /> WhatsApp us
              </a>
            </div>
            <div className="wp-cta-guarantees">
              <span className="wp-chip"><FiZap /> Fast setup</span>
              <span className="wp-chip"><FiClock /> 24/7 support</span>
              <span className="wp-chip"><FiStar /> 99.9% satisfaction</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default POSSystem;
