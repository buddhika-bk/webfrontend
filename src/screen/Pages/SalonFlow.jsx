import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaWhatsapp } from 'react-icons/fa';
import { FiArrowRight, FiArrowUpRight, FiBarChart2, FiCalendar, FiCheck, FiChevronDown, FiMenu, FiScissors, FiShoppingBag, FiUsers, FiX } from 'react-icons/fi';
import SalonFlowWorkspace from './SalonFlowWorkspace';
import MintGlassBackground from './MintGlassBackground';
import ProductDocument from '../../components/ProductDocument';
import useMintMotion from './useMintMotion';
import { whatsappUrl } from './mintPosContent';
import webpointLogo from '../../assets/logo.png';
import s from './SalonFlow.module.css';

const plans = [
  { name:'Starter', price:5999, label:'A considered beginning', description:'Online booking and daily scheduling for your salon.', audience:'1 branch · up to 3 staff logins', features:[
    '1 branch and up to 3 staff logins',
    'Public online booking link',
    'Appointment calendar with rescheduling and cancellations',
    'Customer profiles and appointment history',
    'Service catalogue with prices and durations',
    'Stylist availability and working hours',
    'Daily booking dashboard',
  ] },
  { name:'Growth', price:11999, label:'Your next chapter', description:'Connect bookings, checkout and stock for your growing team.', featured:true, audience:'1 branch · up to 12 staff logins', features:[
    'Everything in Starter',
    '1 branch and up to 12 staff logins',
    'POS checkout for services and products',
    'Cash, card, bank transfer, and split payments',
    'Printed receipts, refunds, and cash register closing',
    'Inventory tracking and low-stock alerts',
    'Expense tracking and sales reports',
    'Google Calendar sync',
  ] },
  { name:'Enterprise', price:19999, label:'The bigger picture', description:'Manage multiple branches from one connected owner workspace.', audience:'Up to 5 branches · 40 staff logins', features:[
    'Everything in Growth',
    'Up to 5 branches and 40 staff logins',
    'One owner login to manage all branches',
    'Staff access and inventory separated by branch',
    'Separate registers and sales records for each branch',
    'Supplier management, purchase orders, and stock receiving',
    'Branch-by-branch and consolidated reports',
    'Advanced finance exports',
  ] },
];
const benefits = [
  { icon:FiCalendar, tag:'MAKE SPACE FOR GREAT SERVICE', title:'A calmer calendar.', text:'See your week, filter appointments by stylist and keep service bookings in one place.' },
  { icon:FiUsers, tag:'PUT PEOPLE FIRST', title:'A more personal visit.', text:'Keep client profiles, staff specialties and your service catalogue connected to the working day.' },
  { icon:FiBarChart2, tag:'CONNECT THE WHOLE STUDIO', title:'A clearer business view.', text:'Bring service and retail checkout, stock, purchasing, finance and reports into the same workspace.' },
];
const faqs = [
  ['What does SalonFlow help me manage?','SalonFlow brings appointments, clients, staff, services, point of sale, inventory, purchasing, finance and reporting into a salon-focused workspace. Explore the sample screens above to see the structure.'],
  ['What are the monthly prices?','Starter is LKR 5,999 per month for 1 branch and up to 3 staff logins. Growth is LKR 11,999 per month for 1 branch and up to 12 staff logins. Enterprise is LKR 19,999 per month for up to 5 branches and 40 staff logins. See the package cards for included features. Contact our team about taxes, setup and support terms.'],
  ['Can I try SalonFlow before choosing a package?','Yes — use Try SalonFlow or Request a demo to open WhatsApp at 070 731 2180 with a SalonFlow enquiry. Our team can confirm trial access, duration, device requirements and any restrictions.'],
  ['Can I sell salon services and retail products together?','The product screens include a point-of-sale catalogue with both services and retail products, a client selection and a discount field. The interactive demo lets you complete a sample sale without collecting a real payment.'],
  ['Does this demo create a real appointment?','No. This page uses local sample data. Sample bookings, edits, stock changes and checkout do not reach a live salon, customer, supplier or payment service. Reloading the page resets the sample data.'],
  ['Is online booking available?','Yes. A public online booking link is included in Starter, Growth and Enterprise. All plans also include an appointment calendar, customer profiles, service prices and durations, and stylist working hours.'],
];

export default function SalonFlow() {
  const [menu,setMenu] = useState(false);
  const [motion,setMotion] = useState(()=>!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const root = useRef(null);
  useMintMotion(root,motion);
  const demoUrl = whatsappUrl('Hi WebPoint.lk, I would like to try SalonFlow salon management. Please share a demo, trial access and the Starter, Growth and Enterprise package details.');
  useEffect(()=>{const previous=document.title;document.title='SalonFlow — A beautifully connected salon | WebPoint.lk';return()=>{document.title=previous;};},[]);
  return <div id="salonflow-page" className={s.page} data-salon-page ref={root}>
    <MintGlassBackground enabled={motion} variant="warm"/>
    <div className={s.readingProgress} aria-hidden="true"/>
    <a className={s.skip} href="#salon-main">Skip to content</a>
    <header className={s.header}><div className={s.navInner}><Link className={s.brand} to="/salonflow" aria-label="SalonFlow home"><span className={s.brandMark}><FiScissors/></span>SalonFlow<span className={s.byline}>by WebPoint.lk</span></Link><nav className={s.nav} aria-label="SalonFlow navigation"><a href="#features">Why SalonFlow?</a><a href="#preview">Product preview</a><a href="#packages">Packages</a><a href="#system-document">Document</a><a href="#faq">FAQs</a></nav><a className={s.navCta} href={demoUrl} target="_blank" rel="noopener noreferrer">Try SalonFlow<FiArrowUpRight/></a><button className={s.menuButton} aria-label={menu?'Close navigation':'Open navigation'} aria-expanded={menu} aria-controls="salon-mobile-nav" onClick={()=>setMenu(!menu)}>{menu?<FiX/>:<FiMenu/>}</button></div>{menu&&<nav className={s.mobileNav} id="salon-mobile-nav" aria-label="SalonFlow mobile navigation">{[['Why SalonFlow?','#features'],['Product preview','#preview'],['Packages','#packages'],['Document','#system-document'],['FAQs','#faq']].map(([name,url])=><a href={url} key={url} onClick={()=>setMenu(false)}>{name}<FiArrowUpRight/></a>)}</nav>}</header>
    <main id="salon-main">
      <section className={s.hero}><div className={s.heroGlass}><div className={s.heroCopy}><div className={s.eyebrow}><span/>SALONFLOW / YOUR CONNECTED STUDIO</div><h1>Beautiful service.<br/><span>Seamless days.</span><br/>That’s your flow.</h1><p>More time for the people in your chair. Bring bookings, clients, your team and everyday operations together in one beautifully connected salon workspace.</p><div className={s.actions}><a className={s.primary} href={demoUrl} target="_blank" rel="noopener noreferrer">Try SalonFlow<FiArrowUpRight/></a><a className={s.secondary} href="#preview">Explore the workspace<FiArrowRight/></a></div><div className={s.heroNotes}><span><FiCheck/>Demo enquiries on WhatsApp</span><span><FiCheck/>Built by WebPoint.lk</span></div></div><div className={s.brandScene} data-brand-scene aria-label="SalonFlow by WebPoint.lk"><div className={s.sceneCoordinate}>WEBPOINT / SALONFLOW WORKSPACE</div><div className={s.sceneStage}><div className={s.sceneBack}><img src="/images/salonflow/appointments.png" alt="" aria-hidden="true"/><span>BOOK. CARE. GROW.</span></div><div className={s.sceneScreen}><img src="/images/salonflow/dashboard.png" alt="SalonFlow dashboard in the warm cream and terracotta product theme"/></div><Link className={s.originalLogo} to="/home" aria-label="Visit WebPoint.lk"><img src={webpointLogo} alt="WebPoint.lk original logo"/><span>THE PEOPLE BEHIND YOUR NEXT CHAPTER<FiArrowUpRight/></span></Link><div className={s.sceneTag}><span>01 / THE CONNECTED SALON</span><strong>A little more in flow.</strong></div></div><div className={s.sceneBottom}><span>Built by WebPoint.lk</span><button className={s.motionButton} aria-pressed={!motion} onClick={()=>setMotion(!motion)}>{motion?'Pause effects':'Enable effects'}</button></div></div></div><SalonFlowWorkspace/></section>
      <ProductDocument product="SalonFlow" file="salonflow-system-guide" pages={13} size="1.4 MB"/>
      <section className={s.industryStrip} aria-label="SalonFlow businesses"><span>PERSONAL SERVICE.<br/><b>CONNECTED OPERATIONS.</b></span>{['Hair salons','Beauty studios','Nail bars','Skin & wellness'].map(name=><span key={name}><FiScissors/>{name}</span>)}</section>
      <section className={s.section} id="features"><div className={s.sectionHeading}><div><span className={s.kicker}>LESS ADMIN. MORE ATTENTION.</span><h2>For the care you give.<br/>And the business you grow.</h2></div><p>From the first booking to the final checkout, keep the small details connected so your team can focus on the experience.</p></div><div className={s.featureGrid}>{benefits.map(({icon:Icon,tag,title,text},index)=><article className={s.featureCard} key={title} data-depth><div className={s.featureTop}><span className={s.featureIcon}><Icon/></span><span>0{index+1}</span></div><small>{tag}</small><h3>{title}</h3><p>{text}</p></article>)}</div><div className={s.cloudBanner}><span className={s.cloudIcon}><FiShoppingBag/></span><div><h3>From a service to a sale. In the same flow.</h3><p>Explore your service catalogue, retail stock, checkout and financial overview in one sample workspace.</p></div><a href="#preview">See it in action<FiArrowUpRight/></a></div></section>
      <section className={s.packagesSection} id="packages"><div className={s.centerHeading}><span className={s.kicker}>A PLAN FOR YOUR STUDIO</span><h2>Your next chapter.<br/><span>Your kind of flow.</span></h2><p>Choose a starting point, then speak with our team about the right SalonFlow setup for your business.</p></div><div className={s.packageGrid}>{plans.map((plan,i)=><article key={plan.name} className={`${s.plan} ${plan.featured?s.featured:''}`} data-depth><div className={s.planTop}><span>0{i+1} / {plan.label}</span>{plan.featured&&<b>GROWING STUDIOS</b>}</div><h3>{plan.name}</h3><p>{plan.description}</p><div className={s.actualPrice}><span>LKR</span>{plan.price.toLocaleString('en-LK')}<small>/ month</small></div><a className={plan.featured?s.primary:s.planButton} href={whatsappUrl(`Hi WebPoint.lk, I am interested in SalonFlow ${plan.name} at LKR ${plan.price.toLocaleString('en-LK')} per month. Please share setup details, taxes, support terms and trial access.`)} target="_blank" rel="noopener noreferrer">Choose {plan.name}<FiArrowUpRight/></a><div className={s.planFeatures}><span>PACKAGE FEATURES</span><ul>{plan.features.map(item=><li key={item}><FiCheck/>{item}</li>)}</ul></div><div className={s.planAudience}><FiUsers/>{plan.audience}</div></article>)}</div><p className={s.pricingFootnote}>Prices are per month. Growth includes everything in Starter; Enterprise includes everything in Growth. Confirm applicable taxes, setup and support terms with our team. Ask about annual billing.</p></section>
      <section className={s.trialSection} id="trial" data-depth><div className={s.trialCopy}><span className={s.lightKicker}>LET’S FIND YOUR FLOW</span><h2>Your salon, connected.<br/><span>Let’s start a conversation.</span></h2><p>Tell us about your studio. We’ll help you explore SalonFlow, confirm your package details and arrange demo or trial access.</p><a className={s.trialButton} href={demoUrl} target="_blank" rel="noopener noreferrer">Request a demo<FiArrowUpRight/></a><p className={s.trialMeta}>Opens WhatsApp with a prefilled SalonFlow enquiry. You choose when to send it.</p><a className={s.whatsappButton} href={demoUrl} target="_blank" rel="noopener noreferrer"><FaWhatsapp aria-hidden="true"/><span>WhatsApp · 070 731 2180</span><FiArrowUpRight aria-hidden="true"/></a></div><div className={s.trialSteps}><span className={s.stepsLabel}>A THOUGHTFUL START, IN THREE STEPS</span>{[['Meet your studio','Tell us about your services, team and the way your salon works.'],['Explore your workspace','Take a guided demo and confirm trial access and requirements.'],['Find your fit','Confirm your package, inclusions, setup and support before you commit.']].map(([title,text],i)=><div className={s.step} key={title}><span>0{i+1}</span><div><h3>{title}</h3><p>{text}</p></div></div>)}</div></section>
      <section className={`${s.section} ${s.faqSection}`} id="faq"><div className={s.faqIntro}><span className={s.kicker}>A LITTLE MORE CLARITY</span><h2>Good questions.<br/>Thoughtful answers.</h2><p>Want to know how it fits your salon?</p><a href={demoUrl} target="_blank" rel="noopener noreferrer">Talk to our team<FiArrowUpRight/></a></div><div className={s.faqList}>{faqs.map(([q,a])=><details key={q}><summary>{q}<FiChevronDown/></summary><p>{a}</p></details>)}</div></section>
      <section className={s.closing}><span>GREAT SERVICE STARTS WITH A LITTLE FLOW.</span><h2>Make space for your best work.</h2><a href={demoUrl} target="_blank" rel="noopener noreferrer">Let’s get started<FiArrowUpRight/></a></section>
    </main><footer className={s.footer}><div><Link className={s.footerBrand} to="/salonflow"><FiScissors/>SalonFlow</Link><p>A beautifully connected salon, by WebPoint.lk.</p></div><div className={s.footerLinks}><Link to="/service">All services</Link><Link to="/mint-pos">Explore Mint POS</Link><a href={demoUrl} target="_blank" rel="noopener noreferrer">Talk to the team<FiArrowUpRight/></a></div><div className={s.footerBottom}><span>© {new Date().getFullYear()} WebPoint.lk. All rights reserved.</span><span>Your salon. Your rhythm. Your flow.</span></div></footer>
  </div>;
}
