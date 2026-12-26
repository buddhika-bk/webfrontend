// components/Header.jsx
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  FiArrowUpRight,
  FiCalendar,
  FiGrid,
  FiHome,
  FiInfo,
  FiLogOut,
  FiMessageCircle,
  FiMoreHorizontal,
  FiPhone,
  FiX,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import SystemLogo from './SystemLogo';
import UserAvatar from './glass/UserAvatar';
import './Header.css';

const NAV = [
  { label: 'Home', path: '/home', icon: FiHome },
  { label: 'Services', path: '/service', icon: FiGrid },
  { label: 'About', path: '/about', icon: FiInfo },
  { label: 'Contact', path: '/contact', icon: FiMessageCircle },
];

// extra destinations shown in the mobile "More" sheet
const MORE = [
  { label: 'Business Systems', path: '/systems', hint: '17 industries' },
  { label: 'Web Development', path: '/webservice', hint: 'Websites & demos' },
  { label: 'Digital Marketing', path: '/digital-solution', hint: 'Creative & ads' },
  { label: 'POS Systems', path: '/pos-system', hint: 'Offline & cloud' },
  { label: 'Mint POS', path: '/mint-pos', logo: 'mint-pos', hint: 'Retail product' },
  { label: 'SalonFlow', path: '/salonflow', logo: 'salonflow', hint: 'Salon product' },
  { label: 'RestoMaster', path: '/restomaster', logo: 'restomaster', hint: 'Restaurant product' },
  { label: 'Webpoint One', path: '/webpoint-one', logo: 'webpoint-one', hint: 'ERP product' },
  { label: 'LMS System', path: '/webpoint-lms', logo: 'webpoint-lms', hint: 'School product' },
];

function Header() {
  const [sheet, setSheet] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [pill, setPill] = useState({ left: 0, width: 0, visible: false });
  const navRef = useRef(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { user, logout, isAuthenticated } = useAuth();

  // service sub-pages light up the Services tab
  const SERVICE_PAGES = ['/pos-system', '/systems', '/webservice', '/digital-solution', '/mint-pos', '/salonflow', '/restomaster'];
  const navPath = SERVICE_PAGES.some((p) => pathname.startsWith(p)) ? '/service' : pathname;
  const activeIndex = NAV.findIndex((n) => navPath.startsWith(n.path));
  const isDemo = pathname.toLowerCase().startsWith("/demo");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setSheet(false), [pathname]);

  // lock page scroll while the sheet is open; Esc closes it
  useEffect(() => {
    if (!sheet) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => e.key === 'Escape' && setSheet(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [sheet]);

  // slide the glass indicator under the active desktop link
  const movePill = (index) => {
    const nav = navRef.current;
    const link = nav?.querySelectorAll('a')[index];
    if (!nav || !link) {
      setPill((p) => ({ ...p, visible: false }));
      return;
    }
    setPill({ left: link.offsetLeft, width: link.offsetWidth, visible: true });
  };

  useLayoutEffect(() => {
    movePill(activeIndex);
    const onResize = () => movePill(activeIndex);
    window.addEventListener('resize', onResize);
    document.fonts?.ready.then(onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [activeIndex]);

  const go = (path) => (e) => {
    e?.preventDefault();
    navigate(path);
    setSheet(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/home');
    setSheet(false);
  };

  const handleDashboard = () => {
    if (user?.userType === 'personal') navigate('/personal/dashboard');
    else if (user?.userType === 'business') navigate('/business/dashboard');
    else if (user?.userType === 'admin' || user?.userType === 'staff') navigate('/admin/dashboard');
    setSheet(false);
  };

  const getDisplayName = () => {
    if (user?.userType === 'personal') {
      const first = user?.personalDetails?.firstName || '';
      const last = user?.personalDetails?.lastName || '';
      return `${first} ${last}`.trim() || user?.email || 'User';
    }
    if (user?.userType === 'business') {
      return user?.businessDetails?.companyName || user?.email || 'Business';
    }
    if (user?.userType === 'staff') return user?.staffDetails?.fullName || user?.email || 'Staff';
    return user?.email || 'Admin';
  };

  const typeLabel =
    user?.userType === 'personal' ? 'Personal' : user?.userType === 'business' ? 'Business' : user?.userType === 'staff' ? 'Team' : 'Admin';
  const initial = getDisplayName().charAt(0).toUpperCase();

  return (
    <>
      <header className={`main-header wph ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="wph-bar">
          <a href="/home" className="wph-logo" onClick={go('/home')} aria-label="WebPoint.lk home">
            <span className="wph-word">
              WebPoint<em>.lk</em>
            </span>
          </a>

          {/* desktop pill nav */}
          <nav className="wph-nav" ref={navRef} aria-label="Main" onMouseLeave={() => movePill(activeIndex)}>
            <span
              className="wph-pill"
              style={{ transform: `translateX(${pill.left}px)`, width: pill.width, opacity: pill.visible ? 1 : 0 }}
              aria-hidden="true"
            />
            {NAV.map((item, i) => (
              <a
                key={item.path}
                href={item.path}
                onClick={go(item.path)}
                onMouseEnter={() => movePill(i)}
                className={i === activeIndex ? 'is-active' : ''}
                aria-current={i === activeIndex ? 'page' : undefined}
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* desktop actions */}
          <div className="wph-actions">
            {!isAuthenticated ? (
              <a href="/contact" className="wph-cta" onClick={go('/contact')}>
                <i aria-hidden="true" />
                Book a Demo
                <FiArrowUpRight />
              </a>
            ) : (
              <>
                <button className="wph-user" onClick={handleDashboard} title="Go to dashboard">
                  <UserAvatar user={user} className="wph-avatar" fallback={initial} />
                  <span className="wph-user-info">
                    <strong>{getDisplayName()}</strong>
                    <small>{typeLabel}</small>
                  </span>
                </button>
                <button className="wph-logout" onClick={handleLogout} aria-label="Log out" title="Log out">
                  <FiLogOut />
                </button>
              </>
            )}
          </div>

          {/* mobile actions: round icon buttons, iOS style */}
          <div className="wph-m-actions">
            <a href="tel:+94707312180" className="wph-round" aria-label="Call WebPoint">
              <FiPhone />
            </a>
            {isAuthenticated ? (
              <UserAvatar as="button" user={user} className="wph-round wph-round--avatar" fallback={initial} onClick={handleDashboard} aria-label="Go to dashboard" />
            ) : (
              <a href="/contact" className="wph-round wph-round--accent" onClick={go('/contact')} aria-label="Book a demo">
                <FiCalendar />
              </a>
            )}
          </div>
        </div>
      </header>

      {/* ── mobile floating tab bar (not on client demo sites) ── */}
      {!isDemo && (
      <nav className="wph-tabbar" aria-label="Mobile">
        {NAV.map((item, i) => {
          const Icon = item.icon;
          const active = i === activeIndex && !sheet;
          return (
            <a
              key={item.path}
              href={item.path}
              onClick={go(item.path)}
              className={active ? 'is-active' : ''}
              aria-label={item.label}
              aria-current={active ? 'page' : undefined}
            >
              <span className="wph-tab-icon">
                <Icon />
              </span>
              <span className="wph-tab-label">{item.label}</span>
            </a>
          );
        })}
        <button
          type="button"
          className={sheet ? 'is-active' : ''}
          onClick={() => setSheet((v) => !v)}
          aria-label={sheet ? 'Close menu' : 'More'}
          aria-expanded={sheet}
        >
          <span className="wph-tab-icon">{sheet ? <FiX /> : <FiMoreHorizontal />}</span>
          <span className="wph-tab-label">More</span>
        </button>
      </nav>
      )}

      {/* ── mobile bottom sheet ── */}
      <div className={`wph-sheet-backdrop ${sheet ? 'is-open' : ''}`} onClick={() => setSheet(false)} aria-hidden="true" />
      <div className={`wph-sheet ${sheet ? 'is-open' : ''}`} role="dialog" aria-modal="true" aria-label="More pages" aria-hidden={!sheet}>
        <span className="wph-grabber" aria-hidden="true" />
        <div className="wph-sheet-head">
          <span className="wph-word">
            WebPoint<em>.lk</em>
          </span>
          <button className="wph-round" onClick={() => setSheet(false)} aria-label="Close">
            <FiX />
          </button>
        </div>

        {isAuthenticated && (
          <button className="wph-sheet-user" onClick={handleDashboard}>
            <UserAvatar user={user} className="wph-avatar" fallback={initial} />
            <span>
              <strong>{getDisplayName()}</strong>
              <small>{typeLabel} · Open dashboard</small>
            </span>
            <FiArrowUpRight />
          </button>
        )}

        <p className="wph-sheet-label">Explore</p>
        <div className="wph-sheet-grid">
          {MORE.map((m) => (
            <a key={m.path} href={m.path} onClick={go(m.path)} className={pathname.startsWith(m.path) ? 'is-active' : ''}>
              <strong>{m.logo && <SystemLogo id={m.logo} size={24} />}{m.label}</strong>
              <small>{m.hint}</small>
            </a>
          ))}
        </div>

        <div className="wph-sheet-actions">
          <a href="/contact" className="wph-sheet-cta" onClick={go('/contact')}>
            Book a Demo <FiArrowUpRight />
          </a>
          {isAuthenticated ? (
            <button className="wph-sheet-ghost" onClick={handleLogout}>
              <FiLogOut /> Logout
            </button>
          ) : (
            <a href="https://wa.me/94721202070" target="_blank" rel="noopener noreferrer" className="wph-sheet-ghost">
              <FiMessageCircle /> WhatsApp
            </a>
          )}
        </div>
      </div>
    </>
  );
}

export default Header;
