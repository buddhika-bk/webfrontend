import { useRef, useState } from 'react';
import { FiArrowRight, FiBarChart2, FiBox, FiCheckCircle, FiChevronRight, FiCreditCard, FiDollarSign, FiDownload, FiExternalLink, FiFileText, FiGrid, FiHome, FiMoon, FiPlus, FiRefreshCw, FiSearch, FiShoppingCart, FiSun, FiUsers, FiX } from 'react-icons/fi';
import SystemLogo from '../../components/SystemLogo';
import s from './MintWorkspace.module.css';
import MintExtraScreens from './MintExtraScreens';

const screens = [
  { name: 'Overview', icon: FiGrid, image: 'overview', darkImage: 'overview-dark' },
  { name: 'Point of sale', icon: FiShoppingCart, image: 'point-of-sale' },
  { name: 'Sales', icon: FiFileText, image: 'sales' },
  { name: 'Products', icon: FiBox, image: 'products' },
  { name: 'Inventory', icon: FiBox, image: 'inventory' },
  { name: 'Customers', icon: FiUsers, image: 'customers' },
  { name: 'Loyalty', icon: FiUsers, image: 'loyalty' },
  { name: 'Accounting', icon: FiHome, image: 'accounting' },
  { name: 'Reports', icon: FiBarChart2, image: 'reports' },
  { name: 'Cash sessions', icon: FiDollarSign, image: 'cash-sessions' },
  { name: 'Team', icon: FiUsers, image: 'team' },
  { name: 'Subscription', icon: FiCreditCard, image: 'subscription' },
];
const products = [
  { name: 'Banana Bunch', category: 'Fresh produce', price: 310, stock: 32, sku: 'GB-003' },
  { name: 'Coconut Milk 400 ml', category: 'Pantry', price: 375, stock: 4, sku: 'GB-007' },
  { name: 'Free-Range Eggs 10 pack', category: 'Dairy', price: 840, stock: 18, sku: 'GB-004' },
  { name: 'Fresh Whole Milk 1 L', category: 'Dairy', price: 540, stock: 24, sku: 'GB-002' },
  { name: 'Keeri Samba Rice 5 kg', category: 'Pantry', price: 2190, stock: 42, sku: 'GB-001' },
  { name: 'Laundry Powder 1 kg', category: 'Household', price: 1190, stock: 19, sku: 'GB-008' },
  { name: 'Lime Sparkling Water', category: 'Beverages', price: 250, stock: 36, sku: 'GB-006' },
  { name: 'Red Lentils 1 kg', category: 'Pantry', price: 670, stock: 48, sku: 'GB-005' },
  { name: 'Sourdough Sandwich Loaf', category: 'Bakery', price: 790, stock: 3, sku: 'GB-009' },
];
const originalSales = [
  { receipt: 'POS-00180', date: '2026-11-21', customer: 'Anika Jayasinghe', payment: 'Cash', total: 2190 },
  { receipt: 'POS-00181', date: '2026-11-21', customer: 'Ishan Silva', payment: 'Card', total: 540 },
  { receipt: 'POS-00179', date: '2026-11-20', customer: 'Nimali Fernando', payment: 'Bank transfer', total: 375 },
  { receipt: 'POS-00178', date: '2026-11-20', customer: 'Ishan Silva', payment: 'Cash', total: 250 },
  { receipt: 'POS-00177', date: '2026-11-20', customer: 'Anika Jayasinghe', payment: 'Card', total: 670 },
];
const lkr = value => `LKR ${value.toLocaleString('en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function Stat({ label, value, icon: Icon = FiDollarSign, note }) {
  return <div className={s.stat} style={{backgroundColor:"var(--surface)"}}><span><Icon aria-hidden="true" />{label}</span><strong>{value}</strong><small>{note || 'Sample workspace data'}</small></div>;
}

export default function MintWorkspace() {
  const [screen, setScreen] = useState('Overview');
  const [view, setView] = useState('interactive');
  const [dark, setDark] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const contentRef = useRef(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All items');
  const [cart, setCart] = useState({});
  const [customer, setCustomer] = useState('Walk-in customer');
  const [payment, setPayment] = useState('Cash');
  const [sales, setSales] = useState(originalSales);
  const [status, setStatus] = useState('');
  const [receipt, setReceipt] = useState(null);
  const [period, setPeriod] = useState('14');
  const [accountTab, setAccountTab] = useState('Overview');
  const current = screens.find(item => item.name === screen);
  const filtered = products.filter(p => (category === 'All items' || p.category === category) && `${p.name} ${p.sku}`.toLowerCase().includes(search.toLowerCase()));
  const cartItems = Object.entries(cart).filter(([, quantity]) => quantity > 0);
  const quantity = cartItems.reduce((sum, [, count]) => sum + count, 0);
  const total = cartItems.reduce((sum, [index, count]) => sum + products[index].price * count, 0);
  const sampleTotal = sales.reduce((sum, sale) => sum + sale.total, 0);
  function choose(name) { if (contentRef.current) contentRef.current.scrollTop = 0; setScreen(name); setSearch(''); setCategory('All items'); setStatus(''); }
  function add(index) { setCart(prev => ({ ...prev, [index]: Math.min((prev[index] || 0) + 1, products[index].stock) })); setStatus(`${products[index].name} added to the sample order.`); }
  function completeSale() {
    if (!quantity) return;
    const sale = { receipt: `DEMO-${sales.length + 1}`, date: new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Colombo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()), customer, payment, total };
    setSales(previous => [sale, ...previous]); setCart({}); setReceipt(sale); setStatus('Demo sale completed. No payment was taken. See it in Sales history.');
  }
  function exportCsv() {
    const rows = [['Receipt', 'Date', 'Customer', 'Payment', 'Total LKR'], ...sales.map(row => [row.receipt, row.date, row.customer, row.payment, row.total])];
    const blob = new Blob([rows.map(row => row.map(value => `"${String(value).replaceAll('"', '""')}"`).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = 'mint-pos-demo-sales.csv'; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); setStatus('Sample sales exported as CSV.');
  }
  return <div className={s.showcase} id="preview">
    <div className={s.previewBar}><div><span className={s.previewLabel}>EXPLORE MINT POS</span><h2>Your whole store. One workspace.</h2></div><div className={s.viewSwitch} role="group" aria-label="Preview type"><button aria-pressed={view === 'interactive'} onClick={() => setView('interactive')}>Try the demo</button><button aria-pressed={view === 'screenshots'} onClick={() => setView('screenshots')}>Actual screens</button></div></div>
    <div className={s.workspace} style={{backgroundColor:"var(--bg)"}} data-dark={dark ? 'true' : 'false'}>
      <aside className={s.sidebar} style={{backgroundColor:"var(--surface)"}}><div className={s.store}><SystemLogo id="mint-pos" size={34} /><div><strong>Green Basket</strong><small>Demo workspace</small></div></div><div className={s.storePill}><FiHome />Main Store<FiChevronRight /></div><small className={s.navLabel}>WORKSPACE</small><nav aria-label="Mint product screens">{screens.map(({ name, icon: Icon }) => <button key={name} onClick={() => choose(name)} aria-current={screen === name ? 'page' : undefined} style={{backgroundColor:screen === name ? (dark ? "#c4fa68" : "var(--soft)") : "transparent"}}><Icon />{name}</button>)}</nav><div className={s.user}><span>SP</span><div><strong>Sam Perera</strong><small>Owner · sample account</small></div></div></aside>
      <div className={s.surface}><div className={s.topbar}><span>Workspace <FiChevronRight /><strong>{screen}</strong></span><div>{<button onClick={() => setDark(!dark)} aria-pressed={dark}>{dark ? <FiSun /> : <FiMoon />}{dark ? 'Light mode' : 'Dark mode'}</button>}<span className={s.topStore}><FiHome />Main Store</span></div></div>
        {view === 'screenshots' ? <div className={s.screenshotView}><img src={`/images/mint-pos/${(dark && current.darkImage ? current.darkImage : current.image)}.png`} alt={`Actual Mint POS ${screen} screen provided by WebPoint`} width="1880" height="965" loading="lazy" /><a href={`/images/mint-pos/${(dark && current.darkImage ? current.darkImage : current.image)}.png`} target="_blank" rel="noreferrer">Open full-size {screen.toLowerCase()} screenshot <FiExternalLink /></a></div> : <div className={s.content} ref={contentRef} tabIndex={0} aria-label={`${screen} demo content`}>
          <div className={s.heading}><div><h3>{screen === 'Sales' ? 'Sales history' : screen}</h3><p>{screen === 'Overview' ? 'Here’s what’s happening at your store.' : screen === 'Accounting' ? 'Green Basket Supermarket · LKR' : screen === 'Sales' ? 'Review receipts, payments and completed demo sales.' : 'Main Store · interactive sample workspace'}</p></div>{['Overview', 'Reports'].includes(screen) ? <label className={s.period}><span className={s.srOnly}>Report period</span><select value={period} onChange={e => setPeriod(e.target.value)}><option value="7">Last 7 days</option><option value="14">Last 14 days</option></select></label> : screen === 'Sales' && <button className={s.outlineButton} onClick={exportCsv}><FiDownload />Export CSV</button>}</div>
          <MintExtraScreens key={resetKey} screen={screen} products={products} search={search} setSearch={setSearch} onStatus={setStatus} choose={choose} sales={sales} />
          {screen === 'Overview' && <><div className={s.welcome} style={{backgroundColor:dark ? "#183e29" : "#d9f2e7"}}><span><FiHome /> Main Store</span><h4>Welcome back, Sam.</h4><p>Your sales, stock and customers — connected.</p><button className={s.greenButton} style={{backgroundColor:"var(--action-bg,#1d6c50)"}} onClick={() => choose('Point of sale')}><FiPlus />New sale<FiChevronRight /></button></div><div className={s.stats}><Stat label="Sample net sales" value={lkr(sampleTotal)} /><Stat label="Transactions" value={sales.length} icon={FiFileText} /><Stat label="Average sale" value={lkr(sampleTotal / sales.length)} icon={FiBarChart2} /><Stat label="Low-stock items" value="2" icon={FiBox} note="Items need attention" /></div><ReportPanels period={period} total={sampleTotal} /><div className={s.quickLinks}>{['Products', 'Accounting', 'Reports'].map(name => <button key={name} onClick={() => choose(name)}>{name}<FiArrowRight /></button>)}</div></>}
          {['Point of sale', 'Products'].includes(screen) && <><div className={s.filters}><label className={s.search}><FiSearch /><input placeholder="Search by name, SKU or barcode" aria-label="Search products" value={search} onChange={e => setSearch(e.target.value)} /></label><label className={s.srOnly} htmlFor="mint-category">Product category</label><select id="mint-category" value={category} onChange={e => setCategory(e.target.value)}>{['All items', ...new Set(products.map(p => p.category))].map(name => <option key={name}>{name}</option>)}</select></div>{screen === 'Point of sale' ? <div className={s.checkout}><div className={s.products}>{filtered.map(p => <button key={p.sku} onClick={() => add(products.indexOf(p))} className={s.product}><span className={s.productArt} data-category={p.category}><FiBox /><span><FiPlus /></span></span><small>{p.category}</small><strong>{p.name}</strong><span className={s.productBottom}><b>{lkr(p.price)}</b><small>{p.stock < 5 ? 'Low stock' : `${p.stock} available`}</small></span></button>)}{!filtered.length && <p className={s.empty}>No products match your search.</p>}</div><div className={s.order} style={{backgroundColor:"var(--surface)"}}><div className={s.orderTitle}><strong>Current order</strong><button onClick={() => setCart({})} disabled={!quantity}>Clear</button></div><small>{quantity} items</small><label className={s.customer}><FiUsers /><select aria-label="Customer" value={customer} onChange={e => setCustomer(e.target.value)}>{['Walk-in customer', 'Anika Jayasinghe', 'Ishan Silva', 'Nimali Fernando'].map(name => <option key={name}>{name}</option>)}</select></label><div className={s.orderItems}>{cartItems.length ? cartItems.map(([index, count]) => <div key={index}><span><strong>{products[index].name}</strong><small>{count} × {lkr(products[index].price)}</small></span><button aria-label={`Remove ${products[index].name}`} onClick={() => setCart(prev => ({ ...prev, [index]: Math.max(0, count - 1) }))}><FiX /></button></div>) : <div className={s.emptyCart}><FiShoppingCart /><strong>Your cart is empty</strong><span>Select a product to start an order.</span></div>}</div><div className={s.totals}><span>Subtotal<b>{lkr(total)}</b></span><span>Discount<b>{lkr(0)}</b></span><span>Tax (demo)<b>{lkr(0)}</b></span><strong>Total <b>{lkr(total)}</b></strong></div><select aria-label="Payment method" value={payment} onChange={e => setPayment(e.target.value)}>{['Cash', 'Card', 'Bank transfer'].map(name => <option key={name}>{name}</option>)}</select><button className={s.greenButton} style={{backgroundColor:"var(--action-bg,#1d6c50)"}} disabled={!quantity} onClick={completeSale}><FiCreditCard />Complete demo sale<FiArrowRight /></button><small className={s.paymentNote}>Sample order only · no real payment</small></div></div> : <div className={s.tableWrap} style={{backgroundColor:"var(--surface)"}}><table><thead><tr>{['Product', 'Category', 'Price', 'On hand', 'Status'].map(label => <th key={label}>{label}</th>)}</tr></thead><tbody>{filtered.map(p => <tr key={p.sku}><td><strong>{p.name}</strong><small>{p.sku}</small></td><td>{p.category}</td><td>{lkr(p.price)}</td><td>{p.stock}</td><td><span className={p.stock < 5 ? s.lowStock : s.badge}>{p.stock < 5 ? 'Low stock' : 'In stock'}</span></td></tr>)}</tbody></table>{!filtered.length && <p className={s.empty}>No products match your search.</p>}</div>}</>}
          {screen === 'Sales' && <><div className={s.stats}><Stat label="Receipts" value={sales.length} icon={FiFileText} /><Stat label="Collected sales" value={lkr(sampleTotal)} /><Stat label="Refunded (demo)" value={lkr(0)} /><Stat label="Sales after refunds" value={lkr(sampleTotal)} /></div><label className={s.search}><FiSearch /><input placeholder="Search sales…" aria-label="Search sales" value={search} onChange={e => setSearch(e.target.value)} /></label><div className={s.tableWrap} style={{backgroundColor:"var(--surface)"}}><table><thead><tr>{['Receipt', 'Date', 'Customer', 'Payment', 'Total', 'Status', ''].map((label, i) => <th key={i}>{label}</th>)}</tr></thead><tbody>{sales.filter(sale => `${sale.receipt} ${sale.customer} ${sale.payment}`.toLowerCase().includes(search.toLowerCase())).map(sale => <tr key={sale.receipt}><td><strong>{sale.receipt}</strong><small>Sam Perera</small></td><td>{sale.date}</td><td>{sale.customer}</td><td>{sale.payment}</td><td>{lkr(sale.total)}</td><td><span className={s.badge}>Completed</span></td><td><button className={s.textButton} onClick={() => setReceipt(sale)}>View receipt</button></td></tr>)}</tbody></table>{!sales.some(sale => `${sale.receipt} ${sale.customer} ${sale.payment}`.toLowerCase().includes(search.toLowerCase())) && <p className={s.empty}>No matching sales.</p>}</div></>}
          {screen === 'Accounting' && <><div className={s.accountTabs} role="group" aria-label="Accounting area">{['Overview', 'Bills', 'Purchase orders', 'Expenses', 'Suppliers', 'Banking', 'Accounts', 'General ledger', 'Reports'].map(name => <button key={name} aria-pressed={accountTab === name} onClick={() => setAccountTab(name)}>{name}</button>)}</div>{accountTab === 'Overview' ? <><div className={s.stats}><Stat label="Income" value={lkr(0)} /><Stat label="Expenses" value={lkr(0)} /><Stat label="Net income" value={lkr(0)} /><Stat label="Receivables" value={lkr(0)} /></div><div className={s.financeCards}><div><h4>Supplier payments</h4><p>Enter supplier bills, record payments and track outstanding balances.</p><button className={s.greenButton} style={{backgroundColor:"var(--action-bg,#1d6c50)"}} onClick={() => setAccountTab('Bills')}>Supplier bills<FiArrowRight /></button></div><div><h4>Books and reports</h4><p>Review journals, bank balances and financial reports.</p><button className={s.greenButton} style={{backgroundColor:"var(--action-bg,#1d6c50)"}} onClick={() => setAccountTab('General ledger')}>General ledger<FiArrowRight /></button></div></div></> : <div className={s.accountEmpty}><FiFileText /><h4>{accountTab}</h4><p>Explore this module in your official Mint POS trial. This sample workspace has no {accountTab.toLowerCase()} records.</p><button className={s.outlineButton} onClick={() => setAccountTab('Overview')}>Back to overview</button></div>}</>}
          {screen === 'Reports' && <><div className={s.stats}><Stat label="Net sales" value={period === '14' ? 'LKR 17,170.00' : 'LKR 8,420.00'} /><Stat label="Transactions" value={period === '14' ? '20' : '11'} icon={FiFileText} /><Stat label="Average sale" value={period === '14' ? 'LKR 858.50' : 'LKR 765.45'} icon={FiBarChart2} /><Stat label="Low-stock items" value="2" icon={FiBox} /></div><ReportPanels period={period} total={period === '14' ? 17170 : 8420} /><div className={s.reportBottom}><span>Sales and payment activity · illustrative report data</span><button className={s.outlineButton} onClick={exportCsv}><FiDownload />Export sample sales</button></div></>}
          {receipt && <div className={s.receipt} role="status"><FiCheckCircle /><div><strong>{receipt.receipt} · {lkr(receipt.total)}</strong><span>{receipt.customer} · {receipt.payment} · Sample receipt</span></div><button aria-label="Close sample receipt" onClick={() => setReceipt(null)}><FiX /></button></div>}
          <p className={s.feedback} role="status">{status || 'Interactive sample based on the Mint POS screens. Changes stay in this browser session.'}</p>
        </div>}
      </div>
    </div><div className={s.caption}><span>{view === 'interactive' ? 'Interactive frontend demo · sample data · no backend connection' : 'Actual Mint POS screenshots supplied by WebPoint'}</span><button onClick={() => { setCart({}); setSales(originalSales); setSearch(''); setCategory('All items'); setReceipt(null); setResetKey(value => value + 1); setStatus('Demo reset to its starting state.'); }}><FiRefreshCw />Reset demo</button></div>
  </div>;
}

function ReportPanels({ period, total }) {
  const heights = period === '14' ? [34, 45, 87, 31, 76, 23, 58, 18, 6, 6, 6, 6, 6, 6] : [38, 65, 43, 85, 56, 94, 74];
  return <div className={s.reportPanels}><div className={s.performance} style={{backgroundColor:"var(--surface)"}}><h4>Sales performance</h4><p>Net sales by day · LKR · sample data</p><div className={s.barChart} role="img" aria-label={`Illustrative sales performance over ${period} days`}>{heights.map((height, i) => <div key={i}><span style={{ height: `${height}%` }} /><small>{i + 1}</small></div>)}</div></div><div className={s.paymentChart} style={{backgroundColor:"var(--surface)"}}><h4>Payment methods</h4><p>Gross receipts by tender type</p><div className={s.donut} role="img" aria-label="Sample payments: cash 54%, card 15%, bank transfer 31%"><span>Total collected<strong>{lkr(total)}</strong></span></div>{[['Cash', '54%'], ['Card', '15%'], ['Bank transfer', '31%']].map(([name, percent], i) => <div className={s.legend} key={name}><span><i style={{ background: ['#268365', '#72c9a8', '#c2e9d9'][i] }} />{name}</span><b>{percent}</b></div>)}</div></div>;
}
