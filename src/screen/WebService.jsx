import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiArrowRight,
  FiCheck,
  FiChevronLeft,
  FiHeart,
  FiHome,
  FiSearch,
  FiShoppingBag,
  FiUser,
  FiClock,
  FiMonitor,
  FiSettings,
  FiServer,
  FiShoppingCart,
  FiStar,
  FiTrendingUp,
  FiZap,
} from 'react-icons/fi';
import { GlassBackdrop, GlassOrbs, SectionHead, TiltCard } from '../components/glass/Glass';
import useStartProject from '../components/useStartProject';
import { useReveal } from '../components/glass/motion';
import DemoShowcase from '../components/DemoShowcase';
import styles from './WebServiceStyle.module.css';

import shoeShot from '../assets/mobile-shop/shoe.webp';
import bagShot from '../assets/mobile-shop/bag.webp';
import dressShot from '../assets/mobile-shop/dress.webp';

const services = [
  {
    title: 'Web Design & Development',
    description:
      'Visually striking, user-friendly websites optimised for performance. Every design is responsive, so it feels seamless on any device.',
    icon: FiMonitor,
    features: ['Responsive design', 'Custom UI/UX', 'Performance optimised', 'SEO friendly'],
  },
  {
    title: 'E-commerce Solutions',
    description:
      'Robust online stores with secure payment gateways, inventory management and interfaces your customers enjoy using.',
    icon: FiShoppingCart,
    features: ['Payment gateway', 'Inventory management', 'Order tracking', 'Secure checkout'],
    orange: true,
  },
  {
    title: 'Search Engine Optimisation',
    description:
      'Proven SEO strategies that lift your visibility on search engines, drive organic traffic and grow your online reach.',
    icon: FiTrendingUp,
    features: ['Keyword research', 'On-page SEO', 'Link building', 'Analytics tracking'],
  },
  {
    title: 'Content Management Systems',
    description:
      'Easy CMS solutions — WordPress, Joomla, Drupal — so you can update your content without technical expertise.',
    icon: FiSettings,
    features: ['Easy content management', 'Custom templates', 'Plugin integration', 'User management'],
    orange: true,
  },
  {
    title: 'Web Hosting & Maintenance',
    description:
      'Reliable hosting that keeps your site online, with regular updates, backups and security monitoring included.',
    icon: FiServer,
    features: ['24/7 monitoring', 'Regular backups', 'Security updates', 'Performance optimisation'],
  },
];

const WebService = () => {
  const navigate = useNavigate();
  const start = useStartProject();
  useReveal();

  return (
    <div className="wp">
      <GlassBackdrop />

      {/* ═════════════ HERO ═════════════ */}
      <section className="wp-hero">
        <GlassOrbs
          items={[
            { size: 150, left: '3%', top: '30%', depth: 34 },
            { size: 96, right: '5%', top: '16%', depth: -30, orange: true },
          ]}
        />
        <div className="wp-frame wp-glass wp-glass--lg">
          <div className="wp-frame-lines" aria-hidden="true" />
          <div className="wp-hero-grid">
            <div>
              <span className="wp-eyebrow" data-reveal>
                <i />
                Premium web services
              </span>
              <h1 className="wp-hero-title" data-reveal style={{ '--delay': '0.08s' }}>
                <span>Websites that</span>
                <span className="wp-grad">work as hard</span>
                <span>as you do.</span>
              </h1>
              <p className="wp-lead" data-reveal style={{ '--delay': '0.16s', maxWidth: 560 }}>
                A complete range of web services to establish and grow your online presence — designed, built and
                looked after by our in-house team.
              </p>
              <div className="wp-hero-actions" data-reveal style={{ '--delay': '0.24s' }}>
                <button className="wp-btn wp-btn--primary" onClick={start}>
                  Start your project <FiArrowRight />
                </button>
                <button
                  className="wp-btn"
                  onClick={() => document.getElementById('demos')?.scrollIntoView({ behavior: 'smooth' })}
                >
                  See live demos
                </button>
              </div>
              <div className="wp-stats" data-reveal style={{ '--delay': '0.32s' }}>
                {[
                  ['100+', 'Projects completed'],
                  ['98%', 'Client satisfaction'],
                  ['48hr', 'Delivery time'],
                ].map(([n, l]) => (
                  <div key={l} className="wp-stat">
                    <strong>{n}</strong>
                    <span>{l}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className={styles.heroVisual} data-reveal="right">
              <div className={`wp-glass ${styles.browser}`}>
                <div className={styles.browserBar}>
                  <i />
                  <i />
                  <i />
                  <span>yourbusiness.lk</span>
                </div>
                <img src="/images/portfolio/demo-shop.webp" alt="Demo shop website built by WebPoint" />
              </div>
              <div className={`wp-glass ${styles.phone}`} aria-label="Example mobile shop website built by WebPoint" role="img">
                <div className={styles.screen}>
                  <div className={styles.status}>
                    <b>9:41</b>
                    <span className={styles.statusIcons} aria-hidden="true">
                      <i />
                      <i />
                      <i />
                    </span>
                  </div>
                  <div className={styles.mTop}>
                    <span className={styles.mRound}><FiChevronLeft /></span>
                    <strong>BKSTAR</strong>
                    <span className={styles.mRound}>
                      <FiShoppingBag />
                      <em>2</em>
                    </span>
                  </div>
                  <div className={styles.mSearch}>
                    <FiSearch /> Search shoes, bags
                  </div>
                  <div className={styles.mPromo}>
                    <img src={shoeShot} alt="" />
                    <div>
                      <small>New season</small>
                      <b>Up to 30% off</b>
                      <span>Shop now</span>
                    </div>
                  </div>
                  <div className={styles.mChips}>
                    <span className={styles.mChipOn}>All</span>
                    <span>Shoes</span>
                    <span>Bags</span>
                    <span>Dresses</span>
                  </div>
                  <p className={styles.mTitle}>Trending</p>
                  <div className={styles.mGrid}>
                    {[
                      { img: bagShot, name: 'Urban Backpack', price: 'Rs 6,450' },
                      { img: dressShot, name: 'Chiffon Dress', price: 'Rs 4,990' },
                    ].map((item) => (
                      <div key={item.name} className={styles.mCard}>
                        <img src={item.img} alt="" />
                        <small>{item.name}</small>
                        <div>
                          <b>{item.price}</b>
                          <span>+</span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className={styles.mTabbar} aria-hidden="true">
                    <span><FiHome /></span>
                    <span className={styles.mTabOn}><FiShoppingBag /></span>
                    <span><FiHeart /></span>
                    <span><FiUser /></span>
                  </div>
                </div>
              </div>
              <div className={`wp-glass ${styles.badge}`}>
                <b className="wp-accent">48h</b>
                <span>From brief to live site</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═════════════ SERVICES ═════════════ */}
      <section className="wp-section" id="web-services">
        <div className="wp-container">
          <SectionHead
            eyebrow="Our services"
            title={
              <>
                Comprehensive <span className="wp-grad">web solutions</span>
              </>
            }
            aside="Web solutions tailored for your business growth — from the first pixel to long-term care."
          />
          <div className={`${styles.grid} wp-rail`}>
            {services.map((s, i) => {
              const Icon = s.icon;
              return (
                <TiltCard key={s.title} className={styles.card} data-reveal style={{ '--delay': `${(i % 3) * 0.08}s` }}>
                  <div className={styles.cardTop}>
                    <span className={`wp-icon ${s.orange ? 'wp-icon--orange' : ''}`}>
                      <Icon />
                    </span>
                    <span className={styles.num}>0{i + 1}</span>
                  </div>
                  <h3>{s.title}</h3>
                  <p>{s.description}</p>
                  <ul className="wp-ticks">
                    {s.features.map((f) => (
                      <li key={f}>
                        <FiCheck /> {f}
                      </li>
                    ))}
                  </ul>
                </TiltCard>
              );
            })}
            <div className={`wp-glass ${styles.cardCta}`} data-reveal style={{ '--delay': '0.16s' }}>
              <h3>Not sure what you need?</h3>
              <p>Tell us about your business and we&apos;ll recommend the right package.</p>
              <button className="wp-btn wp-btn--primary" onClick={() => navigate('/contact')}>
                Talk to us <FiArrowRight />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ═════════════ DEMOS ═════════════ */}
      <DemoShowcase style={{ paddingTop: 0 }} />

      {/* ═════════════ CTA ═════════════ */}
      <section className="wp-section" style={{ paddingTop: 0 }}>
        <div className="wp-container">
          <div className="wp-cta wp-glass wp-glass--lg" data-reveal="zoom">
            <span className="wp-eyebrow">
              <i />
              Ready to start
            </span>
            <h2 className="wp-h2">
              Ready to start your <span className="wp-grad">project?</span>
            </h2>
            <p className="wp-lead" style={{ maxWidth: 600 }}>
              Let&apos;s create something amazing together. Get in touch and let&apos;s discuss how we can bring your
              vision to life.
            </p>
            <div className="wp-hero-actions" style={{ justifyContent: 'center', marginTop: 10 }}>
              <button className="wp-btn wp-btn--primary" onClick={start}>
                Get started today <FiArrowRight />
              </button>
              <button className="wp-btn" onClick={() => navigate('/portfolio')}>
                View portfolio
              </button>
            </div>
            <div className="wp-cta-guarantees">
              <span className="wp-chip"><FiZap /> 48-hour delivery</span>
              <span className="wp-chip"><FiClock /> 24/7 support</span>
              <span className="wp-chip"><FiStar /> 100% satisfaction</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default WebService;
