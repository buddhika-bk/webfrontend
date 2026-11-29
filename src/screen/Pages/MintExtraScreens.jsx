import { useState } from 'react';
import { FiArrowRight, FiCheck, FiPlus, FiUsers, FiX } from 'react-icons/fi';
import { enquiryUrl, mintPackages } from './mintPosContent';
import s from './MintWorkspace.module.css';

const cash = value => `LKR ${value.toLocaleString('en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const initialCustomers = [
  { name: 'Anika Jayasinghe', email: 'shopper1@example.test', telephone: '', points: 120 },
  { name: 'Ishan Silva', email: 'shopper2@example.test', telephone: '', points: 85 },
  { name: 'Nimali Fernando', email: 'shopper3@example.test', telephone: '', points: 64 },
];
const extraScreens = ['Inventory', 'Customers', 'Loyalty', 'Cash sessions', 'Team', 'Subscription'];

export default function MintExtraScreens({ screen, products, search, setSearch, onStatus, choose, sales }) {
  // The parent remounts this component on Reset, not when switching tabs.
  const [customers, setCustomers] = useState(initialCustomers);
  const [members, setMembers] = useState([{ name: 'Sam Perera', email: 'owner@retail-demo.mintpos.test', role: 'Business Owner', active: true }]);
  const [form, setForm] = useState(null);
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [loyaltyActive, setLoyaltyActive] = useState(true);
  const [stock, setStock] = useState(() => products.map(product => product.stock));
  const [movements, setMovements] = useState([]);
  const [inventoryTab, setInventoryTab] = useState('Stock levels');
  const [sessionOpen, setSessionOpen] = useState(true);
  const [cashMovements, setCashMovements] = useState([]);
  const [billing, setBilling] = useState('Monthly');
  if (!extraScreens.includes(screen)) return null;
  const customerMatches = customers.filter(row => `${row.name} ${row.email}`.toLowerCase().includes(search.toLowerCase()));
  const cashSales = sales.filter(sale => sale.payment === 'Cash').reduce((sum, sale) => sum + sale.total, 0);
  const expectedCash = 10000 + cashSales + cashMovements.reduce((sum, row) => sum + row.amount, 0);
  function openForm(type, values = {}, index = null) { setForm({ type, index, screen, ...values }); }
  function submit(event) {
    event.preventDefault();
    if (form.type === 'customer') {
      const value = { name: form.name.trim(), email: form.email.trim(), telephone: form.telephone || '', points: form.points || 0 };
      if (!value.name) return;
      setCustomers(previous => form.index === null ? [...previous, value] : previous.map((row, i) => i === form.index ? value : row));
      onStatus('Sample customer saved in this demo only.');
    } else if (form.type === 'team') {
      const value = { name: form.name.trim(), email: form.email.trim(), role: form.role || 'Cashier', active: true };
      if (!value.name) return;
      setMembers(previous => form.index === null ? [...previous, value] : previous.map((row, i) => i === form.index ? value : row));
      onStatus('Sample team member saved. No invitation or permission change was sent.');
    } else if (form.type === 'stock') {
      const quantity = Number(form.quantity);
      if (!Number.isInteger(quantity) || quantity < 0) return;
      setStock(previous => previous.map((value, i) => i === form.index ? quantity : value));
      setMovements(previous => [{ product: products[form.index].name, change: quantity - stock[form.index], reason: form.reason || 'Demo stock adjustment' }, ...previous]);
      onStatus('Stock updated in the inventory sample only.');
    } else {
      const amount = Number(form.amount);
      if (!Number.isFinite(amount) || amount <= 0) return;
      setCashMovements(previous => [...previous, { amount: form.type === 'Cash out' ? -amount : amount, reason: form.reason || form.type }]);
      onStatus('Sample cash movement recorded. No real money was moved.');
    }
    setForm(null);
  }
  const editForm = form?.screen === screen && <form className={s.editForm} style={{backgroundColor:"var(--surface)"}} onSubmit={submit}><div className={s.inlineHeading}><h4>{form.type === 'stock' ? `Adjust ${products[form.index].name}` : form.type === 'customer' ? 'Sample customer' : form.type === 'team' ? 'Sample team member' : form.type}</h4><button type="button" className={s.textButton} onClick={() => setForm(null)} aria-label="Close edit form"><FiX /></button></div>{['customer', 'team'].includes(form.type) ? <><label>Name<input required maxLength={80} value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} /></label><label>Email<input type="email" required value={form.email || ''} onChange={e => setForm({ ...form, email: e.target.value })} /></label>{form.type === 'customer' ? <label>Telephone<input type="tel" value={form.telephone || ''} onChange={e => setForm({ ...form, telephone: e.target.value })} /></label> : <label>Role<select value={form.role || 'Cashier'} onChange={e => setForm({ ...form, role: e.target.value })}>{['Business Owner', 'Manager', 'Cashier'].map(role => <option key={role}>{role}</option>)}</select></label>}</> : <><label>{form.type === 'stock' ? 'New quantity on hand' : 'Amount (LKR)'}<input type="number" min={form.type === 'stock' ? '0' : '.01'} step={form.type === 'stock' ? '1' : '.01'} required value={form.type === 'stock' ? form.quantity : form.amount || ''} onChange={e => setForm({ ...form, [form.type === 'stock' ? 'quantity' : 'amount']: e.target.value })} /></label><label>Reason<input maxLength={100} value={form.reason || ''} onChange={e => setForm({ ...form, reason: e.target.value })} /></label></>}<button className={s.greenButton} style={{backgroundColor:"var(--action-bg,#1d6c50)"}} type="submit">Save sample changes<FiCheck /></button><small>Demo only. No backend records are changed.</small></form>;
  return <div data-demo-extra={screen}>
    {screen === 'Inventory' && <><div className={s.stats}><Metric label="Tracked products" value={products.length} /><Metric label="At or below threshold" value={stock.filter(value => value <= 5).length} /><Metric label="Sample adjustments" value={movements.length} /></div><div className={s.accountTabs}><button aria-pressed={inventoryTab === 'Stock levels'} onClick={() => setInventoryTab('Stock levels')}>Stock levels</button><button aria-pressed={inventoryTab === 'Movements'} onClick={() => setInventoryTab('Movements')}>Movements</button><Search search={search} setSearch={setSearch} label="Search inventory" /></div>{editForm}<div className={s.tableWrap} style={{backgroundColor:"var(--surface)"}}><table><thead><tr>{(inventoryTab === 'Stock levels' ? ['Product', 'Category', 'Threshold', 'On hand', 'Status', ''] : ['Product', 'Movement', 'Reason']).map((label, i) => <th key={i}>{label}</th>)}</tr></thead><tbody>{inventoryTab === 'Stock levels' ? products.map((p, index) => ({ ...p, index })).filter(p => `${p.name} ${p.sku}`.toLowerCase().includes(search.toLowerCase())).map(p => <tr key={p.sku}><td><strong>{p.name}</strong><small>{p.sku}</small></td><td>{p.category}</td><td>5</td><td>{stock[p.index]}</td><td><span className={stock[p.index] <= 5 ? s.lowStock : s.badge}>{stock[p.index] <= 5 ? 'Low stock' : 'In stock'}</span></td><td><button className={s.textButton} onClick={() => openForm('stock', { quantity: stock[p.index] }, p.index)}>+ Adjust</button></td></tr>) : movements.filter(row => row.product.toLowerCase().includes(search.toLowerCase())).map((row, i) => <tr key={i}><td>{row.product}</td><td>{row.change > 0 ? '+' : ''}{row.change}</td><td>{row.reason}</td></tr>)}</tbody></table>{inventoryTab === 'Movements' && !movements.length && <p className={s.empty}>Adjust a product to see its sample stock movement here.</p>}</div></>}
    {screen === 'Customers' && <><div className={s.actionRow}><Search search={search} setSearch={setSearch} label="Search customers" /><button className={s.greenButton} style={{backgroundColor:"var(--action-bg,#1d6c50)"}} onClick={() => openForm('customer')}>Add customer<FiPlus /></button></div>{editForm}<div className={s.tableWrap} style={{backgroundColor:"var(--surface)"}}><table><thead><tr><th>Customer</th><th>Email</th><th>Telephone</th><th /></tr></thead><tbody>{customerMatches.map(row => <tr key={row.email}><td><strong>{row.name}</strong></td><td>{row.email}</td><td>{row.telephone || '—'}</td><td><button className={s.textButton} onClick={() => openForm('customer', row, customers.indexOf(row))}>View / edit</button></td></tr>)}</tbody></table><p className={s.recordCount}>{customerMatches.length} records</p></div></>}
    {screen === 'Loyalty' && <><div className={s.moduleCard} style={{backgroundColor:"var(--surface)"}}><div className={s.inlineHeading}><h4>Points program</h4><button className={s.outlineButton} aria-pressed={loyaltyActive} onClick={() => setLoyaltyActive(!loyaltyActive)}>{loyaltyActive ? 'Active' : 'Paused'}</button></div><p>Customers earn points after discounts and before tax. Redeem points at checkout for a discount.</p><div className={s.twoColumns}><div><small>Spend to earn 1 point</small><strong>LKR 100.00</strong></div><div><small>Discount per point</small><strong>LKR 1.00</strong></div></div></div><div className={s.moduleCard} style={{backgroundColor:"var(--surface)"}}><h4>Customer points</h4><div className={s.twoColumns}><Search search={search} setSearch={setSearch} label="Find customer" /><label>Customer<select value={selectedCustomer} onChange={e => setSelectedCustomer(e.target.value)}><option value="">Select customer</option>{customerMatches.map(row => <option key={row.email} value={row.email}>{row.name}</option>)}</select></label></div>{selectedCustomer && <div className={s.pointsBalance}><FiUsers /><span>{customers.find(row => row.email === selectedCustomer)?.name}</span><strong>{customers.find(row => row.email === selectedCustomer)?.points || 0} sample points</strong></div>}</div></>}
    {screen === 'Cash sessions' && <><div className={s.moduleCard} style={{backgroundColor:"var(--surface)"}}><div className={s.inlineHeading}><h4>Current cash drawer</h4><span className={s.badge}>{sessionOpen ? 'Open' : 'Closed'}</span></div><div className={s.twoColumns}><Metric label="Opening float" value={cash(10000)} /><Metric label="Expected cash (sample)" value={cash(expectedCash)} /></div><div className={s.actionRow}>{sessionOpen ? <><button className={s.outlineButton} onClick={() => openForm('Cash in')}>Cash in</button><button className={s.outlineButton} onClick={() => openForm('Cash out')}>Cash out</button><button className={s.greenButton} style={{backgroundColor:"var(--action-bg,#1d6c50)"}} onClick={() => { setSessionOpen(false); setForm(null); onStatus('Demo cash session closed. No actual cash drawer was changed.'); }}>Close sample session</button></> : <button className={s.greenButton} style={{backgroundColor:"var(--action-bg,#1d6c50)"}} onClick={() => { setSessionOpen(true); onStatus('Sample cash session reopened.'); }}>Open sample session</button>}<button className={s.textButton} onClick={() => choose('Point of sale')}>Point of sale<FiArrowRight /></button></div></div>{editForm}<div className={s.moduleCard} style={{backgroundColor:"var(--surface)"}}><h4>Cash movements</h4><div className={s.tableWrap} style={{backgroundColor:"var(--surface)"}}><table><thead><tr><th>Reason</th><th>Amount</th></tr></thead><tbody>{sales.filter(row => row.payment === 'Cash').map(row => <tr key={row.receipt}><td>{row.receipt}</td><td>{cash(row.total)}</td></tr>)}{cashMovements.map((row, i) => <tr key={i}><td>{row.reason}</td><td>{cash(row.amount)}</td></tr>)}</tbody></table></div></div></>}
    {screen === 'Team' && <><div className={s.actionRow}><Search search={search} setSearch={setSearch} label="Search team members" /><button className={s.greenButton} style={{backgroundColor:"var(--action-bg,#1d6c50)"}} onClick={() => openForm('team')}>Add team member<FiPlus /></button></div>{editForm}<div className={s.tableWrap} style={{backgroundColor:"var(--surface)"}}><table><thead><tr><th>Name</th><th>Role</th><th>Store access</th><th>Status</th><th /></tr></thead><tbody>{members.filter(row => `${row.name} ${row.email}`.toLowerCase().includes(search.toLowerCase())).map(row => <tr key={row.email}><td><strong>{row.name}</strong><small>{row.email}</small></td><td>{row.role}</td><td>Main Store</td><td><span className={s.badge}>Active</span></td><td><button className={s.textButton} onClick={() => openForm('team', row, members.indexOf(row))}>Edit</button></td></tr>)}</tbody></table></div></>}
    {screen === 'Subscription' && <><div className={s.moduleCard} style={{backgroundColor:"var(--surface)"}}><h4>Choose a plan</h4><p>Pay by bank transfer. Your subscription updates when payment is verified.</p><div className={s.accountTabs} role="group" aria-label="Demo subscription billing">{['Monthly', 'Annual'].map(value => <button key={value} aria-pressed={billing === value} onClick={() => setBilling(value)}>{value}</button>)}</div><div className={s.demoPlans}>{mintPackages.map(plan => <article key={plan.name}><h4>{plan.name}</h4><strong>{billing === 'Monthly' ? cash(plan.price) : 'Request annual pricing'}</strong><small>{billing === 'Monthly' ? '/ month' : 'Annual terms on enquiry'}</small><ul>{plan.features.map(feature => <li key={feature}>{feature}</li>)}</ul><a className={s.greenButton} style={{backgroundColor:"var(--action-bg,#1d6c50)"}} href={enquiryUrl(`Mint POS ${plan.name} — ${billing} enquiry`)}>Choose {plan.name}<FiArrowRight /></a></article>)}</div></div><div className={s.moduleCard} style={{backgroundColor:"var(--surface)"}}><h4>Subscription orders</h4><p>No subscription orders in this demo. Choosing a plan opens an enquiry; it does not place an order.</p></div></>}
  </div>;
}

function Metric({ label, value }) { return <div className={s.stat} style={{backgroundColor:"var(--surface)"}}><span>{label}</span><strong>{value}</strong></div>; }
function Search({ search, setSearch, label }) { return <label className={s.search}><input aria-label={label} placeholder={`${label}…`} value={search} onChange={e => setSearch(e.target.value)} /></label>; }
