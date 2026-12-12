export const ORDER_STATUSES = {
  'trial-requested': { label: 'Trial requested', tone: 'amber' },
  trial: { label: 'Free trial', tone: 'blue' },
  'trial-expired': { label: 'Trial expired', tone: 'red' },
  active: { label: 'Active', tone: 'green' },
  cancelled: { label: 'Cancelled', tone: 'grey' },
};

export const orderStatus = (s) => ORDER_STATUSES[s] || { label: s, tone: 'grey' };

export const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

export const lkr = (n) => `LKR ${Number(n || 0).toLocaleString('en-LK')}`;
