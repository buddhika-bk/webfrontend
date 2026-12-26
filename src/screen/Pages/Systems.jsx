import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiArrowRight,
  FiBarChart2,
  FiBookOpen,
  FiBriefcase,
  FiCalendar,
  FiCheck,
  FiClock,
  FiCpu,
  FiDollarSign,
  FiFileText,
  FiFlag,
  FiHeart,
  FiHome,
  FiMapPin,
  FiSettings,
  FiShare2,
  FiShoppingBag,
  FiStar,
  FiTruck,
  FiUsers,
  FiWifi,
  FiZap,
} from 'react-icons/fi';
import { GlassBackdrop, GlassOrbs, SectionHead, TiltCard } from '../../components/glass/Glass';
import { useReveal } from '../../components/glass/motion';
import FeaturedSystems from '../../components/FeaturedSystems';
import styles from './Systems.module.css';

const CATEGORY_ICONS = {
  business: FiBriefcase,
  healthcare: FiHeart,
  education: FiBookOpen,
  ecommerce: FiShoppingBag,
  financial: FiDollarSign,
  government: FiFlag,
  hotel: FiMapPin,
  hr: FiUsers,
  logistics: FiTruck,
  social: FiShare2,
  realestate: FiHome,
  manufacturing: FiSettings,
  booking: FiCalendar,
  ai: FiCpu,
  cms: FiFileText,
  dashboard: FiBarChart2,
  iot: FiWifi,
};

const Systems = () => {
  const [activeSystem, setActiveSystem] = useState('business');
  const [activeCategory, setActiveCategory] = useState('crm');
  const navigate = useNavigate();
  useReveal([activeSystem]);

  const systemCategories = [
    {
      id: 'business',
      title: 'Business Management Systems',
      icon: '🏢',
      color: '#3b82f6',
      systems: [
        {
          id: 'crm',
          title: 'CRM (Customer Relationship Management)',
          icon: '🤝',
          features: ['Customer Management', 'Sales Tracking', 'Lead Management', 'Call Management']
        },
        {
          id: 'erp',
          title: 'ERP (Enterprise Resource Planning)',
          icon: '🏭',
          features: ['HR', 'Finance', 'Inventory', 'Procurement', 'Payroll', 'Manufacturing', 'Sales']
        },
        {
          id: 'pos',
          title: 'POS (Point of Sale)',
          icon: '🛒',
          features: ['Billing', 'Inventory', 'Barcode', 'Customer Management', 'Reports']
        },
        {
          id: 'inventory',
          title: 'Inventory Management System',
          icon: '📦',
          features: ['Stock Management', 'Warehouse', 'Suppliers', 'Purchase Orders']
        },
        {
          id: 'accounting',
          title: 'Accounting Software',
          icon: '💰',
          features: ['Income', 'Expenses', 'Tax', 'Ledger', 'Reports']
        }
      ]
    },
    {
      id: 'healthcare',
      title: 'Healthcare Systems',
      icon: '🏥',
      color: '#10b981',
      systems: [
        {
          id: 'hospital',
          title: 'Hospital Management System',
          icon: '🏨',
          features: ['Patients', 'Doctors', 'Pharmacy', 'Lab', 'Billing', 'Appointments']
        },
        {
          id: 'clinic',
          title: 'Clinic Management',
          icon: '🩺',
          features: ['Patient Records', 'Appointments', 'Billing', 'Prescriptions']
        },
        {
          id: 'pharmacy',
          title: 'Pharmacy Management',
          icon: '💊',
          features: ['Medicine Inventory', 'Sales', 'Expiry Tracking', 'Supplier Management']
        },
        {
          id: 'laboratory',
          title: 'Laboratory Management',
          icon: '🔬',
          features: ['Test Management', 'Patient Records', 'Results', 'Billing']
        }
      ]
    },
    {
      id: 'education',
      title: 'Education Systems',
      icon: '📚',
      color: '#8b5cf6',
      systems: [
        {
          id: 'school',
          title: 'School Management System',
          icon: '🏫',
          features: ['Students', 'Teachers', 'Exams', 'Timetable', 'Attendance']
        },
        {
          id: 'university',
          title: 'University Management',
          icon: '🎓',
          features: ['Courses', 'Registration', 'Results', 'Faculty']
        },
        {
          id: 'lms',
          title: 'Learning Management System (LMS)',
          icon: '📖',
          features: ['Lessons & Videos', 'Tests & Assignments', 'Attendance', 'Progress & Reports']
        },
        {
          id: 'exam',
          title: 'Online Exam System',
          icon: '📝',
          features: ['Question Bank', 'Online Tests', 'Auto Grading', 'Results']
        }
      ]
    },
    {
      id: 'ecommerce',
      title: 'E-Commerce Systems',
      icon: '🛍️',
      color: '#f59e0b',
      systems: [
        {
          id: 'onlineshop',
          title: 'Online Shopping Website',
          icon: '🏪',
          features: ['Product Catalog', 'Cart', 'Payment Gateway', 'Order Management']
        },
        {
          id: 'foodordering',
          title: 'Food Ordering System',
          icon: '🍔',
          features: ['Restaurant List', 'Order Placement', 'Delivery Tracking', 'Payment']
        },
        {
          id: 'restaurant',
          title: 'Restaurant Management',
          icon: '🍽️',
          features: ['Orders', 'Kitchen', 'POS', 'Inventory']
        },
        {
          id: 'grocery',
          title: 'Grocery Delivery',
          icon: '🛒',
          features: ['Product Catalog', 'Delivery Scheduling', 'Payment', 'Order Tracking']
        }
      ]
    },
    {
      id: 'financial',
      title: 'Financial Systems',
      icon: '💳',
      color: '#ec4899',
      systems: [
        {
          id: 'banking',
          title: 'Banking System',
          icon: '🏦',
          features: ['Accounts', 'Transfers', 'Loans', 'Statements']
        },
        {
          id: 'loan',
          title: 'Loan Management',
          icon: '📊',
          features: ['Loan Applications', 'Approval', 'Repayment', 'Interest Calculation']
        },
        {
          id: 'wallet',
          title: 'Wallet System',
          icon: '👛',
          features: ['eWallet', 'Digital Payments', 'Transactions', 'Balance Management']
        }
      ]
    },
    {
      id: 'government',
      title: 'Government Systems',
      icon: '🏛️',
      color: '#6366f1',
      systems: [
        {
          id: 'citizen',
          title: 'Citizen Registration',
          icon: '📋',
          features: ['Registration', 'ID Management', 'Records', 'Verification']
        },
        {
          id: 'passport',
          title: 'Passport & License',
          icon: '🪪',
          features: ['Applications', 'Document Verification', 'Status Tracking', 'Renewal']
        },
        {
          id: 'tax',
          title: 'Tax Management',
          icon: '📄',
          features: ['Tax Filing', 'Payments', 'Returns', 'Records']
        },
        {
          id: 'election',
          title: 'Election Management',
          icon: '🗳️',
          features: ['Voter Registration', 'Voting', 'Results', 'Reporting']
        }
      ]
    },
    {
      id: 'hotel',
      title: 'Hotel & Tourism',
      icon: '🏨',
      color: '#06b6d4',
      systems: [
        {
          id: 'hotelmgmt',
          title: 'Hotel Management',
          icon: '🏩',
          features: ['Rooms', 'Bookings', 'Payments', 'Guest Management']
        },
        {
          id: 'travel',
          title: 'Travel Booking',
          icon: '✈️',
          features: ['Flight/Hotel Search', 'Booking', 'Payment', 'Itinerary']
        }
      ]
    },
    {
      id: 'hr',
      title: 'Human Resources',
      icon: '👥',
      color: '#f97316',
      systems: [
        {
          id: 'hrms',
          title: 'HR Management',
          icon: '📋',
          features: ['Employees', 'Payroll', 'Attendance', 'Leave Management']
        },
        {
          id: 'recruitment',
          title: 'Recruitment Portal',
          icon: '🎯',
          features: ['Job Postings', 'Applications', 'Candidate Tracking', 'Hiring']
        }
      ]
    },
    {
      id: 'logistics',
      title: 'Logistics',
      icon: '🚚',
      color: '#10b981',
      systems: [
        {
          id: 'courier',
          title: 'Courier System',
          icon: '📦',
          features: ['Tracking', 'Delivery', 'Drivers', 'Route Optimization']
        },
        {
          id: 'fleet',
          title: 'Fleet Management',
          icon: '🚛',
          features: ['Vehicle Tracking', 'Driver Management', 'Maintenance', 'Fuel Management']
        }
      ]
    },
    {
      id: 'social',
      title: 'Social Media',
      icon: '📱',
      color: '#8b5cf6',
      systems: [
        {
          id: 'socialmedia',
          title: 'Social Media Platform',
          icon: '🌐',
          features: ['User Profiles', 'Posts', 'Messaging', 'Feed']
        },
        {
          id: 'chat',
          title: 'Chat Application',
          icon: '💬',
          features: ['Real-time Messaging', 'Groups', 'File Sharing', 'Notifications']
        },
        {
          id: 'videocall',
          title: 'Video Calling App',
          icon: '🎥',
          features: ['Video Calls', 'Audio Calls', 'Screen Sharing', 'Recording']
        }
      ]
    },
    {
      id: 'realestate',
      title: 'Real Estate',
      icon: '🏠',
      color: '#f59e0b',
      systems: [
        {
          id: 'property',
          title: 'Property Management',
          icon: '🏘️',
          features: ['Property Listings', 'Tenants', 'Rent', 'Maintenance']
        },
        {
          id: 'propertsell',
          title: 'Property Selling Platform',
          icon: '🏡',
          features: ['Listings', 'Inquiries', 'Appointments', 'Sales']
        }
      ]
    },
    {
      id: 'manufacturing',
      title: 'Manufacturing',
      icon: '🏭',
      color: '#3b82f6',
      systems: [
        {
          id: 'factory',
          title: 'Factory Management',
          icon: '⚙️',
          features: ['Production', 'Machines', 'Inventory', 'Quality Control']
        },
        {
          id: 'supplychain',
          title: 'Supply Chain Management',
          icon: '📦',
          features: ['Supplier Management', 'Order Processing', 'Logistics', 'Inventory']
        }
      ]
    },
    {
      id: 'booking',
      title: 'Booking Systems',
      icon: '📅',
      color: '#ec4899',
      systems: [
        {
          id: 'cinema',
          title: 'Cinema Booking',
          icon: '🎬',
          features: ['Movie Listings', 'Seat Selection', 'Payment', 'Ticket Generation']
        },
        {
          id: 'salon',
          title: 'Salon Booking',
          icon: '💇',
          features: ['Services', 'Appointments', 'Staff', 'Customer Management']
        }
      ]
    },
    {
      id: 'ai',
      title: 'AI-Integrated Systems',
      icon: '🧠',
      color: '#6366f1',
      systems: [
        {
          id: 'chatbot',
          title: 'AI Chatbots',
          icon: '🤖',
          features: ['Customer Support', 'Conversational AI', '24/7 Availability', 'Integration']
        },
        {
          id: 'ocr',
          title: 'OCR & Document Analysis',
          icon: '📄',
          features: ['Image Recognition', 'Document Scanning', 'Text Extraction', 'Data Processing']
        },
        {
          id: 'recommendation',
          title: 'Recommendation Systems',
          icon: '🎯',
          features: ['Personalized Suggestions', 'Machine Learning', 'User Behavior Analysis']
        }
      ]
    },
    {
      id: 'cms',
      title: 'Content Management Systems (CMS)',
      icon: '📝',
      color: '#10b981',
      systems: [
        {
          id: 'news',
          title: 'News Website',
          icon: '📰',
          features: ['Articles', 'Categories', 'Authors', 'Comments']
        },
        {
          id: 'blog',
          title: 'Blog Platform',
          icon: '✍️',
          features: ['Posts', 'Tags', 'Comments', 'SEO']
        },
        {
          id: 'portfolio',
          title: 'Portfolio Website',
          icon: '🎨',
          features: ['Projects', 'Gallery', 'About', 'Contact']
        }
      ]
    },
    {
      id: 'dashboard',
      title: 'Dashboards & Analytics',
      icon: '📊',
      color: '#f59e0b',
      systems: [
        {
          id: 'bi',
          title: 'Business Intelligence Dashboard',
          icon: '📈',
          features: ['KPI Tracking', 'Data Visualization', 'Reports', 'Analytics']
        },
        {
          id: 'salesdash',
          title: 'Sales Dashboard',
          icon: '💰',
          features: ['Revenue Tracking', 'Sales Funnel', 'Performance Metrics']
        },
        {
          id: 'hrdash',
          title: 'HR Dashboard',
          icon: '👥',
          features: ['Employee Metrics', 'Attendance', 'Payroll', 'Performance']
        }
      ]
    },
    {
      id: 'iot',
      title: 'IoT Dashboards',
      icon: '📶',
      color: '#06b6d4',
      systems: [
        {
          id: 'smarthome',
          title: 'Smart Home Dashboard',
          icon: '🏠',
          features: ['Device Control', 'Automation', 'Monitoring', 'Alerts']
        },
        {
          id: 'factoryiot',
          title: 'Factory Monitoring',
          icon: '🏭',
          features: ['Machine Monitoring', 'Production Tracking', 'Maintenance Alerts']
        },
        {
          id: 'agriiot',
          title: 'Agriculture Monitoring',
          icon: '🌾',
          features: ['Weather Data', 'Crop Monitoring', 'Irrigation Control', 'Yield Tracking']
        }
      ]
    }
  ];


  const currentCategory = systemCategories.find((cat) => cat.id === activeSystem);
  const currentSystem = currentCategory?.systems.find((sys) => sys.id === activeCategory);
  const CurrentIcon = CATEGORY_ICONS[currentCategory?.id] || FiBriefcase;
  const totalSystems = systemCategories.reduce((n, c) => n + c.systems.length, 0);

  const handleCategoryClick = (categoryId) => {
    setActiveSystem(categoryId);
    const category = systemCategories.find((cat) => cat.id === categoryId);
    if (category && category.systems.length > 0) setActiveCategory(category.systems[0].id);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document.getElementById('systems-details')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  };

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
                Enterprise systems
              </span>
              <h1 className="wp-hero-title" data-reveal style={{ '--delay': '0.08s' }}>
                <span>Business systems</span>
                <span className="wp-grad">for every industry.</span>
              </h1>
              <p className="wp-lead" data-reveal style={{ '--delay': '0.16s', maxWidth: 560 }}>
                We build custom business management systems tailored to your industry — from CRM and ERP to
                healthcare and education — with enterprise-grade reliability.
              </p>
              <div className="wp-hero-actions" data-reveal style={{ '--delay': '0.24s' }}>
                <button className="wp-btn wp-btn--primary" onClick={() => navigate('/contact')}>
                  Discuss your project <FiArrowRight />
                </button>
                <button
                  className="wp-btn"
                  onClick={() => document.getElementById('categories')?.scrollIntoView({ behavior: 'smooth' })}
                >
                  Explore systems
                </button>
              </div>
              <div className="wp-stats" data-reveal style={{ '--delay': '0.32s' }}>
                {[
                  [`${systemCategories.length}`, 'Industry categories'],
                  [`${totalSystems}+`, 'System solutions'],
                  ['24/7', 'Support available'],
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
                  Our systems
                </header>
                {systemCategories.slice(0, 5).map((cat, i) => {
                  const Icon = CATEGORY_ICONS[cat.id] || FiBriefcase;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      className={`wp-list-row ${styles.heroRow}`}
                      onClick={() => handleCategoryClick(cat.id)}
                    >
                      <span className={`wp-icon ${i % 2 ? 'wp-icon--orange' : ''}`}>
                        <Icon />
                      </span>
                      <span>
                        <strong>{cat.title}</strong>
                        <small>{cat.systems.length} solutions</small>
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="wp-float-card wp-mini-card wp-mini-a wp-glass">
                <b className="wp-accent">{totalSystems}+</b>
                <span>Ready-to-build systems</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═════════════ READY-MADE PRODUCTS ═════════════ */}
      <FeaturedSystems />

      {/* ═════════════ CATEGORIES ═════════════ */}
      <section className="wp-section" id="categories">
        <div className="wp-container">
          <SectionHead
            eyebrow="System categories"
            title={
              <>
                Explore our <span className="wp-grad">system solutions</span>
              </>
            }
            aside={`Choose from ${systemCategories.length} industry categories with ${totalSystems}+ specialised systems. Pick one to see what's inside.`}
          />
          <div className={styles.categories}>
            {systemCategories.map((category, index) => {
              const Icon = CATEGORY_ICONS[category.id] || FiBriefcase;
              const active = activeSystem === category.id;
              return (
                <TiltCard
                  key={category.id}
                  max={10}
                  className={`${styles.category} ${active ? styles.categoryActive : ''}`}
                  data-reveal
                  style={{ '--delay': `${(index % 6) * 0.05}s` }}
                  onClick={() => handleCategoryClick(category.id)}
                  role="button"
                  tabIndex={0}
                  aria-pressed={active}
                  onKeyDown={(e) => e.key === 'Enter' && handleCategoryClick(category.id)}
                >
                  <span className={`wp-icon ${index % 3 === 1 ? 'wp-icon--orange' : ''}`}>
                    <Icon />
                  </span>
                  <h3>{category.title}</h3>
                  <span className={styles.count}>{category.systems.length} systems</span>
                </TiltCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═════════════ DETAILS ═════════════ */}
      {currentCategory && currentSystem && (
        <section id="systems-details" className="wp-section" style={{ paddingTop: 0, scrollMarginTop: 90 }}>
          <div className="wp-container">
            <div className={styles.crumbs}>
              <span>{currentCategory.title}</span>
              <span>/</span>
              <strong>{currentSystem.title}</strong>
            </div>
            <div className={styles.detail} key={currentCategory.id}>
              <div className={`wp-glass ${styles.list}`}>
                {currentCategory.systems.map((sys) => (
                  <button
                    key={sys.id}
                    type="button"
                    className={`${styles.listItem} ${activeCategory === sys.id ? styles.listItemActive : ''}`}
                    onClick={() => setActiveCategory(sys.id)}
                  >
                    <span className={styles.listEmoji} aria-hidden="true">
                      {sys.icon}
                    </span>
                    <span>{sys.title}</span>
                    <FiArrowRight className={styles.listArrow} />
                  </button>
                ))}
              </div>

              <div className={`wp-glass wp-glass--lg ${styles.panel}`} key={currentSystem.id}>
                <div className={styles.panelHead}>
                  <span className="wp-icon wp-icon--orange">
                    <CurrentIcon />
                  </span>
                  <div>
                    <h3>{currentSystem.title}</h3>
                    <p>Key features</p>
                  </div>
                </div>
                <div className={styles.features}>
                  {currentSystem.features.map((feature, i) => (
                    <span key={feature} style={{ animationDelay: `${i * 0.05}s` }}>
                      <FiCheck /> {feature}
                    </span>
                  ))}
                </div>
                <div className={styles.panelActions}>
                  <button className="wp-btn wp-btn--primary" onClick={() => navigate('/contact')}>
                    Request a demo <FiArrowRight />
                  </button>
                  <span className={styles.panelNote}>Tailored to your workflow · Cloud or on-premise</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ═════════════ CTA ═════════════ */}
      <section className="wp-section" style={{ paddingTop: 0 }}>
        <div className="wp-container">
          <div className="wp-cta wp-glass wp-glass--lg" data-reveal="zoom">
            <span className="wp-eyebrow">
              <i />
              Let&apos;s build something together
            </span>
            <h2 className="wp-h2">
              Ready to build your <span className="wp-grad">custom system?</span>
            </h2>
            <p className="wp-lead" style={{ maxWidth: 600 }}>
              Let&apos;s discuss your requirements and create a system tailored to your business. Get a free
              consultation and project estimate.
            </p>
            <div className="wp-hero-actions" style={{ justifyContent: 'center', marginTop: 10 }}>
              <button className="wp-btn wp-btn--primary" onClick={() => navigate('/contact')}>
                Get free consultation <FiArrowRight />
              </button>
              <button className="wp-btn" onClick={() => navigate('/service')}>
                View all services
              </button>
            </div>
            <div className="wp-cta-guarantees">
              <span className="wp-chip"><FiZap /> 48-hour delivery</span>
              <span className="wp-chip"><FiClock /> 24/7 support</span>
              <span className="wp-chip"><FiStar /> 99.9% satisfaction</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Systems;
