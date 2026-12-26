// RestoMaster packages, limits and sample data, transcribed from the supplied RestoMaster screenshots.
export { whatsappUrl, enquiryUrl } from './mintPosContent';

const posCore = [
  'Table bills, takeaway and delivery',
  'Customer bill and KOT printing (80 mm)',
  'Kitchen display screen',
  'Food menu and beverages menu',
  'Products, stock levels and stock counts',
  'Customers and customer credit',
  'Sales dashboard and reports',
];

export const restoPackages = [
  {
    name: 'Starter',
    price: 4999,
    annual: 49998,
    label: 'Open your doors',
    description: 'Everything a single restaurant needs to take orders, run the kitchen and close the day.',
    features: [...posCore, 'Cash finance summary'],
    audience: '1 outlet · 5 staff logins · 2 registers',
  },
  {
    name: 'Growth',
    price: 9999,
    annual: 99999,
    label: 'Control food cost',
    description: 'Add recipes, purchasing and full accounting so every plate earns its place.',
    featured: true,
    features: [
      'Everything in Starter',
      'Recipes with automatic ingredient deduction',
      'Food cost, profit and low-ingredient alerts',
      'Suppliers, purchase orders and goods received',
      'Supplier bills, payments and reorder list',
      'Full accounting and chart of accounts',
      'Invoices and quotations',
    ],
    audience: 'Up to 5 outlets · 25 staff logins · 10 registers',
  },
  {
    name: 'Enterprise',
    price: 14999,
    annual: 149999,
    label: 'Run the whole group',
    description: 'Payroll, advanced finance and loyalty for multi-outlet restaurant groups.',
    features: [
      'Everything in Growth',
      'Advanced tax and finance reports',
      'HR and payroll with EPF and ETF',
      'Customer loyalty points',
      'Up to 25 outlets and 100 staff logins',
      'Up to 50 registers and devices',
      '30,000 products · 7 offline days',
    ],
    audience: 'Up to 25 outlets · 100 staff logins · 50 registers',
  },
];

const Y = 'Included';
const N = 'Not included';
export const restoComparison = [
  { group: 'Point of sale and service' },
  ...posCore.map((feature) => ({ feature, plans: [Y, Y, Y] })),
  { group: 'Kitchen and purchasing' },
  { feature: 'Recipes with automatic ingredient deduction', plans: [N, Y, Y] },
  { feature: 'Food cost, profit and low-ingredient alerts', plans: [N, Y, Y] },
  { feature: 'Suppliers, purchase orders and goods received', plans: [N, Y, Y] },
  { feature: 'Supplier bills, payments and reorder list', plans: [N, Y, Y] },
  { group: 'Finance and accounting' },
  { feature: 'Cash finance summary', plans: [Y, Y, Y] },
  { feature: 'Full accounting and chart of accounts', plans: [N, Y, Y] },
  { feature: 'Invoices and quotations', plans: [N, Y, Y] },
  { feature: 'Advanced tax and finance reports', plans: [N, N, Y] },
  { group: 'Staff and guests' },
  { feature: 'HR and payroll with EPF and ETF', plans: [N, N, Y] },
  { feature: 'Customer loyalty points', plans: [N, N, Y] },
  { group: 'Limits' },
  { feature: 'Outlets', plans: ['1', '5', '25'] },
  { feature: 'Staff logins', plans: ['5', '25', '100'] },
  { feature: 'Registers and devices', plans: ['2', '10', '50'] },
  { feature: 'Products', plans: ['500', '5,000', '30,000'] },
  { feature: 'Offline days', plans: ['1', '3', '7'] },
];

export const restoMenu = [
  { name: 'Cheese kottu', category: 'Kottu', price: 1350, stock: 83, unit: 'portions', sku: 'SG-101' },
  { name: 'Chicken biryani', category: 'Biryani and fried rice', price: 1450, stock: 72, unit: 'portions', sku: 'SG-102' },
  { name: 'Chicken kottu', category: 'Kottu', price: 1150, stock: 83, unit: 'portions', sku: 'SG-103' },
  { name: 'Chicken rice and curry', category: 'Rice and curry', price: 950, stock: 125, unit: 'portions', sku: 'SG-104' },
  { name: 'Curd and treacle', category: 'Desserts', price: 450, stock: 14, unit: 'available', sku: 'SG-105' },
  { name: 'Dhal curry', category: 'Sides', price: 250, stock: 150, unit: 'portions', sku: 'SG-106' },
  { name: 'Egg fried rice', category: 'Biryani and fried rice', price: 850, stock: 81, unit: 'portions', sku: 'SG-107' },
  { name: 'Egg hoppers (3)', category: 'Hoppers', price: 420, stock: 70, unit: 'portions', sku: 'SG-108' },
  { name: 'Fish rice and curry', category: 'Rice and curry', price: 1050, stock: 60, unit: 'portions', sku: 'SG-109' },
  { name: 'Mineral water 1 L', category: 'Beverages', price: 200, stock: 48, unit: 'available', sku: 'SG-110' },
  { name: 'Soft drink 400 ml', category: 'Beverages', price: 260, stock: 36, unit: 'available', sku: 'SG-111' },
  { name: 'Vegetable rice and curry', category: 'Rice and curry', price: 650, stock: 88, unit: 'portions', sku: 'SG-112' },
];

export const restoSales = [
  { receipt: 'POS-00364', customer: 'Walk-in', payment: 'Cash', total: 2750, type: 'Dine-in' },
  { receipt: 'POS-00363', customer: 'Walk-in', payment: 'Card', total: 1150, type: 'Takeaway' },
  { receipt: 'POS-00362', customer: 'Walk-in', payment: 'Cash', total: 1570, type: 'Dine-in' },
  { receipt: 'POS-00361', customer: 'Anika Jayasinghe', payment: 'Bank transfer', total: 1750, type: 'Delivery' },
  { receipt: 'POS-00360', customer: 'Walk-in', payment: 'Cash', total: 3000, type: 'Dine-in' },
];

export const restoTickets = [
  { id: 'KOT-00037', order: 'TAB-00005', type: 'Dine-in', table: 'T5', stage: 'new', minutes: 6, items: [['Chicken kottu', 2], ['Dhal curry', 1]] },
  { id: 'KOT-00036', order: 'POS-00365', type: 'Takeaway', table: '', stage: 'preparing', minutes: 11, items: [['Chicken biryani', 1]] },
  { id: 'KOT-00035', order: 'TAB-00003', type: 'Dine-in', table: 'T3', stage: 'ready', minutes: 18, items: [['Fish rice and curry', 1], ['Curd and treacle', 1]] },
];

// Open table bills: menu index → quantity. T5 and T3 match the kitchen tickets above.
export const restoTables = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8'];
export const restoBills = {
  T3: { id: 'TAB-00003', items: { 8: 1, 4: 1 } },
  T5: { id: 'TAB-00005', items: { 2: 2, 5: 1 } },
};

export const lkr = (value) =>
  `LKR ${Number(value).toLocaleString('en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
