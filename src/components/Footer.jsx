import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FiArrowUp, FiArrowUpRight, FiMail, FiMapPin, FiPhone } from 'react-icons/fi';
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaTiktok, FaWhatsapp } from 'react-icons/fa';
import styles from './Footer.module.css';

const socials = [
  { href: 'https://facebook.com/webpointLanka', label: 'Facebook', icon: FaFacebookF },
  { href: 'https://www.instagram.com/webpoint_lanka_pvt_ltd', label: 'Instagram', icon: FaInstagram },
  { href: 'https://www.linkedin.com/company/webpoint-sl/', label: 'LinkedIn', icon: FaLinkedinIn },
  { href: 'https://www.tiktok.com/@webpoint_lanka', label: 'TikTok', icon: FaTiktok },
  { href: 'https://wa.me/+94706646255', label: 'WhatsApp', icon: FaWhatsapp },
];

const columns = [
  {
    title: 'Services',
    links: [
      ['Website Development', '/webservice'],
      ['POS System', '/pos-system'],
      ['Software Solutions', '/systems'],
      ['Digital Marketing', '/digital-solution'],
    ],
  },
  {
    title: 'Products',
    links: [
      ['Mint POS', '/mint-pos'],
      ['SalonFlow', '/salonflow'],
      ['RestoMaster', '/restomaster'],
      ['ERP System', '/service#webpoint-systems'],
      ['LMS System', '/service#webpoint-systems'],
    ],
  },
  {
    title: 'Company',
    links: [
      ['Home', '/home'],
      ['Services', '/service'],
      ['About', '/about'],
      ['Contact', '/contact'],
    ],
  },
];

function Footer() {
  const navigate = useNavigate();
  const go = (path) => (e) => {
    e.preventDefault();
    navigate(path);
  };

  return (
    <footer className={styles.footer}>
      <div className={styles.glow} aria-hidden="true" />
      <div className={styles.inner}>
        <div className={styles.top}>
          <div className={styles.brand}>
            <a href="/home" onClick={go('/home')} className={styles.logo} aria-label="WebPoint.lk home">
              <span>
                WebPoint<em>.lk</em>
              </span>
            </a>
            <p>Professional web design, POS systems and custom software for Sri Lankan businesses.</p>
            <div className={styles.socials}>
              {socials.map(({ href, label, icon: Icon }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}>
                  <Icon />
                </a>
              ))}
            </div>
          </div>

          {columns.map((col) => (
            <nav key={col.title} className={styles.col} aria-label={col.title}>
              <h4>{col.title}</h4>
              <ul>
                {col.links.map(([label, path]) => (
                  <li key={label}>
                    <a href={path} onClick={go(path)}>
                      {label}
                      <FiArrowUpRight />
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div className={styles.col}>
            <h4>Contact</h4>
            <ul className={styles.contact}>
              <li>
                <FiMapPin /> Suncity Tower, Malabe, Colombo.
              </li>
              <li>
                <FiPhone /> <a href="tel:+94707312180">+94 70 731 2180</a>
              </li>
              <li>
                <FiMail /> <a href="mailto:info@webpoint.lk">info@webpoint.lk</a>
              </li>
            </ul>
          </div>
        </div>

        <div className={styles.word} aria-hidden="true">
          WebPoint<span>.lk</span>
        </div>

        <div className={styles.bottom}>
          <p>&copy; {new Date().getFullYear()} WebPoint.lk. All rights reserved.</p>
          <div className={styles.legal}>
            <a href="/privacy" onClick={go('/privacy')}>Privacy Policy</a>
            <a href="/terms" onClick={go('/terms')}>Terms of Service</a>
            <button
              className={styles.toTop}
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              aria-label="Back to top"
            >
              <FiArrowUp />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
