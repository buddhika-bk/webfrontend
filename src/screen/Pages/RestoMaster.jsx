import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaWhatsapp } from 'react-icons/fa';
import {
  FiArrowRight,
  FiArrowUpRight,
  FiBarChart2,
  FiCheck,
  FiChevronDown,
  FiCoffee,
  FiLayers,
  FiMenu,
  FiMinus,
  FiPieChart,
  FiUsers,
  FiX,
} from 'react-icons/fi';
import RestoWorkspace from './RestoWorkspace';
import MintGlassBackground from './MintGlassBackground';
import ProductDocument from '../../components/ProductDocument';
import SystemGuide from '../../components/SystemGuide';
import { restoGuide } from '../../data/systemGuides';
import useMintMotion from './useMintMotion';
import webpointLogo from '../../assets/logo.png';
import { restoComparison, restoPackages, whatsappUrl } from './restoMasterContent';
import s from './RestoMaster.module.css';
import UsdHint from '../../components/UsdHint';

const benefits = [
  {
    icon: FiCoffee,
    tag: 'FROM TABLE TO KITCHEN',
    title: 'One bill for every table.',
    text: 'Hold a table’s bill open while guests keep ordering. Each round prints a KOT with only the new items, and one full bill prints at the end.',
  },
  {
    icon: FiPieChart,
    tag: 'KNOW EVERY PLATE',
    title: 'Food cost you can see.',
    text: 'Recipes take the ingredients off your stock as soon as an order is sent, so you see cost, profit and how many portions are left.',
  },
  {
    icon: FiBarChart2,
    tag: 'RUN THE WHOLE RESTAURANT',
    title: 'One clear back office.',
    text: 'Suppliers, accounting, payroll with EPF and ETF, cash sessions and reports. Every sale goes into your books without typing.',
  },
];

const faqs = [
  [
    'What does RestoMaster help me manage?',
    'RestoMaster brings point of sale, the kitchen display, food and beverage menus, recipes, inventory, suppliers, customers and loyalty, accounting, HR and payroll, cash sessions and reports into one restaurant workspace. Explore the sample screens above to see each module.',
  ],
  [
    'What are the monthly prices?',
    'Starter is LKR 4,999 per month, Growth is LKR 9,999 per month and Enterprise is LKR 14,999 per month. Annual billing is LKR 49,998, LKR 99,999 and LKR 149,999 per year. Contact our team about taxes, setup and support terms.',
  ],
  [
    'Can the kitchen see orders as soon as they are placed?',
    'Yes. Every order goes to the kitchen screen by itself, oldest first, and it checks for new ones every 5 seconds with a sound. An order turns amber after 10 minutes and red after 20. You can also print KOTs on an 80 mm printer.',
  ],
  [
    'What if a table orders more later?',
    'Choose the same table, add the new items and hold the bill again. Only the new items print for the kitchen. When the guest is ready, close the bill and one full bill prints with every item from every round.',
  ],
  [
    'Does RestoMaster work if the internet drops?',
    'Yes, on an Android register. It keeps selling offline and sends the sales later: up to 1 day on Starter, 3 on Growth and 7 on Enterprise.',
  ],
  [
    'Can I try RestoMaster before choosing a package?',
    'Yes. The free trial lasts 14 days with everything open. When it ends the system pauses, but your data is kept safe until you choose a package. Use Try RestoMaster to start, or message us on WhatsApp at 070 731 2180.',
  ],
  [
    'How do I pay?',
    'By bank transfer, monthly or annually. Type the transfer reference and date in RestoMaster, and we check it and switch your package on.',
  ],
  [
    'Does this demo create real orders?',
    'No. This page uses local sample data. Sample orders, kitchen tickets and payments do not reach a live restaurant or payment service. Reloading the page resets the demo.',
  ],
];

export default function RestoMaster() {
  const [menu, setMenu] = useState(false);
  const [billing, setBilling] = useState('monthly');
  const [motion, setMotion] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const root = useRef(null);
  useMintMotion(root, motion);
  const demoUrl = whatsappUrl(
    'Hi WebPoint.lk, I would like to try RestoMaster restaurant management. Please share a demo, trial access and the Starter, Growth and Enterprise package details.'
  );
  useEffect(() => {
    const previous = document.title;
    document.title = 'RestoMaster — Restaurant management, connected | WebPoint.lk';
    return () => {
      document.title = previous;
    };
  }, []);

  const navLinks = [
    ['Why RestoMaster?', '#features'],
    ['Product preview', '#preview'],
    ['How it works', '#how-it-works'],
    ['Packages', '#packages'],
    ['Guide', '#system-document'],
    ['FAQs', '#faq'],
  ];

  return (
    <div id="restomaster-page" className={s.page} data-resto-page ref={root}>
      <MintGlassBackground enabled={motion} variant="resto" />
      <div className={s.readingProgress} aria-hidden="true" />
      <a className={s.skip} href="#resto-main">
        Skip to content
      </a>

      <header className={s.header}>
        <div className={s.navInner}>
          <Link className={s.brand} to="/restomaster" aria-label="RestoMaster home">
            <span className={s.brandMark}>
              <FiCoffee />
            </span>
            <span>
              Resto<span className={s.brandGold}>Master</span>
            </span>
            <span className={s.byline}>by WebPoint.lk</span>
          </Link>
          <nav className={s.nav} aria-label="RestoMaster navigation">
            {navLinks.map(([label, href]) => (
              <a key={href} href={href}>
                {label}
              </a>
            ))}
          </nav>
          <Link className={s.navCta} to="/order?product=restomaster">
            Try RestoMaster free
            <FiArrowUpRight />
          </Link>
          <button
            className={s.menuButton}
            aria-label={menu ? 'Close navigation' : 'Open navigation'}
            aria-expanded={menu}
            aria-controls="resto-mobile-nav"
            onClick={() => setMenu(!menu)}
          >
            {menu ? <FiX /> : <FiMenu />}
          </button>
        </div>
        {menu && (
          <nav className={s.mobileNav} id="resto-mobile-nav" aria-label="RestoMaster mobile navigation">
            {navLinks.map(([label, href]) => (
              <a href={href} key={href} onClick={() => setMenu(false)}>
                {label}
                <FiArrowUpRight />
              </a>
            ))}
          </nav>
        )}
      </header>

      <main id="resto-main">
        <section className={s.hero}>
          <div className={s.heroGlass}>
            <div className={s.heroCopy}>
              <div className={s.eyebrow}>
                <span />
                RESTOMASTER / RESTAURANT MANAGEMENT
              </div>
              <h1>
                Every table.
                <br />
                <span>Every ticket.</span>
                <br />
                In one flow.
              </h1>
              <p>
                From the first order to the final bill. RestoMaster keeps one open bill for each table, tells the kitchen
                what to cook and updates your stock and accounts by itself.
              </p>
              <div className={s.actions}>
                <Link className={s.primary} to="/order?product=restomaster">
                  Start 14-day free trial
                  <FiArrowUpRight />
                </Link>
                <a className={s.secondary} href="#preview">
                  Explore the workspace
                  <FiArrowRight />
                </a>
              </div>
              <div className={s.heroNotes}>
                <span>
                  <FiCheck />
                  Dine-in, takeaway &amp; delivery
                </span>
                <span>
                  <FiCheck />
                  Built by WebPoint.lk
                </span>
              </div>
            </div>

            <div className={s.brandScene} data-brand-scene aria-label="RestoMaster by WebPoint.lk">
              <div className={s.sceneCoordinate}>WEBPOINT / RESTOMASTER WORKSPACE</div>
              <div className={s.sceneStage}>
                <div className={s.sceneBack}>
                  <img src="/images/restomaster/kitchen-display.webp" alt="" aria-hidden="true" />
                  <span>ORDER. COOK. SERVE.</span>
                </div>
                <div className={s.sceneScreen}>
                  <img src="/images/restomaster/overview.webp" alt="RestoMaster overview in the teal and gold product theme" />
                </div>
                <Link className={s.originalLogo} to="/home" aria-label="Visit WebPoint.lk">
                  <img src={webpointLogo} alt="WebPoint.lk original logo" />
                  <span>
                    THE PEOPLE BEHIND YOUR NEXT CHAPTER
                    <FiArrowUpRight />
                  </span>
                </Link>
                <div className={s.sceneTag}>
                  <span>01 / THE CONNECTED RESTAURANT</span>
                  <strong>Front of house, in sync.</strong>
                </div>
              </div>
              <div className={s.sceneBottom}>
                <span>Built by WebPoint.lk</span>
                <button className={s.motionButton} aria-pressed={!motion} onClick={() => setMotion(!motion)}>
                  {motion ? 'Pause effects' : 'Enable effects'}
                </button>
              </div>
            </div>
          </div>
          <RestoWorkspace />
        </section>

        <ProductDocument {...restoGuide.document} />
        <section className={s.industryStrip} aria-label="RestoMaster businesses">
          <span>
            GREAT FOOD.
            <br />
            <b>SMOOTH SERVICE.</b>
          </span>
          {['Restaurants', 'Cafés', 'Bars & grills', 'Takeaway & delivery'].map((name) => (
            <span key={name}>
              <FiCoffee />
              {name}
            </span>
          ))}
        </section>

        <section className={s.section} id="features">
          <div className={s.sectionHeading}>
            <div>
              <span className={s.kicker}>LESS RUSH. MORE HOSPITALITY.</span>
              <h2>
                Built for the rhythm
                <br />
                of a busy restaurant.
              </h2>
            </div>
            <p>From the first order of lunch to closing the cash drawer, keep your team, kitchen and books in step.</p>
          </div>
          <div className={s.featureGrid}>
            {benefits.map(({ icon: Icon, tag, title, text }, index) => (
              <article className={s.featureCard} key={title} data-depth>
                <div className={s.featureTop}>
                  <span className={s.featureIcon}>
                    <Icon />
                  </span>
                  <span>0{index + 1}</span>
                </div>
                <small>{tag}</small>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
          <div className={s.cloudBanner}>
            <span className={s.cloudIcon}>
              <FiLayers />
            </span>
            <div>
              <h3>From the order to the kitchen. In the same flow.</h3>
              <p>Hold a table’s bill in the demo and watch its ticket appear on the kitchen display.</p>
            </div>
            <a href="#preview">
              See it in action
              <FiArrowUpRight />
            </a>
          </div>
        </section>

        <SystemGuide guide={restoGuide} part="work" />
        <section className={s.packagesSection} id="packages">
          <div className={s.centerHeading}>
            <span className={s.kicker}>A PLAN FOR YOUR KITCHEN</span>
            <h2>
              The right recipe.
              <br />
              <span>For every stage of growth.</span>
            </h2>
            <p>Start with what your restaurant needs today, then grow into recipes, purchasing, payroll and more.</p>
          </div>
          <div className={s.billingSwitch} role="group" aria-label="Billing period">
            {['monthly', 'annual'].map((period) => (
              <button key={period} aria-pressed={billing === period} onClick={() => setBilling(period)}>
                {period === 'monthly' ? 'Monthly' : 'Annual'}
              </button>
            ))}
          </div>
          <p className={s.billingNote}>
            {billing === 'monthly'
              ? 'Pay by bank transfer. Your subscription updates when payment is verified.'
              : 'Annual billing — about two months free compared with paying monthly.'}
          </p>
          <div className={s.packageGrid}>
            {restoPackages.map((plan, i) => {
              const price = billing === 'monthly' ? plan.price : plan.annual;
              return (
                <article key={plan.name} className={`${s.plan} ${plan.featured ? s.featured : ''}`} data-depth>
                  <div className={s.planTop}>
                    <span>
                      0{i + 1} / {plan.label}
                    </span>
                    {plan.featured && <b>MOST POPULAR</b>}
                  </div>
                  <h3>{plan.name}</h3>
                  <p>{plan.description}</p>
                  <div className={s.actualPrice}>
                    <span>LKR</span>
                    {price.toLocaleString('en-LK')}
                    <small>/ {billing === 'monthly' ? 'month' : 'year'}</small>
                  </div>
                  <UsdHint lkr={price} per={billing === 'monthly' ? 'month' : 'year'} />
                  <Link
                    className={plan.featured ? s.primary : s.planButton}
                    to={`/order?product=restomaster&plan=${plan.name}&billing=${billing}`}
                  >
                    Start free trial · {plan.name}
                    <FiArrowUpRight />
                  </Link>
                  <div className={s.planFeatures}>
                    <span>PACKAGE FEATURES</span>
                    <ul>
                      {plan.features.map((item) => (
                        <li key={item}>
                          <FiCheck />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className={s.planAudience}>
                    <FiUsers />
                    {plan.audience}
                  </div>
                </article>
              );
            })}
          </div>
          <p className={s.pricingFootnote}>
            Prices and features match the supplied RestoMaster subscription plans. Growth includes everything in Starter;
            Enterprise includes everything in Growth. Confirm taxes, hardware, setup and support terms with our team.
          </p>

          <div className={s.comparison} data-depth>
            <div className={s.comparisonHeading}>
              <h3>Compare packages.</h3>
              <p>Every feature and limit, side by side.</p>
            </div>
            <div className={s.comparisonScroll}>
              <table>
                <caption className={s.visuallyHidden}>RestoMaster package comparison</caption>
                <thead>
                  <tr>
                    <th scope="col">Features</th>
                    {restoPackages.map((p) => (
                      <th scope="col" key={p.name}>
                        {p.name}
                        <small className={s.colPrice}>LKR {p.price.toLocaleString('en-LK')} / month <UsdHint inline lkr={p.price} /></small>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {restoComparison.map((row) =>
                    row.group ? (
                      <tr key={row.group} className={s.groupRow}>
                        <th scope="rowgroup" colSpan={4}>
                          {row.group}
                        </th>
                      </tr>
                    ) : (
                      <tr key={row.feature}>
                        <th scope="row">{row.feature}</th>
                        {row.plans.map((v, i) => (
                          <td key={i}>
                            {v === 'Included' ? (
                              <span className={s.included}>
                                <FiCheck />
                                Included
                              </span>
                            ) : v === 'Not included' ? (
                              <span className={s.notIncluded} aria-label="Not included">
                                <FiMinus />
                              </span>
                            ) : (
                              <b>{v}</b>
                            )}
                          </td>
                        ))}
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <SystemGuide guide={restoGuide} part="start" />
        <section className={s.trialSection} id="trial" data-depth>
          <div className={s.trialCopy}>
            <span className={s.lightKicker}>LET’S SET YOUR TABLE</span>
            <h2>
              Your restaurant, connected.
              <br />
              <span>Let’s start a conversation.</span>
            </h2>
            <p>Tell us about your restaurant. We’ll show you RestoMaster, confirm your package and arrange demo or trial access.</p>
            <a className={s.trialButton} href={demoUrl} target="_blank" rel="noopener noreferrer">
              Request a demo
              <FiArrowUpRight />
            </a>
            <p className={s.trialMeta}>Opens WhatsApp with a prefilled RestoMaster enquiry. You choose when to send it.</p>
            <a className={s.whatsappButton} href={demoUrl} target="_blank" rel="noopener noreferrer">
              <FaWhatsapp aria-hidden="true" />
              <span>WhatsApp · 070 731 2180</span>
              <FiArrowUpRight aria-hidden="true" />
            </a>
          </div>
          <div className={s.trialSteps}>
            <span className={s.stepsLabel}>FROM HELLO TO YOUR FIRST SERVICE</span>
            {[
              ['Meet your restaurant', 'Tell us about your menu, outlets, kitchen and how service runs today.'],
              ['Explore your workspace', 'Take a guided demo of POS, kitchen display and back office.'],
              ['Find your fit', 'Confirm your package, devices, setup and support before you commit.'],
            ].map(([title, text], i) => (
              <div className={s.step} key={title}>
                <span>0{i + 1}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className={`${s.section} ${s.faqSection}`} id="faq">
          <div className={s.faqIntro}>
            <span className={s.kicker}>GOOD QUESTIONS</span>
            <h2>
              Everything on the menu.
              <br />
              Explained.
            </h2>
            <p>Want to know how it fits your restaurant?</p>
            <a href={demoUrl} target="_blank" rel="noopener noreferrer">
              Talk to our team
              <FiArrowUpRight />
            </a>
          </div>
          <div className={s.faqList}>
            {faqs.map(([q, a]) => (
              <details key={q}>
                <summary>
                  {q}
                  <FiChevronDown />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className={s.closing}>
          <span>GREAT SERVICE STARTS IN THE KITCHEN.</span>
          <h2>Make every service run smoother.</h2>
          <Link to="/order?product=restomaster">
            Start your free trial
            <FiArrowUpRight />
          </Link>
        </section>
      </main>

      <footer className={s.footer}>
        <div>
          <Link className={s.footerBrand} to="/restomaster">
            <FiCoffee />
            <b>
              Resto<span>Master</span>
            </b>
          </Link>
          <p>Restaurant management, connected — by WebPoint.lk.</p>
        </div>
        <div className={s.footerLinks}>
          <Link to="/service">All services</Link>
          <Link to="/mint-pos">Explore Mint POS</Link>
          <Link to="/home">WebPoint.lk</Link>
          <a href={demoUrl} target="_blank" rel="noopener noreferrer">
            Talk to the team
            <FiArrowUpRight />
          </a>
        </div>
        <div className={s.footerBottom}>
          <span>© {new Date().getFullYear()} WebPoint.lk. All rights reserved.</span>
          <span>RestoMaster · Every table, every ticket.</span>
        </div>
      </footer>
    </div>
  );
}
