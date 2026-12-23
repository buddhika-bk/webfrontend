import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiArrowRight,
  FiCpu,
  FiEye,
  FiLinkedin,
  FiMail,
  FiMapPin,
  FiMessageCircle,
  FiMonitor,
  FiPenTool,
  FiPhone,
  FiShoppingCart,
  FiSmartphone,
  FiTarget,
} from 'react-icons/fi';
import { GlassBackdrop, GlassOrbs, SectionHead, TiltCard } from '../../components/glass/Glass';
import { useReveal } from '../../components/glass/motion';
import styles from './About.module.css';
import storyImage from '../../assets/story.jpeg';

const teamMembers = [
  {
    name: 'Buddhika Kaveeja',
    role: 'CTO & Lead Developer',
    description: 'Leading the technical vision and development of innovative digital solutions. Oversees the engineering team and ensures high-quality code.',
    image: '/images/team/buddhika-kaveeja.png',
    linkedin: 'https://www.linkedin.com/in/buddhika-kaveeja-955166296/',
  },
  {
    name: 'Ruchira Ransika',
    role: 'CEO',
    description: 'Owning the vision, revenue & cash flow while keeping the team aligned and closing the digital gap day to day operations, reviewing KPIs, pipeline health &delivery bottlenecks, for strategic performance.',
    image: '/images/team/ruchira-ransika.webp',
    linkedin: 'https://www.linkedin.com/in/ruchira-ransika-926a841b1/',
  },
  {
    name: 'Nelinka Adikari',
    role: 'General Manager',
    description: 'Coordinates business priorities, team communication and client relationships to keep projects and company goals aligned.',
    image: '/images/team/nelinka-adikari.png',
    linkedin: 'https://www.linkedin.com/in/nelinka-numaya-adikari-b59161296/',
  },
  { name: 'Mihin Malavige', role: 'Digital Marketing Head', description: 'Leads digital marketing strategy, campaign planning and brand communication to help clients reach and engage their audiences.', image: '/images/team/mihin-malavige.png' },
];

const services = [
  { title: 'Website Development', description: 'Custom websites and web applications with 48-hour delivery', icon: FiMonitor },
  { title: 'POS Systems', description: 'Offline and cloud-based POS for retail, restaurants and more', icon: FiShoppingCart, orange: true },
  { title: 'Concept Flyers & 3D Design', description: 'Film posters, concert posters and 3D designs', icon: FiPenTool },
  { title: 'Custom Software', description: 'Tailored software that streamlines your operations', icon: FiCpu, orange: true },
  { title: 'Mobile Applications', description: 'iOS & Android app development and deployment', icon: FiSmartphone },
];

const timeline = [
  { year: 2020, title: 'Company Founded', description: 'WebPoint established in Colombo, Sri Lanka' },
  { year: 2021, title: 'First 50 Projects', description: 'Successfully delivered 50+ projects' },
  { year: 2022, title: 'Team Expansion', description: 'Expanded to 15+ team members' },
  { year: 2023, title: 'International Clients', description: 'Started serving international clients' },
  { year: 2024, title: 'Award Recognition', description: 'Best Tech Startup Award 2024' },
  { year: 2025, title: 'New Office', description: 'Opening new headquarters in Malabe' },
];

const contacts = [
  { icon: FiPhone, title: 'Phone', value: '070-7312180', href: 'tel:+94707312180' },
  { icon: FiMessageCircle, title: 'WhatsApp', value: '070-6646255', href: 'https://wa.me/94706646255' },
  { icon: FiMail, title: 'Email', value: 'info@webpoint.lk', href: 'mailto:info@webpoint.lk' },
  { icon: FiMapPin, title: 'Location', value: 'Suncity Tower, Malabe, Colombo' },
];

const initials = (name) =>
  name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2);

const About = () => {
  const navigate = useNavigate();
  useReveal();

  return (
    <div className="wp">
      <GlassBackdrop />

      {/* ═════════════ HERO ═════════════ */}
      <section className="wp-hero">
        <GlassOrbs
          items={[
            { size: 150, left: '3%', top: '26%', depth: 36 },
            { size: 100, right: '4%', top: '18%', depth: -30, orange: true },
          ]}
        />
        <div className="wp-frame wp-glass wp-glass--lg">
          <div className="wp-frame-lines" aria-hidden="true" />
          <div className="wp-hero-grid">
            <div>
              <span className="wp-eyebrow" data-reveal>
                <i />
                Since 2020
              </span>
              <h1 className="wp-hero-title" data-reveal style={{ '--delay': '0.08s' }}>
                <span>About</span>
                <span className="wp-grad">WebPoint</span>
                <span>Sri Lanka.</span>
              </h1>
              <p className="wp-lead" data-reveal style={{ '--delay': '0.16s', maxWidth: 560 }}>
                For <strong style={{ color: '#fff' }}>6 years</strong> we&apos;ve been transforming businesses through
                innovative digital solutions. Based in Colombo, we&apos;ve helped{' '}
                <strong style={{ color: '#fff' }}>100+ clients</strong> reach their digital goals with modern
                technology and creative expertise.
              </p>
              <div className="wp-hero-actions" data-reveal style={{ '--delay': '0.24s' }}>
                <button className="wp-btn wp-btn--primary" onClick={() => navigate('/contact')}>
                  Work with us <FiArrowRight />
                </button>
                <button className="wp-btn" onClick={() => navigate('/service')}>
                  Our services
                </button>
              </div>
              <div className="wp-stats" data-reveal style={{ '--delay': '0.32s' }}>
                {[
                  ['6+', 'Years experience'],
                  ['100+', 'Projects delivered'],
                  ['20+', 'Team members'],
                  ['99.9%', 'Satisfaction'],
                ].map(([n, l]) => (
                  <div key={l} className="wp-stat">
                    <strong>{n}</strong>
                    <span>{l}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className={styles.heroVisual} data-reveal="right">
              <div className={`wp-glass ${styles.photo}`}>
                <img src={storyImage} alt="The WebPoint team at work" />
                <div className={styles.photoTag}>
                  <span>
                    <i /> Colombo · Sri Lanka
                  </span>
                </div>
              </div>
              <div className={`wp-glass ${styles.floatA}`}>
                <b>2020</b>
                <span>Founded in Colombo</span>
              </div>
              <div className={`wp-glass ${styles.floatB}`}>
                <b>100+</b>
                <span>Happy clients</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═════════════ STORY ═════════════ */}
      <section className="wp-section" id="story">
        <div className="wp-container">
          <SectionHead
            eyebrow="Our journey"
            title={
              <>
                Our <span className="wp-grad">story</span>
              </>
            }
            aside="From a small startup to a leading digital solutions provider in Sri Lanka."
          />
          <div className={styles.story}>
            <div className={styles.storyText} data-reveal="left">
              <h3>Building digital excellence since 2020</h3>
              <p>
                WebPoint was founded in 2020 with a vision to transform the digital landscape in Sri Lanka. What started
                as a small team of passionate developers has grown into a full-service digital agency with expertise
                across multiple domains.
              </p>
              <p>
                Over the past 6 years we&apos;ve worked with businesses of every size — from local startups to
                international corporations. Our approach combines technical expertise with creative innovation to
                deliver solutions that drive real business growth.
              </p>
            </div>
            <div className={styles.mv}>
              <TiltCard className={styles.mvCard} data-reveal="right">
                <span className="wp-icon wp-icon--orange">
                  <FiTarget />
                </span>
                <h4>Our mission</h4>
                <p>To empower businesses with innovative digital solutions that drive growth and success.</p>
              </TiltCard>
              <TiltCard className={styles.mvCard} data-reveal="right" style={{ '--delay': '0.1s' }}>
                <span className="wp-icon">
                  <FiEye />
                </span>
                <h4>Our vision</h4>
                <p>To be Sri Lanka&apos;s leading digital transformation partner for businesses worldwide.</p>
              </TiltCard>
            </div>
          </div>
        </div>
      </section>

      {/* ═════════════ TIMELINE ═════════════ */}
      <section className="wp-section" style={{ paddingTop: 0 }}>
        <div className="wp-container">
          <SectionHead
            align="center"
            eyebrow="Milestones"
            title={
              <>
                Our <span className="wp-grad">journey</span>
              </>
            }
          />
          <div className={styles.timeline}>
            <div className={styles.timelineRail} aria-hidden="true" />
            {timeline.map((item, i) => (
              <div
                key={item.year}
                className={styles.tlItem}
                data-reveal={i % 2 ? 'right' : 'left'}
                style={{ '--delay': `${(i % 2) * 0.08}s` }}
              >
                <span className={styles.tlDot} aria-hidden="true" />
                <TiltCard className={styles.tlCard} max={6}>
                  <span className={styles.tlYear}>{item.year}</span>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </TiltCard>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═════════════ SERVICES ═════════════ */}
      <section className="wp-section" style={{ paddingTop: 0 }}>
        <div className="wp-container">
          <SectionHead
            eyebrow="What we do"
            title={
              <>
                Our <span className="wp-grad">services</span>
              </>
            }
            aside="Comprehensive digital solutions tailored to your business needs."
          />
          <div className={`${styles.services} wp-rail wp-rail--narrow`}>
            {services.map((s, i) => {
              const Icon = s.icon;
              return (
                <TiltCard
                  key={s.title}
                  className={styles.service}
                  data-reveal
                  style={{ '--delay': `${i * 0.07}s` }}
                  onClick={() => navigate('/service')}
                  role="link"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && navigate('/service')}
                >
                  <span className={`wp-icon ${s.orange ? 'wp-icon--orange' : ''}`}>
                    <Icon />
                  </span>
                  <h3>{s.title}</h3>
                  <p>{s.description}</p>
                </TiltCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═════════════ TEAM ═════════════ */}
      <section id="team" className="wp-section" style={{ paddingTop: 0 }} aria-label="Our team">
        <div className="wp-container">
          <SectionHead
            align="center"
            eyebrow="Meet our team"
            title={
              <>
                Our <span className="wp-grad">experts</span>
              </>
            }
            lead="Dedicated professionals committed to your success."
          />
          <div className={`${styles.team} wp-rail wp-rail--narrow`}>
            {teamMembers.map((m, i) => (
              <TiltCard key={m.name} className={styles.member} data-reveal style={{ '--delay': `${i * 0.08}s` }}>
                <div className={`${styles.avatar} ${i % 2 ? styles.avatarAlt : ''}`}>
                  {m.image ? <img src={m.image} alt={m.name} width="120" height="120" loading="lazy" /> : initials(m.name)}
                </div>
                <h3>{m.name}</h3>
                <p className={styles.role}>{m.role}</p>
                <p className={styles.memberDesc}>{m.description}</p>
                {m.linkedin && (
                  <a href={m.linkedin} target="_blank" rel="noopener noreferrer" className={styles.memberLink}>
                    <FiLinkedin /> LinkedIn
                  </a>
                )}
              </TiltCard>
            ))}
          </div>
        </div>
      </section>

      {/* ═════════════ CONTACT ═════════════ */}
      <section className="wp-section" style={{ paddingTop: 0 }}>
        <div className="wp-container">
          <div className={`wp-glass wp-glass--lg ${styles.contact}`} data-reveal="zoom">
            <div className={styles.contactCopy}>
              <span className="wp-eyebrow">
                <i />
                Get in touch
              </span>
              <h2 className="wp-h2">
                Let&apos;s build something <span className="wp-grad">amazing</span> together
              </h2>
              <p className="wp-lead">
                Ready to take your business to the next level? Contact us today for a free consultation.
              </p>
              <div className={styles.contactGrid}>
                {contacts.map(({ icon: Icon, title, value, href }) => {
                  const Tag = href ? 'a' : 'div';
                  return (
                    <Tag
                      key={title}
                      className={styles.contactItem}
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
              <div className="wp-hero-actions" style={{ marginTop: 8 }}>
                <button className="wp-btn wp-btn--primary" onClick={() => navigate('/contact')}>
                  Contact us now <FiArrowRight />
                </button>
                <a className="wp-btn" href="https://wa.me/94721202070" target="_blank" rel="noopener noreferrer">
                  <FiMessageCircle /> Message on WhatsApp
                </a>
              </div>
            </div>
            <div className={styles.map}>
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15825.006627732612!2d80.00440334515252!3d7.091541294807006!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ae2fbe433c1c2db%3A0x363c2a6f4d5e7778!2sMalabe%2C%20Sri%20Lanka!5e0!3m2!1sen!2s!4v1706181234567!5m2!1sen!2s"
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Google Maps - WebPoint Location"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
