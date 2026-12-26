// Content taken from the client guides in public/documents. Update both together.
const shot = (system, name, size, alt) => ({ image: `/images/${system}/guide/${name}.webp`, size, alt });
const Y = 'Y';
const no = '';

export const mintGuide = {
  theme: 'mint',
  document: {
    product: 'Mint POS', file: 'mint-pos-system-guide', pages: 19, size: '3.8 MB',
    text: 'Every Mint POS screen in plain words: what it does, where to find it and how to use it. No technical knowledge needed.',
    topics: ['One day with Mint POS', 'First-time setup', 'Selling, refunds and cash', 'Products and stock', 'Invoices and accounting', 'Who can do what, and plans'],
  },
  flow: {
    title: 'One day with Mint POS.',
    text: 'Most shops repeat the same four moments every day. Complete a sale and Mint POS updates the rest.',
    steps: [
      { title: 'Morning: open the drawer', text: 'Sign in with your own login, choose Open session and enter the starting cash.' },
      { title: 'All day: sell', text: 'Tap, search or scan the items. Take cash, card or bank transfer, then give the receipt.' },
      { title: 'When needed: look after the shop', text: 'Receive goods when stock is low, refund a return, or record cash taken from the drawer.' },
      { title: 'Evening: close and check', text: 'Count the cash, close the session and explain any difference. Then read your reports.' },
    ],
    note: 'After one sale, stock goes down, the drawer goes up if the customer paid cash, loyalty points are added if you use them, and reports update.',
  },
  screens: {
    title: 'The screens you will use.',
    text: 'Real Mint POS screens with sample shop data.',
    items: [
      { name: 'Selling', title: 'Sell in a few taps', points: ['Search, scan a barcode or tap a product', 'Choose a customer if you want to; it is optional', 'Change quantities and give discounts', 'Split one payment between cash and card', 'Mint POS works out the change'], ...shot('mint-pos', 'selling', [1687, 1175], 'Mint POS point of sale with a product grid and a current order') },
      { name: 'Cash drawer', title: 'Know what should be in the drawer', points: ['Open a session with your starting cash', 'Record cash in and cash out with a reason', 'Count and close at the end of the shift', 'Any difference shows straight away'], ...shot('mint-pos', 'cash-drawer', [1687, 752], 'Mint POS cash sessions screen with an open drawer') },
      { name: 'Refunds', title: 'Refund part or all of a sale', points: ['Open the old receipt in Sales', 'Choose how many of each item came back', 'Write the reason', 'Only an owner, admin or manager can refund'], ...shot('mint-pos', 'refund', [935, 893], 'Mint POS refund form with a quantity for each item') },
      { name: 'Quotations', title: 'From a price offer to an invoice', points: ['Send a quotation as a PDF', 'Turn an accepted quotation into an invoice', 'Take payment in parts until it is settled', 'Included in Growth and Enterprise'], ...shot('mint-pos', 'quotation', [921, 1165], 'Mint POS new quotation form') },
      { name: 'Reports', title: 'See how the shop is doing', points: ['Look at 7, 14 or 30 days', 'Net sales, average sale and payment types', 'Best-selling products', 'Export the figures'], ...shot('mint-pos', 'reports', [1687, 1024], 'Mint POS reports with a sales chart and payment types') },
      { name: 'Android register', title: 'Keep selling when the internet drops', points: ['Sell from an Android phone or tablet', 'Sales are kept on the device while it is offline', 'They are sent to your workspace when it reconnects', 'Offline for 1, 3 or 7 days, depending on your plan'], ...shot('mint-pos', 'devices', [1687, 640], 'Mint POS devices screen showing two registered Android devices') },
      { name: 'Your brand', title: 'Make it look like your shop', points: ['Add your own logo', 'Choose your colours (paid plans)', 'Write your receipt message', 'Choose which payment types you accept'], ...shot('mint-pos', 'branding', [1687, 1024], 'Mint POS business settings with logo and theme colours') },
    ],
  },
  roles: {
    title: 'Each person sees only what they need.',
    text: 'Choose a role when you add a team member. Everyone gets their own login.',
    columns: ['Owner', 'Admin', 'Manager', 'Cashier', 'Inventory', 'Accountant', 'Viewer'],
    rows: [
      ['Sell and take payment', Y, Y, Y, Y, no, no, no],
      ['Refund a sale', Y, Y, Y, no, no, no, no],
      ['Cash drawer', Y, Y, Y, Y, no, no, no],
      ['Add or edit products', Y, Y, Y, no, no, no, no],
      ['Change stock', Y, Y, Y, no, Y, no, no],
      ['Customers', Y, Y, Y, Y, no, Y, 'view'],
      ['Reports', Y, Y, Y, no, no, Y, 'view'],
      ['Accounting and invoices', Y, Y, no, no, no, Y, 'view'],
      ['Team, stores, settings', Y, Y, no, no, no, no, no],
    ],
    note: 'For accounting and invoices, an accountant or viewer needs access to all stores, not just one.',
  },
  setup: {
    title: 'Ready to sell in six steps.',
    text: 'Do these once, in this order. Have your product list, stock count, staff emails and logo ready.',
    steps: [
      ['Add your shop details', 'Name, phone, currency, tax rate, receipt message and logo.'],
      ['Check your stores', 'The first store is already there. Add one for each extra branch.'],
      ['Add your products', 'Name, item code, selling price and cost.'],
      ['Enter your stock', 'New products start at zero, so type how many you have now.'],
      ['Add your staff', 'Give each person a login, a role and a store.'],
      ['Open the drawer', 'Enter your starting cash and make the first sale.'],
    ],
  },
};

export const restoGuide = {
  theme: 'resto',
  document: {
    product: 'RestoMaster', file: 'restomaster-system-guide', pages: 22, size: '5.5 MB',
    text: 'Your restaurant explained from A to Z: every screen, every button and how it all works together. No computer knowledge needed.',
    topics: ['Follow one plate of kottu', 'Set up in 7 steps', 'Table orders and bills', 'The kitchen screen', 'Menu, stock and suppliers', 'Accounts, salaries and staff'],
  },
  flow: {
    title: 'Follow one plate of kottu.',
    text: 'One order explains the whole system. You do four of the eight steps; RestoMaster and the kitchen do the rest.',
    steps: [
      { title: 'Guest orders', text: 'The waiter chooses table T3 and taps 2 cheese kottu.', you: true },
      { title: 'Kitchen slip prints', text: 'The KOT goes to the kitchen and the bill stays open.' },
      { title: 'Kitchen cooks', text: 'The order stays on the kitchen screen until it is served.', you: true },
      { title: 'Stock goes down', text: 'Flour, eggs and vegetables come off your stock as soon as the order is sent.' },
      { title: 'Guest asks for the bill', text: 'One bill prints with every item from every round.', you: true },
      { title: 'Payment is taken', text: 'Cash, card or bank. Cash is added to the drawer total.', you: true },
      { title: 'Accounts are updated', text: 'The sale is written into your books without typing.' },
      { title: 'You see the result', text: 'Sales, best sellers and low stock, all in one place.' },
    ],
  },
  screens: {
    title: 'From the table to the books.',
    text: 'Real RestoMaster screens with a sample restaurant.',
    items: [
      { name: 'Tables', title: 'One open bill for each table', points: ['White tables are free; gold tables have an open bill', 'Hold the bill and print the KOT', 'Add another round and only the new items print', 'Close the bill to print one full bill', 'Takeaway and delivery are paid straight away'], ...shot('restomaster', 'tables', [1700, 1075], 'RestoMaster point of sale with table T5 open and its running bill') },
      { name: 'Kitchen', title: 'The next order is always clear', points: ['New orders arrive by themselves, with a sound', 'Amber after 10 minutes, red after 20', 'Move each order from New to Preparing, Ready and Served', 'Undo a wrong tap or print the slip again'], ...shot('restomaster', 'kitchen', [1700, 1274], 'RestoMaster kitchen display with new, preparing and ready orders') },
      { name: 'Recipes', title: 'Know what every plate costs', points: ['List the ingredients in one portion', 'See the cost, profit and cost percentage', 'Each order takes the ingredients off your stock', 'See how many portions you can still make'], ...shot('restomaster', 'recipe', [1003, 1251], 'RestoMaster food item form with ingredients, cost and profit') },
      { name: 'Suppliers', title: 'Buy what you need, on time', points: ['Reorder what is low with one button', 'Record what really arrived, even part of an order', 'See what you owe each supplier', 'Record what you have paid'], ...shot('restomaster', 'suppliers', [1700, 1274], 'RestoMaster suppliers screen with the amount payable') },
      { name: 'Cash drawer', title: 'Close the day without guessing', points: ['Count the starting cash and open the drawer', 'Record cash in and cash out', 'Count and close at night', 'RestoMaster shows any difference'], ...shot('restomaster', 'cash-drawer', [1700, 1039], 'RestoMaster cash sessions with the current drawer') },
      { name: 'Accounting', title: 'Books that write themselves', points: ['Every sale is added to your accounts', 'Bills, expenses and banking in one place', 'Profit and loss, and balance sheet', 'Quotations that turn into invoices'], ...shot('restomaster', 'accounting', [1700, 1073], 'RestoMaster accounting overview with income, expenses and net income') },
      { name: 'Salaries', title: 'Pay your team each month', points: ['Keep salary details for each employee', 'Run payroll for all staff together', 'EPF and ETF are worked out for you', 'Salaries go into your accounts'], ...shot('restomaster', 'payroll', [1700, 704], 'RestoMaster HR and payroll screen with a payroll run') },
    ],
  },
  roles: {
    title: 'A login for every job.',
    text: 'Give each person their own login, with only the screens they need.',
    columns: ['Take orders', 'Kitchen screen', 'Customers', 'Menu and stock', 'Sales reports', 'Accounts', 'Salaries'],
    rows: [
      ['Owner / Admin', Y, Y, Y, Y, Y, Y, Y],
      ['Manager', Y, Y, Y, Y, Y, no, no],
      ['Cashier', Y, 'view', Y, no, no, no, no],
      ['Kitchen', no, Y, no, no, no, no, no],
      ['Inventory', no, no, no, Y, no, no, no],
      ['Accountant', no, no, Y, no, Y, Y, Y],
      ['Viewer', no, 'view', 'view', 'view', 'view', 'view', 'view'],
    ],
    note: 'Refunds, and removing an item from an open bill, need a manager, admin or owner.',
  },
  setup: {
    title: 'Set up in seven steps.',
    text: 'Do these once, in this order. After that you are ready to sell.',
    steps: [
      ['Your details', 'Business name, phone, tax rate, payment types, bill message and logo.'],
      ['Your branches', 'One is ready for you. Add more if you have them.'],
      ['Your staff', 'Give each person their own login and job.'],
      ['Your ingredients', 'Rice, chicken, oil: measured in kg, litres or pieces.'],
      ['Your opening stock', 'Type how much of each item you have today.'],
      ['Your menu', 'Name, price, and how much of each ingredient one portion uses.'],
      ['Your tables', 'Type the names with commas: T1, T2, Garden 1.'],
    ],
  },
};

export const salonGuide = {
  theme: 'salon',
  document: {
    product: 'SalonFlow', file: 'salonflow-system-guide', pages: 13, size: '2.7 MB',
    text: 'Your salon from booking to report. A simple guide to every screen: what it does, where to click and what happens next.',
    topics: ['How SalonFlow works', 'Five steps before you start', 'Online booking and calendar', 'Checkout and the register', 'Stock and purchasing', 'Finance, reports and settings'],
  },
  flow: {
    title: 'Three lines that meet at checkout.',
    text: 'Your clients, your money and your stock each have their own path. One checkout updates all three.',
    lines: [
      { name: 'Client line', color: '#a73816', text: 'A client books, arrives, is served, pays and gets a receipt. Every visit stays in their profile.', stops: ['Book', 'Confirm', 'Check in', 'Service', 'Checkout', 'Receipt', 'History'] },
      { name: 'Money line', color: '#1d6b52', text: 'Open the register, take payments all day, count the cash at closing, then read your reports.', stops: ['Open register', 'Checkout', 'Close register', 'Reports'] },
      { name: 'Stock line', color: '#86600f', text: 'Order products and receive them. Each sale lowers the stock, and you are warned when it runs low.', stops: ['Order', 'Receive', 'On the shelf', 'Checkout', 'Low stock'] },
    ],
    note: 'When you complete a sale, SalonFlow creates the invoice number, lowers the product stock and updates your reports.',
  },
  screens: {
    title: 'A look inside the salon.',
    text: 'Real SalonFlow screens with a sample studio.',
    items: [
      { name: 'Online booking', title: 'Clients book without a login', points: ['Share one link to your booking page', 'Clients see only times when a suitable stylist is free', 'Each request waits as Pending until you confirm it', 'You choose the notice needed and how far ahead clients can book'], ...shot('salonflow', 'online-booking', [979, 1868], 'SalonFlow online booking page with a service, stylist and available times') },
      { name: 'Calendar', title: 'No double bookings', points: ['See the week or the day, by stylist', 'Breaks, leave and closing times are blocked', 'Move each visit from Confirmed to Checked in to Completed', 'Record a cancellation or no-show with the reason'], ...shot('salonflow', 'calendar', [1300, 900], 'SalonFlow weekly appointment calendar') },
      { name: 'Checkout', title: 'Services and products on one bill', points: ['Sell with or without an appointment', 'Split a payment between cash, card and bank', 'Hold a sale and come back to it', 'Only an owner or admin can discount or refund'], ...shot('salonflow', 'checkout', [1500, 862], 'SalonFlow point of sale with services, products and the current sale') },
      { name: 'Stock', title: 'Know what is on the shelf', points: ['Set a reorder level for each product', 'Receive all or part of a supplier order', 'Every change is kept in the movement ledger', 'Adjust stock with a reason'], ...shot('salonflow', 'stock', [1300, 900], 'SalonFlow inventory list with stock levels') },
      { name: 'Finance', title: 'Invoices without the typing', points: ['Every completed sale becomes an invoice', 'Record your expenses beside them', 'Open any invoice again later'], ...shot('salonflow', 'finance', [1300, 900], 'SalonFlow finance screen with invoices') },
      { name: 'Reports', title: 'See how the salon is doing', points: ['Choose any dates, up to one year', 'Daily revenue, tax, refunds and payment types', 'Stock reports too', 'Export as CSV'], ...shot('salonflow', 'reports', [1300, 900], 'SalonFlow reports with daily revenue and a sales summary') },
    ],
  },
  roles: {
    title: 'Who can use what.',
    text: 'Give each person the role that fits their job.',
    columns: ['Owner', 'Admin', 'Reception', 'Stylist', 'Stock manager', 'Cashier'],
    rows: [
      ['Dashboard', Y, Y, 'no money', no, no, no],
      ['Appointments', Y, Y, Y, 'own only', no, no],
      ['Customers', Y, Y, Y, no, no, 'add only'],
      ['Staff', Y, Y, 'view', 'view', no, no],
      ['Services', Y, Y, 'view', 'view', 'view', 'view'],
      ['Point of sale', Y, Y, Y, no, no, Y],
      ['Discounts and refunds', Y, Y, no, no, no, no],
      ['Inventory and purchasing', Y, Y, no, no, Y, no],
      ['Finance and reports', Y, Y, no, no, no, no],
      ['Integrations and settings', Y, Y, no, no, no, no],
      ['Create logins', Y, no, no, no, no, no],
    ],
    note: 'No money: sales figures are hidden. Own only: a stylist sees and updates only their own appointments. Add only: can add and pick clients.',
  },
  setup: {
    title: 'Five steps before you start.',
    text: 'Do these once, in this order. After that, clients can book.',
    steps: [
      ['Salon details and hours', 'Name, phone, address, tax, opening days and times.'],
      ['Services', 'Each treatment with its price and length.'],
      ['Team', 'Each stylist, the services they do and their work hours.'],
      ['Products', 'The items you sell and how many you have.'],
      ['Logins', 'An email, a password and a role for each person.'],
    ],
  },
};

const step = (title, text) => ({ title, text });
export const oneGuide = {
  theme: 'one',
  document: {
    product: 'Webpoint One', file: 'webpoint-one-system-guide', pages: 26, size: '2.3 MB',
    text: 'What each part does, how work flows and exactly where to click. All 27 apps and 43 how-to guides, with no technical knowledge needed.',
    topics: ['Your first day', 'Getting around the workspace', 'How your work flows', 'Each app, step by step', 'Common questions', 'Words you will meet'],
  },
  flow: {
    title: 'How your work flows.',
    text: 'Information is entered once and moves on by itself. Pick a job to see its steps.',
    workflows: [
      { name: 'Order to cash', text: 'A customer buys from you. You quote, invoice, make anything missing, deliver and get paid.', steps: [step('Quote', 'Create an estimate in Sales.'), step('Invoice', 'Turn the order into an invoice.'), step('Reserve stock', 'Happens automatically.'), step('Make the shortfall', 'The factory is asked for whatever is missing.'), step('Deliver', 'Choose the vehicle and driver.'), step('Collect payment', 'Record it on the invoice.'), step('Post to books', 'Finance updates automatically.')] },
      { name: 'Procure to pay', text: 'You buy from a supplier. Order, get approval, check the goods when they arrive, then pay.', steps: [step('Raise a purchase', 'Add the supplier, items and prices.'), step('Approve', 'Top management approves the order.'), step('Verify the goods', 'The stock manager checks what arrived.'), step('Stock in', 'Happens automatically.'), step('Schedule payment', 'Plan it in Bills & payments.'), step('Pay the supplier', 'Cash, card, transfer or cheque.'), step('Post to books', 'Finance updates automatically.')] },
      { name: 'Make to stock or order', text: 'Your factory makes products. Set the recipe once, then plan, produce, check quality and add to stock.', steps: [step('Recipe', 'List the materials for one product.'), step('Plan materials', 'See what to buy or make.'), step('Production order', 'Choose the product and quantity.'), step('Issue materials', 'From the raw-material store.'), step('Quality check', 'Record the result.'), step('Finished goods', 'Into the finished-goods store.'), step('Know the cost', 'Materials, labour and overheads.')] },
      { name: 'A day at the till', text: 'A cashier’s day in a showroom, from opening the drawer to the signed closing report.', steps: [step('Open the shift', 'Enter the opening cash.'), step('Scan and sell', 'Barcodes, discounts and loyalty.'), step('Take payment', 'Cash, card or voucher.'), step('Cash up', 'Count the drawer.'), step('Reconcile', 'Match the sales.'), step('Daily closing PDF', 'Signed and stored.')] },
      { name: 'Hire to pay', text: 'From hiring a new person to paying their salary every month.', steps: [step('Hiring request', 'Ask for a new person.'), step('Recruit', 'Follow the candidates.'), step('Onboard', 'Complete the new-hire steps.'), step('Attendance and leave', 'Mark days and approve leave.'), step('Run payroll', 'EPF, ETF and deductions are worked out.'), step('Payslips and posting', 'Finance updates automatically.')] },
      { name: 'Instalment sale', text: 'Selling on easy payments and collecting the money on routes.', steps: [step('Agreement', 'Customer, item, down payment and instalments.'), step('Schedule', 'Made automatically.'), step('Route and collector', 'Decide who collects where.'), step('Collect', 'Record each payment.'), step('Settle the day', 'Record the cash handed in.'), step('Follow up arrears', 'See who is late.')] },
    ],
  },
  roles: {
    title: 'Ten ready-made roles.',
    text: 'A role decides which apps and buttons each person can use. You can change roles at any time.',
    list: [
      ['Administrator', 'Everything, including users and settings'],
      ['Top Management', 'Approvals and all reports'],
      ['Branch Manager', 'One branch, its sales and staff'],
      ['Cashier', 'The till and customer inbox'],
      ['Accountant', 'Finance and payments'],
      ['Stock Manager', 'Verifies goods and stock'],
      ['Storekeeper', 'Transfers and counts'],
      ['Factory Manager', 'Production and quality'],
      ['Factory Supervisor', 'Raises purchases and orders'],
      ['HR Manager', 'Employees and payroll'],
    ],
    note: 'Head office, factory and showrooms share one system. Staff see their own branch; managers can switch branch or see them all.',
  },
  setup: {
    title: 'Your first day, in six steps.',
    text: 'Do these once, in this order, and the system is ready to use.',
    steps: [
      ['Add your branches', 'Head office, factory and showrooms.'],
      ['Create staff logins', 'With a branch and a role for each person.'],
      ['Add your products', 'Name, category, unit and selling price.'],
      ['Add customers and suppliers', 'With credit limits where you need them.'],
      ['Set up accounts', 'Your chart of accounts in Finance.'],
      ['Start selling', 'Make a new invoice or open the till.'],
    ],
  },
};
