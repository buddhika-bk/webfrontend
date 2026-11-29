// Monthly prices and package-specific features transcribed from the supplied Mint POS subscription screenshot.
export const mintPackages = [
  { name: 'Starter', price: 2499, label: 'Your everyday essentials', description: 'A practical starting point for keeping your store’s finances in view.', features: ['Finance summary', 'Customer credit balances'], audience: 'For everyday store operations' },
  { name: 'Growth', price: 5999, label: 'More connected operations', description: 'Bring customer balances, accounting and sales documents together.', featured: true, features: ['Customer credit balances', 'Accounting', 'Invoices and quotations'], audience: 'For growing retail teams' },
  { name: 'Enterprise', price: 12999, label: 'A wider business view', description: 'Connect your financial workflows with advanced reporting and loyalty.', features: ['Customer credit balances', 'Accounting', 'Invoices and quotations', 'Advanced tax and finance reports', 'Customer loyalty'], audience: 'For more advanced business needs' },
];

export const mintFeatureComparison = [
  { feature: 'Finance summary', plans: ['Included', 'Ask our team', 'Ask our team'] },
  { feature: 'Customer credit balances', plans: ['Included', 'Included', 'Included'] },
  { feature: 'Accounting', plans: ['Not listed', 'Included', 'Included'] },
  { feature: 'Invoices and quotations', plans: ['Not listed', 'Included', 'Included'] },
  { feature: 'Advanced tax and finance reports', plans: ['Not listed', 'Not listed', 'Included'] },
  { feature: 'Customer loyalty', plans: ['Not listed', 'Not listed', 'Included'] },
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
