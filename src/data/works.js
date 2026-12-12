// Everything WebPoint.lk has made, in one place.
// Used by the Portfolio page, the Home "demos" section and the Web Development page.
const P = '/images/portfolio';

export const demos = [
  { key: 'perfume', path: '/demoperfume', label: 'L’ESSENCE Perfume House', tag: '3D scroll', note: 'A bottle that opens, glows and travels through five scenes as you scroll.' },
  { key: 'phone', path: '/demophone', label: 'NOVA Phone Store', tag: 'Live 3D', note: 'Turn the phone in 3D, switch colour and storage, watch the price change.' },
  { key: 'shop', path: '/demoshop', label: 'AURA Fashion Store', tag: 'Online store', note: 'A full storefront with collections, lookbook, search and a working bag.' },
  { key: 'salon', path: '/demosaloon', label: 'Blossom Beauty Salon', tag: 'Salon', note: 'Services, stylists and an online booking flow in a calm, light design.' },
  { key: 'shoe', path: '/demoshoe', label: 'AERO Running Shoes', tag: 'Product page', note: 'Drag to rotate, tap the hotspots, pick a colour and size.' },
  { key: 'bag', path: '/demobag', label: 'MAISON Leather Bags', tag: 'Product page', note: 'A boutique product page with zoom, variants and craft story.' },
  { key: 'dress', path: '/demodress', label: 'DressPoint Dress Page', tag: 'Fashion', note: 'Lookbook photography, size chart and colour options.' },
  { key: 'cart', path: '/democard', label: 'Cart & Checkout', tag: 'Checkout', note: 'Four clear steps from bag to done, with promo codes and delivery.' },
].map((d) => ({ ...d, image: `${P}/demo-${d.key}.webp`, mobile: `${P}/demo-${d.key}-m.webp` }));

export const systems = [
  { key: 'mint', name: 'Mint POS', kind: 'Retail & business', accent: '#34d399', path: '/mint-pos', lkr: 2499, text: 'Checkout, stock, customers and reports for shops that want a clearer view of the day.', points: ['Checkout & inventory', 'Customer workflows', 'Business reports'] },
  { key: 'salonflow', name: 'SalonFlow', kind: 'Salons & beauty studios', accent: '#fb923c', path: '/salonflow', lkr: 5999, text: 'Bookings, people, services and payments for a salon, moving together.', points: ['Appointments & clients', 'Staff & services', 'Checkout & operations'] },
  { key: 'resto', name: 'RestoMaster', kind: 'Restaurants & cafés', accent: '#f87171', path: '/restomaster', lkr: 4999, text: 'Every table and every ticket: POS, kitchen display, recipes, stock and accounts.', points: ['POS & kitchen display', 'Recipes & food cost', 'Accounts & payroll'] },
  { key: 'one', name: 'Webpoint One', kind: 'ERP business suite', accent: '#818cf8', path: '/webpoint-one', lkr: 10999, text: 'A whole company in one workspace, from sales and manufacturing to HR and finance.', points: ['12 business apps', 'Multi-branch control', 'HR, payroll & finance'] },
  { key: 'lms', name: 'Webpoint LMS', kind: 'Learning management', accent: '#facc15', path: '/webpoint-lms', lkr: 8999, text: 'Lessons, practice, tutes and progress for every student, with a built-in tutor.', points: ['Lessons & practice', 'Student progress', 'Tutor & messages'] },
].map((s) => ({ ...s, image: `${P}/system-${s.key}.webp` }));

// Order = down each of the three columns on the portfolio wall (client campaigns on top).
export const creative = [
  { key: 'september', title: 'September', kind: 'Film campaign', text: 'Main poster, social creatives and visual branding for the film release.', w: 900, h: 1125 },
  { key: 'ahasa-night', title: 'Ahasa Tharam', kind: 'Film campaign', text: 'Theatrical poster with the full cast line-up.', w: 900, h: 1273 },
  { key: 'kpop-tickets', title: 'Sweet Day: Tickets Poster', kind: 'Event promotion', text: 'Full event poster with ticket prices, outlets and partners.', w: 900, h: 1217 },
  { key: 'september-glass', title: 'September: Broken Glass', kind: 'Film campaign', text: 'Teaser poster built around a cracked-glass portrait.', w: 900, h: 1273 },
  { key: 'kpop', title: 'Sweet Day K-pop Concert', kind: 'Event promotion', text: 'Launch poster for the Colombo show.', w: 900, h: 1125 },
  { key: 'kpop-stage', title: 'Sweet Day: Stage Map', kind: 'Event promotion', text: 'Seating plan and ticket guide for social media.', w: 900, h: 900 },
  { key: 'ahasa-garden', title: 'Ahasa Tharam: Garden', kind: 'Film campaign', text: 'Romantic key art with custom Sinhala title lettering.', w: 900, h: 1125 },
  { key: 'kpop-koko', title: 'Sweet Day: Buy Now, Pay Later', kind: 'Event promotion', text: 'Ticket offer post with the Koko instalment plan.', w: 900, h: 900 },
  { key: 'kpop-countdown', title: 'Sweet Day: 1 More Day', kind: 'Event promotion', text: 'Countdown post for the day before the show.', w: 900, h: 900 },
  { key: 'ikka', title: 'Ikka', kind: 'Film campaign', text: 'Main poster concepts, social creatives and complete visual branding.', w: 900, h: 1420 },
  { key: 'september-cast', title: 'September: The Cast', kind: 'Film campaign', text: 'Cast poster introducing every lead character.', w: 900, h: 1273 },
  { key: 'kpop-today', title: 'Sweet Day: Today Is the Day', kind: 'Event promotion', text: 'Show-day post for social media.', w: 900, h: 900 },
  { key: 'september-family', title: 'September: Final Poster', kind: 'Film campaign', text: 'Theatre poster with the main characters.', w: 900, h: 1273 },
].map((c) => ({ ...c, image: `${P}/creative-${c.key}.webp` }));
