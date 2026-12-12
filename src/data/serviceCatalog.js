// Our services and their plans. Shared by the public Services page and the
// client dashboard's Services tab, so prices and features stay in one place.
import webImg from '../assets/services/web.svg';
import designImg from '../assets/services/design.svg';
import softwareImg from '../assets/services/software.svg';
import mobileImg from '../assets/services/mobile.svg';

// POS is not a custom service any more: it is the ready-made Mint POS system (free trial in the dashboard).
// Each plan: amount + currency it is priced in. The other currency is shown at the live rate (data/fx.js).
// Keep in step with ShopBackend/utils/serviceCatalog.js.
export const SERVICES = [
  {
    id: 'website',
    title: 'Web Development',
    tagline: 'Stunning Digital Experiences',
    description:
      'Create beautiful, responsive, and high-performing websites that convert visitors into customers. 48-hour delivery available.',
    icon: '💻',
    features: [
      'Custom Website Design',
      'Responsive UI/UX Designs',
      'E-commerce Integration',
      'CMS Management',
      'SEO & Ai Optimization',
      'FREE .lk Domains',
    ],
    image: webImg,
    color: '#8b5cf6',
    packages: [
      {
        name: 'Starter',
        amount: 120000, currency: 'LKR',
        features: [
          '5 Pages',
          'Responsive Design',
          'Basic SEO',
          'Contact Form',
          '1 Month Support',
        ],
      },
      {
        name: 'Professional',
        amount: 180000, currency: 'LKR',
        features: [
          '10 Pages',
          'E-commerce Ready',
          'Advanced SEO',
          'CMS Integration',
          '3 Months Support',
        ],
      },
      {
        name: 'Enterprise',
        amount: 250000, currency: 'LKR',
        features: [
          '20 Pages',
          'Custom Features',
          'Full SEO + Ai Optimization',
          'API Integration',
          '6 Months Support',
        ],
      },
    ],
  },

  {
    id: 'design',
    title: 'Concept Flyers & 3D Design',
    tagline: 'Creative Visual Solutions',
    description:
      'Professional design services including film posters, concert posters, and 3D designs for your marketing needs.',
    icon: '🎨',
    features: [
      'Film Posters',
      'Concert Posters',
      '3D Design',
      'Brand Identity',
      'Creative Concepts',
      'Print Ready Files',
    ],
    image: designImg,
    color: '#ec4899',
    packages: [
      {
        name: 'Basic Design',
        amount: 20, currency: 'USD',
        features: [
          'Single Poster',
          'Basic Design',
          '2 Revisions',
          'Digital Files',
        ],
      },
      {
        name: 'Professional',
        amount: 50, currency: 'USD',
        features: [
          'Multiple Designs',
          '3D Elements',
          '5 Revisions',
          'Print Ready',
        ],
      },
      {
        name: 'Enterprise',
        amount: 150, currency: 'USD',
        features: [
          'Full Campaign',
          '3D Design',
          'Unlimited Revisions',
          'Brand Guidelines',
        ],
      },
    ],
  },

  {
    id: 'software',
    title: 'Custom Software',
    tagline: 'Tailored Business Solutions',
    description:
      'Custom software solutions to streamline your business operations and solve complex challenges.',
    icon: '⚙️',
    features: [
      'Custom Solutions',
      'System Integration',
      'API Development',
      'Cloud Solutions',
      'Maintenance Support',
      'Scalable Architecture',
    ],
    image: softwareImg,
    color: '#f59e0b',
    packages: [
      {
        name: 'Starter',
        amount: 450, currency: 'USD',
        features: [
          'Basic Features',
          'Single Module',
          '6 Months Support',
          'Basic Reporting',
        ],
      },
      {
        name: 'Professional',
        amount: 600, currency: 'USD',
        features: [
          'Multiple Modules',
          'Custom Features',
          '1 Year Support',
          'Advanced Analytics',
        ],
      },
      {
        name: 'Enterprise',
        amount: 750, currency: 'USD',
        features: [
          'Full Customization',
          'All Modules',
          'Lifetime Support',
          'AI Integration',
        ],
      },
    ],
  },

  {
    id: 'mobile',
    title: 'Mobile Apps',
    tagline: 'Engage Your Mobile Audience',
    description:
      'Develop stunning native and cross-platform mobile apps that provide seamless user experiences.',
    icon: '📱',
    features: [
      'iOS & Android Development',
      'Cross-platform Apps',
      'UI/UX Design',
      'App Store Optimization',
      'Push Notifications',
      'Backend Integration',
    ],
    image: mobileImg,
    color: '#10b981',
    packages: [
      {
        name: 'Basic App',
        amount: 600, currency: 'USD',
        features: [
          'Single Platform',
          'Basic Features',
          '6 Months Updates',
          'Simple Backend',
        ],
      },
      {
        name: 'Pro App',
        amount: 900, currency: 'USD',
        features: [
          'Both Platforms',
          'Advanced Features',
          '1 Year Updates',
          'Custom Backend',
        ],
      },
      {
        name: 'Enterprise App',
        amount: 1500, currency: 'USD',
        features: [
          'All Platforms',
          'Complex Features',
          'Lifetime Updates',
          'Full Integration',
        ],
      },
    ],
  },
];

// A plan picked on the public site, carried to the dashboard
const KEY = 'wp:chosenPlan';
export const rememberPlan = (service, plan) => {
  try { sessionStorage.setItem(KEY, JSON.stringify({ service, plan, at: Date.now() })); } catch {}
};
export const chosenPlan = () => {
  try {
    const v = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    return v && Date.now() - v.at < 864e5 ? v : null;
  } catch { return null; }
};
export const forgetPlan = () => { try { sessionStorage.removeItem(KEY); } catch {} };
