import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiArrowRight,
  FiCheckCircle,
  FiClock,
  FiCpu,
  FiMail,
  FiMapPin,
  FiMessageCircle,
  FiMonitor,
  FiPenTool,
  FiPhone,
  FiShoppingCart,
  FiSmartphone,
  FiStar,
  FiZap,
} from 'react-icons/fi';
import { GlassBackdrop, GlassOrbs, SectionHead } from '../../components/glass/Glass';
import { useReveal } from '../../components/glass/motion';
import styles from './Contact.module.css';

const contactMethods = [
  { icon: FiPhone, title: 'Phone', value: '070-7312180 / 071-6646377', href: 'tel:+94707312180' },
  { icon: FiMessageCircle, title: 'WhatsApp', value: '072-1202070 / 070-6646255', href: 'https://wa.me/94716646255' },
  { icon: FiMail, title: 'Email', value: 'info@webpoint.lk', href: 'mailto:info@webpoint.lk' },
  { icon: FiMapPin, title: 'Location', value: 'Suncity Tower, Malabe, Colombo.' },
];

const interests = [
  { name: 'Web Development', icon: FiMonitor },
  { name: 'POS Systems', icon: FiShoppingCart },
  { name: '3D & Flyer Design', icon: FiPenTool },
  { name: 'Custom Software', icon: FiCpu },
  { name: 'Mobile Apps', icon: FiSmartphone },
];

const hours = [
  ['Mon – Fri', '9:00 AM – 6:00 PM'],
  ['Saturday', '9:00 AM – 1:00 PM'],
  ['Sunday', 'Closed'],
];

const emptyForm = { name: '', email: '', phone: '', subject: '', message: '' };

const Contact = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState(emptyForm);
  const [selected, setSelected] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);
  useReveal();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const toggleInterest = (name) =>
    setSelected((prev) => (prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]));

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitStatus('success');
      setFormData(emptyForm);
      setSelected([]);
      setTimeout(() => setSubmitStatus(null), 5000);
    }, 1500);
  };

  return (
    <div className="wp">
      <GlassBackdrop />

      {/* ═════════════ HERO ═════════════ */}
      <section className="wp-hero">
        <GlassOrbs
          items={[
            { size: 150, left: '3%', top: '28%', depth: 34 },
            { size: 100, right: '6%', top: '14%', depth: -30, orange: true },
          ]}
        />
        <div className="wp-frame wp-glass wp-glass--lg">
          <div className="wp-frame-lines" aria-hidden="true" />
          <div className="wp-hero-grid">
            <div>
              <span className="wp-eyebrow" data-reveal>
                <i />
                Get in touch
              </span>
              <h1 className="wp-hero-title" data-reveal style={{ '--delay': '0.08s' }}>
                <span>Let&apos;s build</span>
                <span className="wp-grad">something amazing</span>
                <span>together.</span>
              </h1>
              <p className="wp-lead" data-reveal style={{ '--delay': '0.16s', maxWidth: 540 }}>
                Ready to transform your digital presence? Contact us today for a free consultation and let&apos;s
                discuss how we can help your business grow.
              </p>
              <div className="wp-hero-actions" data-reveal style={{ '--delay': '0.24s' }}>
                <a className="wp-btn wp-btn--primary" href="tel:+94716646377">
                  <FiPhone /> Call 071-6646377
                </a>
                <button
                  className="wp-btn"
                  onClick={() => document.getElementById('message')?.scrollIntoView({ behavior: 'smooth' })}
                >
                  Send a message
                </button>
              </div>
              <div className="wp-stats" data-reveal style={{ '--delay': '0.32s' }}>
                {[
                  ['24hr', 'Response time'],
                  ['Free', 'Consultation'],
                  ['99.9%', 'Satisfaction'],
                ].map(([n, l]) => (
                  <div key={l} className="wp-stat">
                    <strong>{n}</strong>
                    <span>{l}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="wp-float-stack" data-reveal="right">
              <div className="wp-float-card wp-list-card wp-glass">
                <header>
                  <i />
                  <i />
                  <i />
                  Contact us
                </header>
                {contactMethods.map(({ icon: Icon, title, value, href }, i) => {
                  const Tag = href ? 'a' : 'div';
                  return (
                    <Tag
                      key={title}
                      className={`wp-list-row ${styles.heroRow}`}
                      {...(href ? { href, target: href.startsWith('http') ? '_blank' : undefined, rel: 'noopener noreferrer' } : {})}
                    >
                      <span className={`wp-icon ${i % 2 ? 'wp-icon--orange' : ''}`}>
                        <Icon />
                      </span>
                      <span>
                        <strong>{title}</strong>
                        <small>{value}</small>
                      </span>
                    </Tag>
                  );
                })}
              </div>
              <div className="wp-float-card wp-mini-card wp-mini-a wp-glass">
                <b className="wp-accent">24h</b>
                <span>Average reply</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═════════════ FORM + INFO ═════════════ */}
      <section className="wp-section" id="message">
        <div className="wp-container">
          <div className={styles.layout}>
            <div className={`wp-glass wp-glass--lg ${styles.formCard}`} data-reveal="left">
              <SectionHead
                eyebrow="Send message"
                title={
                  <>
                    Get a <span className="wp-grad">free quote</span>
                  </>
                }
                lead="Fill out the form and we'll get back to you within 24 hours."
              />

              <form className={styles.form} onSubmit={handleSubmit}>
                {submitStatus === 'success' && (
                  <div className={styles.success} role="status">
                    <FiCheckCircle /> Thank you! Your message has been sent. We&apos;ll contact you soon.
                  </div>
                )}

                <div className={styles.row}>
                  <div className="wp-field">
                    <label htmlFor="name">Full name *</label>
                    <input className="wp-input" id="name" name="name" value={formData.name} onChange={handleChange} placeholder="Your full name" required />
                  </div>
                  <div className="wp-field">
                    <label htmlFor="email">Email address *</label>
                    <input className="wp-input" type="email" id="email" name="email" value={formData.email} onChange={handleChange} placeholder="you@company.com" required />
                  </div>
                </div>

                <div className={styles.row}>
                  <div className="wp-field">
                    <label htmlFor="phone">Phone number</label>
                    <input className="wp-input" type="tel" id="phone" name="phone" value={formData.phone} onChange={handleChange} placeholder="07X XXX XXXX" />
                  </div>
                  <div className="wp-field">
                    <label htmlFor="subject">Subject *</label>
                    <input className="wp-input" id="subject" name="subject" value={formData.subject} onChange={handleChange} placeholder="What is this regarding?" required />
                  </div>
                </div>

                <div className="wp-field">
                  <label htmlFor="message-text">Your message *</label>
                  <textarea
                    className="wp-input"
                    id="message-text"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Tell us about your project or inquiry…"
                    rows="6"
                    required
                  />
                </div>

                <fieldset className={styles.interests}>
                  <legend>Interested in</legend>
                  <div>
                    {interests.map(({ name, icon: Icon }) => {
                      const on = selected.includes(name);
                      return (
                        <button
                          type="button"
                          key={name}
                          className={on ? styles.interestOn : ''}
                          aria-pressed={on}
                          onClick={() => toggleInterest(name)}
                        >
                          <Icon /> {name}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <button type="submit" className="wp-btn wp-btn--primary wp-btn--block" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <span className={styles.spinner} /> Sending…
                    </>
                  ) : (
                    <>
                      Send message <FiArrowRight />
                    </>
                  )}
                </button>
              </form>
            </div>

            <aside className={styles.info} data-reveal="right">
              <div className={`wp-glass ${styles.infoCard}`}>
                <span className="wp-eyebrow">
                  <i />
                  Contact details
                </span>
                <h3>How to reach us</h3>
                <p>Choose your preferred way to talk.</p>
                <div className={styles.methods}>
                  {contactMethods.map(({ icon: Icon, title, value, href }) => {
                    const Tag = href ? 'a' : 'div';
                    return (
                      <Tag
                        key={title}
                        className={styles.method}
                        {...(href ? { href, target: href.startsWith('http') ? '_blank' : undefined, rel: 'noopener noreferrer' } : {})}
                      >
                        <Icon />
                        <div>
                          <small>{title}</small>
                          <strong>{value}</strong>
                        </div>
                      </Tag>
                    );
                  })}
                </div>
              </div>

              <div className={`wp-glass ${styles.infoCard}`}>
                <h4 className={styles.hoursTitle}>
                  <FiClock /> Office hours
                </h4>
                {hours.map(([d, h]) => (
                  <div key={d} className={styles.hour}>
                    <span>{d}</span>
                    <span>{h}</span>
                  </div>
                ))}
                <div className={styles.quick}>
                  <a className="wp-btn wp-btn--sm" href="https://wa.me/94716646255" target="_blank" rel="noopener noreferrer">
                    <FiMessageCircle /> WhatsApp
                  </a>
                  <a className="wp-btn wp-btn--sm wp-btn--blue" href="tel:+94707312180">
                    <FiPhone /> Call now
                  </a>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* ═════════════ MAP ═════════════ */}
      <section className="wp-section" style={{ paddingTop: 0 }}>
        <div className="wp-container">
          <SectionHead
            align="center"
            eyebrow="Find us"
            title={
              <>
                Our <span className="wp-grad">location</span>
              </>
            }
          />
          <div className={`wp-glass wp-glass--lg ${styles.map}`} data-reveal="zoom">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15825.006627732612!2d80.00440334515252!3d7.091541294807006!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ae2fbe433c1c2db%3A0x363c2a6f4d5e7778!2sMalabe%2C%20Sri%20Lanka!5e0!3m2!1sen!2s!4v1706181234567!5m2!1sen!2s"
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Google Maps - WebPoint Location"
            />
            <div className={`wp-glass ${styles.mapTag}`}>
              <FiMapPin />
              <div>
                <strong>WebPoint.lk</strong>
                <small>Suncity Tower, Malabe, Colombo</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═════════════ CTA ═════════════ */}
      <section className="wp-section" style={{ paddingTop: 0 }}>
        <div className="wp-container">
          <div className="wp-cta wp-glass wp-glass--lg" data-reveal="zoom">
            <span className="wp-eyebrow">
              <i />
              Start your journey
            </span>
            <h2 className="wp-h2">
              Ready to transform your <span className="wp-grad">business?</span>
            </h2>
            <p className="wp-lead" style={{ maxWidth: 560 }}>
              Don&apos;t wait to transform your business. Contact us now and let&apos;s create something extraordinary
              together.
            </p>
            <div className="wp-hero-actions" style={{ justifyContent: 'center', marginTop: 10 }}>
              <button className="wp-btn wp-btn--primary" onClick={() => navigate('/service')}>
                View our services <FiArrowRight />
              </button>
              <a className="wp-btn" href="tel:+94707312180">
                <FiPhone /> Call 070-7312180
              </a>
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

export default Contact;
