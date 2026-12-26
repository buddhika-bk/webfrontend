// Prices come from the supplied subscription screenshot; features and limits from the client guide (page 17).
export const mintPackages = [
  { name: 'Starter', price: 2499, label: 'Your everyday essentials', description: 'Sell, count stock and see your cash and profit in one shop.', features: ['Selling, stock, customers and reports', 'Customer credit', 'Finance summary', 'Android register, 1 day offline', '500 products'], audience: '1 store, 5 team members, 2 Android devices' },
  { name: 'Growth', price: 5999, label: 'More connected operations', description: 'Add quotations, invoices and full accounting as you open more stores.', featured: true, features: ['Everything in Starter', 'Invoices and quotations', 'Full accounting', 'Android register, 3 days offline', '5,000 products'], audience: '5 stores, 25 team members, 10 Android devices' },
  { name: 'Enterprise', price: 12999, label: 'A wider business view', description: 'Add loyalty points and detailed finance reports across many stores.', features: ['Everything in Growth', 'Customer loyalty points', 'Detailed cash flow and sales tax', 'Android register, 7 days offline', '30,000 products'], audience: '25 stores, 100 team members, 50 Android devices' },
];

const Y = 'Included';
const N = 'Not included';
export const mintFeatureComparison = [
  { feature: 'Selling, stock, customers, team and reports', plans: [Y, Y, Y] },
  { feature: 'Android register', plans: [Y, Y, Y] },
  { feature: 'Customer credit', plans: [Y, Y, Y] },
  { feature: 'Finance summary', plans: [Y, 'In Accounting', 'In Accounting'] },
  { feature: 'Invoices and quotations', plans: [N, Y, Y] },
  { feature: 'Full accounting', plans: [N, Y, Y] },
  { feature: 'Detailed cash flow and sales tax', plans: [N, N, Y] },
  { feature: 'Customer loyalty', plans: [N, N, Y] },
  { feature: 'Stores', plans: ['1', '5', '25'] },
  { feature: 'Team members', plans: ['5', '25', '100'] },
  { feature: 'Android devices', plans: ['2', '10', '50'] },
  { feature: 'Products', plans: ['500', '5,000', '30,000'] },
  { feature: 'Days selling offline', plans: ['1', '3', '7'] },
];

const configuredUrl = import.meta.env.VITE_MINT_POS_TRIAL_URL?.trim();
function safeDownloadUrl(value) {
  if (!value) return null;
  try {
    const url = new URL(value, window.location.origin);
    return url.protocol === 'https:' || (url.origin === window.location.origin && url.protocol === 'http:') ? url.href : null;
  } catch { return null; }
}

export const mintTrial = {
  url: safeDownloadUrl(configuredUrl),
  platform: import.meta.env.VITE_MINT_POS_TRIAL_PLATFORM?.trim() || '',
  duration: import.meta.env.VITE_MINT_POS_TRIAL_DURATION?.trim() || '',
};

export const salesEmail = 'info@webpoint.lk';
export const mintWhatsAppNumber = '94707312180';
export function whatsappUrl(message = 'Hi WebPoint.lk, I would like to try Mint POS. Please share trial access and package details.') {
  return `https://wa.me/${mintWhatsAppNumber}?text=${encodeURIComponent(message)}`;
}
export function enquiryUrl(subject, body = '') {
  return `mailto:${salesEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
