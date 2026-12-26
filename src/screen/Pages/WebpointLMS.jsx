import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowUpRight, FiCheck, FiChevronDown, FiDownload, FiMenu, FiX } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import LmsWorkspace from './LmsWorkspace';
import { faqs, functions, roles, safeguards, steps } from './lmsContent';
import { whatsappUrl } from './mintPosContent';
import UsdHint from '../../components/UsdHint';
import './WebpointLMS.css';

const GUIDE = '/documents/lms-system-guide.pdf';
const ORDER = '/order?product=webpoint-lms';
const NAV = [['Who it’s for', '#roles'], ['How it works', '#process'], ['Try the demo', '#preview'], ['Functions', '#functions'], ['Guide', '#system-document'], ['Pricing', '#pricing']];

const Brand = () => (
  <><img src="/images/lms-system/mark.webp" alt="" width="42" height="39" /><span><b>LMS System</b><small>Powered by WebPoint.lk</small></span></>
);

/** The three page edges of the book, used wherever one part of the story ends. */
const Ribbon = () => (
  <svg className="lm-ribbon" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
    {['g', 'y', 'r'].map((c, i) => <path key={c} className={c} pathLength="1" d={`M-10 ${84 + i * 9} C 260 ${20 + i * 9}, 470 ${118 + i * 7}, 760 ${66 + i * 9} S 1230 ${8 + i * 9}, 1450 ${52 + i * 9}`} />)}
  </svg>
);

/** One role at a time: what that person can do, beside their real screens. */
function Roles() {
  const [active, setActive] = useState('office');
  const [screen, setScreen] = useState(0);
  const tabs = useRef([]);
  const role = roles.find((r) => r.key === active);
  const [name, src] = role.shots[screen];
  const pick = (key) => { setActive(key); setScreen(0); };
  const onKey = (e, i) => {
    const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: roles.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const n = (to + roles.length) % roles.length;
    pick(roles[n].key);
    tabs.current[n]?.focus();
  };
  return (
    <div className="lm-roles" data-role={active}>
      <div className="lm-tabs" role="tablist" aria-label="People who use the system">
        {roles.map(({ key, name: label, icon: Icon }, i) => (
          <button key={key} role="tab" id={`lm-tab-${key}`} aria-selected={active === key} aria-controls="lm-role-panel" tabIndex={active === key ? 0 : -1}
            data-role={key} ref={(el) => { tabs.current[i] = el; }} onClick={() => pick(key)} onKeyDown={(e) => onKey(e, i)}><Icon />{label}</button>
        ))}
      </div>
      <div className="lm-panel" role="tabpanel" id="lm-role-panel" aria-labelledby={`lm-tab-${active}`}>
        <div className="lm-panel-copy">
          <h3>{role.line}</h3>
          <ul>{role.can.map((x) => <li key={x}><FiCheck />{x}</li>)}</ul>
        </div>
        <figure>
          <a href={src} target="_blank" rel="noopener noreferrer" aria-label={`Open the ${name} screen full size`}>
            <img key={src} src={src} alt={`${role.name} view: ${name}`} width="1915" height="960" loading="lazy" />
          </a>
          {role.shots.length > 1 && <figcaption>{role.shots.map(([label], i) => <button key={label} aria-pressed={i === screen} onClick={() => setScreen(i)}>{label}</button>)}</figcaption>}
        </figure>
      </div>
    </div>
  );
}

export default function WebpointLMS() {
  const [menu, setMenu] = useState(false);
  const demo = whatsappUrl('Hi WebPoint.lk, I would like a demo of LMS System for my school or classes. Please share pricing, student and teacher limits, setup, training and support.');
  useEffect(() => {
    const previous = document.title;
    document.title = 'LMS System: lessons, tests, marks and attendance for schools | WebPoint.lk';
    return () => { document.title = previous; };
  }, []);

  return (
    <div id="webpoint-lms-page" data-lms-page>
      <a className="lm-skip" href="#lms-main">Skip to content</a>
      <header className="lm-head">
        <div className="lm-wrap">
          <Link className="lm-brand" to="/webpoint-lms" aria-label="LMS System home"><Brand /></Link>
          <nav className="lm-nav" aria-label="LMS System">{NAV.map(([label, url]) => <a key={url} href={url}>{label}</a>)}</nav>
          <Link className="lm-btn lm-btn-go" to={ORDER}>Start free trial</Link>
          <button className="lm-menu" aria-label={menu ? 'Close menu' : 'Open menu'} aria-expanded={menu} aria-controls="lm-mobile" onClick={() => setMenu(!menu)}>{menu ? <FiX /> : <FiMenu />}</button>
        </div>
        {menu && <nav id="lm-mobile" className="lm-mobile" aria-label="LMS System menu">{NAV.map(([label, url]) => <a key={url} href={url} onClick={() => setMenu(false)}>{label}</a>)}</nav>}
      </header>

      <main id="lms-main">
        <section className="lm-hero">
          <div className="lm-wrap lm-hero-grid">
            <div>
              <h1>Every lesson, one page away.</h1>
              <p>LMS System keeps lessons, tests, marks, attendance and messages together, for the school office, teachers, students and parents. It opens in a web browser, on a computer or a phone.</p>
              <div className="lm-actions">
                <Link className="lm-btn lm-btn-go" to={ORDER}>Start 14-day free trial</Link>
                <a className="lm-btn lm-btn-line" href="#preview">Try the demo</a>
              </div>
            </div>
            <img className="lm-book" src="/images/lms-system/book.webp" alt="An open book with green, red and yellow pages" width="1500" height="1060" />
          </div>
          <Ribbon />
          <div className="lm-wrap"><img className="lm-shot" src="/images/lms-system/dashboard.webp" alt="Student dashboard with progress rings, lessons completed and work coming up" width="1915" height="967" /></div>
        </section>

        <section id="roles" className="lm-sec lm-wrap">
          <h2>One place for the whole school</h2>
          <p className="lm-lead">Everyone uses the same sign-in page. The system then opens the right dashboard, with only the pages meant for that person.</p>
          <Roles />
        </section>

        <section id="process" className="lm-sec lm-process">
          <div className="lm-wrap">
            <h2>From an empty school to a full report</h2>
            <p className="lm-lead">Each step makes the next one possible. Steps 1 and 2 are mostly done once a year. Steps 3 to 8 repeat for every unit.</p>
            <ol>{steps.map(([title, text, who, tone], i) => <li key={title} data-role={tone}><b>{i + 1}</b><h3>{title}</h3><p>{text}</p><span>{who}</span></li>)}</ol>
          </div>
        </section>

        <section id="preview" className="lm-sec lm-wrap">
          <h2>Hand it in. Mark it. See it arrive.</h2>
          <p className="lm-lead">Use the sample school as four different people. Take the test as the student, release the mark as the teacher, then open the parent’s view to see it there.</p>
          <LmsWorkspace />
        </section>

        <section id="functions" className="lm-sec lm-wrap">
          <h2>What it can do</h2>
          <dl className="lm-functions">{functions.map(([Icon, title, text]) => <div key={title}><dt><Icon />{title}</dt><dd>{text}</dd></div>)}</dl>
        </section>

        <section className="lm-safe" aria-labelledby="lm-safe-title">
          <div className="lm-wrap">
            <div><h2 id="lm-safe-title">Marks and records stay where they belong</h2><p>The office decides what each role may do, and can open the audit log to see who changed what, and when.</p></div>
            <ul>{safeguards.map(([Icon, title, text]) => <li key={title}><Icon /><h3>{title}</h3><p>{text}</p></li>)}</ul>
          </div>
        </section>

        <section id="system-document" className="lm-sec lm-wrap lm-guide">
          <a href={GUIDE} target="_blank" rel="noopener noreferrer" aria-label="Open the LMS System guide"><img src="/documents/lms-system-guide.jpg" alt="Guide cover: How your school runs on one system" width="1100" height="777" loading="lazy" /></a>
          <div>
            <h2>Read the full guide</h2>
            <p>A short guide to every function: what it does, where to find it and how to use it. It has a part for the office, teachers, students and parents.</p>
            <small>PDF, 18 pages, 5.4 MB</small>
            <div className="lm-actions">
              <a className="lm-btn lm-btn-go" href={GUIDE} target="_blank" rel="noopener noreferrer">Open the guide</a>
              <a className="lm-btn lm-btn-line" href={GUIDE} download="LMS-System-Guide.pdf"><FiDownload />Download PDF</a>
            </div>
          </div>
        </section>

        <section id="pricing" className="lm-sec lm-wrap lm-price">
          <div>
            <h2>Start with 14 days free</h2>
            <p>Try it with your own classes first. We confirm the final price with you, based on your students, teachers, setup and training.</p>
            <a className="lm-wa" href={demo} target="_blank" rel="noopener noreferrer"><FaWhatsapp />Ask for a demo on WhatsApp, 070 731 2180</a>
          </div>
          <div className="lm-ticket">
            <span>Plans from</span>
            <strong>LKR 8,999<small> / month</small></strong>
            <UsdHint lkr={8999} per="month" style={{ margin: '4px 0 20px' }} />
            <Link className="lm-btn lm-btn-go" to={ORDER}>Start free trial</Link>
          </div>
        </section>

        <section id="faq" className="lm-sec lm-wrap lm-faq">
          <h2>Questions schools ask</h2>
          <div>{faqs.map(([q, a]) => <details key={q}><summary>{q}<FiChevronDown /></summary><p>{a}</p></details>)}</div>
        </section>
      </main>

      <footer className="lm-foot">
        <Ribbon />
        <div className="lm-wrap">
          <Link className="lm-brand" to="/webpoint-lms"><Brand /></Link>
          <nav aria-label="More from WebPoint.lk"><Link to="/home">WebPoint.lk home</Link><Link to="/service">All services</Link><Link to="/webpoint-one">Webpoint One</Link><Link to="/mint-pos">Mint POS</Link><a href={demo} target="_blank" rel="noopener noreferrer">WhatsApp<FiArrowUpRight /></a></nav>
          <small>© {new Date().getFullYear()} WebPoint.lk. All rights reserved.</small>
        </div>
      </footer>
    </div>
  );
}
