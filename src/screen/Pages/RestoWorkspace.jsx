import { useRef, useState } from 'react';
import {
  FiArrowRight,
  FiBarChart2,
  FiBox,
  FiBriefcase,
  FiCheckCircle,
  FiChevronRight,
  FiClock,
  FiCoffee,
  FiCreditCard,
  FiDollarSign,
  FiDownload,
  FiExternalLink,
  FiFileText,
  FiGrid,
  FiHome,
  FiLayers,
  FiPlus,
  FiPrinter,
  FiRefreshCw,
  FiSearch,
  FiShoppingCart,
  FiTruck,
  FiUsers,
  FiX,
} from 'react-icons/fi';
import { lkr, restoBills, restoMenu as menu, restoSales, restoTables, restoTickets } from './restoMasterContent';
import s from './RestoWorkspace.module.css';

const screens = [
  { name: 'Overview', icon: FiGrid, image: 'overview' },
  { name: 'Point of sale', icon: FiShoppingCart, image: 'point-of-sale' },
  { name: 'Kitchen display', icon: FiCoffee, image: 'kitchen-display' },
  { name: 'Menu', icon: FiLayers, image: 'menu' },
  { name: 'Sales', icon: FiDollarSign, image: 'sales' },
  { name: 'Invoices', icon: FiFileText, image: 'invoices' },
  { name: 'Products', icon: FiBox, image: 'products' },
  { name: 'Inventory', icon: FiBox, image: 'inventory' },
  { name: 'Suppliers', icon: FiTruck, image: 'suppliers' },
  { name: 'Customers', icon: FiUsers, image: 'customers' },
  { name: 'Accounting', icon: FiHome, image: 'accounting' },
  { name: 'HR & payroll', icon: FiBriefcase, image: 'hr-payroll' },
  { name: 'Reports', icon: FiBarChart2, image: 'reports' },
  { name: 'Cash sessions', icon: FiCreditCard, image: 'cash-sessions' },
  { name: 'Subscription', icon: FiCreditCard, image: 'subscription' },
];
const interactive = ['Overview', 'Point of sale', 'Kitchen display', 'Sales'];
const stages = [
  ['new', 'New orders'],
  ['preparing', 'Preparing'],
  ['ready', 'Ready to serve'],
];
const nextStage = { new: 'preparing', preparing: 'ready' };
const prevStage = { preparing: 'new', ready: 'preparing' };

function Stat({ label, value, icon: Icon = FiDollarSign, note }) {
  return (
    <div className={s.stat}>
      <span>
        <Icon aria-hidden="true" />
        {label}
      </span>
      <strong>{value}</strong>
      <small>{note || 'Sample workspace data'}</small>
    </div>
  );
}

export default function RestoWorkspace() {
  const [screen, setScreen] = useState('Overview');
  const [view, setView] = useState('interactive');
  const contentRef = useRef(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All items');
  const [cart, setCart] = useState({});
  const [orderType, setOrderType] = useState('Dine-in');
  const [table, setTable] = useState('T1');
  const [bills, setBills] = useState(restoBills);
  const [kotNo, setKotNo] = useState(38);
  const [note, setNote] = useState('');
  const [payment, setPayment] = useState('Cash');
  const [sales, setSales] = useState(restoSales);
  const [tickets, setTickets] = useState(restoTickets);
  const [served, setServed] = useState(0);
  const [status, setStatus] = useState('');
  const [receipt, setReceipt] = useState(null);

  const current = screens.find((x) => x.name === screen);
  const categories = ['All items', ...new Set(menu.map((m) => m.category))];
  const filtered = menu.filter(
    (m) => (category === 'All items' || m.category === category) && `${m.name} ${m.sku}`.toLowerCase().includes(search.toLowerCase())
  );
  const cartItems = Object.entries(cart).filter(([, q]) => q > 0);
  const quantity = cartItems.reduce((n, [, q]) => n + q, 0);
  const total = cartItems.reduce((n, [i, q]) => n + menu[i].price * q, 0);
  const dineIn = orderType === 'Dine-in';
  const bill = dineIn ? bills[table] : undefined;
  const sum = (items) => Object.entries(items).reduce((n, [i, q]) => n + menu[i].price * q, 0);
  const billTotal = bill ? sum(bill.items) : 0;
  const salesTotal = sales.reduce((n, x) => n + x.total, 0);
  const openTickets = tickets.length;

  function choose(name) {
    if (contentRef.current) contentRef.current.scrollTop = 0;
    setScreen(name);
    setSearch('');
    setCategory('All items');
    setStatus('');
  }

  function add(i) {
    setCart((prev) => ({ ...prev, [i]: Math.min((prev[i] || 0) + 1, menu[i].stock) }));
    setStatus(`${menu[i].name} added to the sample order.`);
  }

  function sendKot(order, tableName) {
    const kot = {
      id: `KOT-${String(kotNo).padStart(5, '0')}`,
      order,
      type: orderType,
      table: tableName,
      stage: 'new',
      minutes: 0,
      note,
      items: cartItems.map(([i, q]) => [menu[i].name, q]),
    };
    setKotNo(kotNo + 1);
    setTickets((prev) => [kot, ...prev]);
    setCart({});
    setNote('');
    return kot.id;
  }

  function addSale(amount) {
    const receiptNo = `POS-${String(367 + sales.length - restoSales.length).padStart(5, '0')}`;
    const sale = { receipt: receiptNo, customer: 'Walk-in', payment, total: amount, type: orderType };
    setSales((prev) => [sale, ...prev]);
    setReceipt(sale);
    return receiptNo;
  }

  // Dine-in: the bill stays open and each round prints only its new items.
  function holdBill() {
    if (!quantity) return;
    const id = bill?.id || `TAB-${String(kotNo).padStart(5, '0')}`;
    const items = { ...bill?.items };
    cartItems.forEach(([i, q]) => {
      items[i] = (items[i] || 0) + q;
    });
    setBills((prev) => ({ ...prev, [table]: { id, items } }));
    const kot = sendKot(id, table);
    setStatus(`${kot} sent to the kitchen display. Table ${table} stays open and nothing is charged yet.`);
  }

  function closeBill() {
    if (!bill || quantity) return;
    const receiptNo = addSale(billTotal);
    setBills(({ [table]: _closed, ...rest }) => rest);
    setStatus(`Table ${table} closed. One full bill printed as ${receiptNo}. No payment was taken in this demo.`);
  }

  function takePayment() {
    if (!quantity) return;
    const receiptNo = addSale(total);
    const kot = sendKot(receiptNo, '');
    setStatus(`Demo order ${receiptNo} paid and ${kot} sent to the kitchen display. No payment was taken.`);
  }

  function move(id, dir) {
    setTickets((prev) => {
      const t = prev.find((x) => x.id === id);
      if (!t) return prev;
      if (dir > 0 && t.stage === 'ready') {
        setServed((v) => v + 1);
        setStatus(`${t.id} served. Nice work, kitchen.`);
        return prev.filter((x) => x.id !== id);
      }
      const stage = dir > 0 ? nextStage[t.stage] : prevStage[t.stage];
      return stage ? prev.map((x) => (x.id === id ? { ...x, stage } : x)) : prev;
    });
  }

  function exportCsv() {
    const rows = [['Receipt', 'Type', 'Customer', 'Payment', 'Total LKR'], ...sales.map((r) => [r.receipt, r.type, r.customer, r.payment, r.total])];
    const blob = new Blob([rows.map((r) => r.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(',')).join('\r\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'restomaster-demo-sales.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus('Sample sales exported as CSV.');
  }

  function reset() {
    setCart({});
    setSales(restoSales);
    setTickets(restoTickets);
    setServed(0);
    setSearch('');
    setCategory('All items');
    setReceipt(null);
    setNote('');
    setTable('T1');
    setBills(restoBills);
    setKotNo(38);
    setOrderType('Dine-in');
    setStatus('Demo reset to its starting state.');
  }

  const shot = `/images/restomaster/${current.image}.webp`;

  return (
    <div className={s.showcase} id="preview">
      <div className={s.previewBar}>
        <div>
          <span className={s.previewLabel}>EXPLORE RESTOMASTER</span>
          <h2>Front of house to kitchen. One workspace.</h2>
        </div>
        <div className={s.viewSwitch} role="group" aria-label="Preview type">
          <button aria-pressed={view === 'interactive'} onClick={() => setView('interactive')}>
            Try the demo
          </button>
          <button aria-pressed={view === 'screenshots'} onClick={() => setView('screenshots')}>
            Actual screens
          </button>
        </div>
      </div>

      <div className={s.workspace}>
        <aside className={s.sidebar}>
          <div className={s.store}>
            <span>
              <FiCoffee />
            </span>
            <div>
              <strong>Spice Garden</strong>
              <small>Demo workspace</small>
            </div>
          </div>
          <div className={s.storePill}>
            <FiHome />
            Demo restaurants
            <FiChevronRight />
          </div>
          <small className={s.navLabel}>WORKSPACE</small>
          <nav aria-label="RestoMaster product screens">
            {screens.map(({ name, icon: Icon }) => (
              <button key={name} onClick={() => choose(name)} aria-current={screen === name ? 'page' : undefined}>
                <Icon />
                {name}
                {name === 'Kitchen display' && openTickets > 0 && <em className={s.navCount}>{openTickets}</em>}
              </button>
            ))}
          </nav>
          <div className={s.user}>
            <span>SP</span>
            <div>
              <strong>Sam Perera</strong>
              <small>Owner · sample account</small>
            </div>
          </div>
        </aside>

        <div className={s.surface}>
          <div className={s.topbar}>
            <span>
              Workspace <FiChevronRight />
              <strong>{screen}</strong>
            </span>
            <div>
              <span className={s.topStore}>
                <FiHome />
                Main outlet
              </span>
            </div>
          </div>

          {view === 'screenshots' ? (
            <div className={s.screenshotView}>
              <img src={shot} alt={`Actual RestoMaster ${screen} screen provided by WebPoint`} loading="lazy" />
              <a href={shot} target="_blank" rel="noreferrer">
                Open full-size {screen.toLowerCase()} screenshot <FiExternalLink />
              </a>
            </div>
          ) : (
            <div className={s.content} ref={contentRef} tabIndex={0} aria-label={`${screen} demo content`}>
              <div className={s.heading}>
                <div>
                  <h3>{screen === 'Sales' ? 'Sales history' : screen}</h3>
                  <p>
                    {screen === 'Overview'
                      ? 'Here’s what’s happening at your restaurant.'
                      : screen === 'Kitchen display'
                        ? `Main outlet · ${openTickets} open tickets · ${served} served in this demo`
                        : screen === 'Sales'
                          ? 'Review receipts, payments and completed demo orders.'
                          : interactive.includes(screen)
                            ? 'Main outlet · interactive sample workspace'
                            : 'Main outlet · actual RestoMaster screen'}
                  </p>
                </div>
                {screen === 'Sales' && (
                  <button className={s.outlineButton} onClick={exportCsv}>
                    <FiDownload />
                    Export CSV
                  </button>
                )}
              </div>

              {!interactive.includes(screen) && (
                <figure className={s.inlineShot}>
                  <img src={shot} alt={`RestoMaster ${screen} screen`} loading="lazy" />
                  <figcaption>
                    Actual {screen.toLowerCase()} screen · explore it live in your RestoMaster demo
                  </figcaption>
                </figure>
              )}

              {screen === 'Overview' && (
                <>
                  <div className={s.welcome}>
                    <span>
                      <FiHome /> Main outlet
                    </span>
                    <h4>Welcome back, Sam.</h4>
                    <p>Orders, kitchen, stock and cash — connected.</p>
                    <button className={s.greenButton} onClick={() => choose('Point of sale')}>
                      <FiPlus />
                      New sale
                      <FiChevronRight />
                    </button>
                  </div>
                  <div className={s.stats}>
                    <Stat label="Net sales" value={lkr(salesTotal)} />
                    <Stat label="Transactions" value={sales.length} icon={FiFileText} />
                    <Stat label="Average sale" value={lkr(salesTotal / sales.length)} icon={FiBarChart2} />
                    <Stat label="Open kitchen tickets" value={openTickets} icon={FiCoffee} note="On the kitchen display" />
                  </div>
                  <ReportPanels total={salesTotal} />
                  <div className={s.stockAlert}>
                    <span>
                      <FiBox />
                    </span>
                    <div>
                      <strong>Coconut oil</strong>
                      <small>SG-ING-08 · at or below threshold</small>
                    </div>
                    <b>2.5 L left</b>
                  </div>
                  <div className={s.quickLinks}>
                    {['Kitchen display', 'Menu', 'Reports'].map((name) => (
                      <button key={name} onClick={() => choose(name)}>
                        {name}
                        <FiArrowRight />
                      </button>
                    ))}
                  </div>
                </>
              )}

              {screen === 'Point of sale' && (
                <>
                  <div className={s.filters}>
                    <label className={s.search}>
                      <FiSearch />
                      <input
                        placeholder="Search by name, SKU or barcode"
                        aria-label="Search menu"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                      />
                    </label>
                  </div>
                  <div className={s.catTabs} role="group" aria-label="Menu category">
                    {categories.map((c) => (
                      <button key={c} aria-pressed={category === c} onClick={() => setCategory(c)}>
                        {c}
                      </button>
                    ))}
                  </div>
                  {dineIn && (
                    <div className={s.tables} role="group" aria-label="Tables">
                      {restoTables.map((name) => (
                        <button key={name} aria-pressed={table === name} data-open={!!bills[name] || undefined} onClick={() => setTable(name)}>
                          <b>{name}</b>
                          <small>{bills[name] ? lkr(sum(bills[name].items)) : 'Free'}</small>
                        </button>
                      ))}
                    </div>
                  )}
                  <div className={s.checkout}>
                    <div className={s.products}>
                      {filtered.map((m) => (
                        <button key={m.sku} onClick={() => add(menu.indexOf(m))} className={s.product}>
                          <span className={s.productArt} data-category={m.category}>
                            {m.category === 'Beverages' || m.category === 'Desserts' ? <FiBox /> : <FiCoffee />}
                            <span>
                              <FiPlus />
                            </span>
                          </span>
                          <small>{m.category}</small>
                          <strong>{m.name}</strong>
                          <span className={s.productBottom}>
                            <b>{lkr(m.price)}</b>
                            <small>
                              {m.stock} {m.unit}
                            </small>
                          </span>
                        </button>
                      ))}
                      {!filtered.length && <p className={s.empty}>No menu items match your search.</p>}
                    </div>

                    <div className={s.order}>
                      <div className={s.orderTitle}>
                        <strong>{dineIn ? `Table ${table}` : 'Current order'}</strong>
                        <button onClick={() => setCart({})} disabled={!quantity}>
                          Clear
                        </button>
                      </div>
                      <small>{quantity} items</small>
                      <div className={s.orderTypes} role="group" aria-label="Order type">
                        {['Dine-in', 'Takeaway', 'Delivery'].map((t) => (
                          <button key={t} aria-pressed={orderType === t} onClick={() => setOrderType(t)}>
                            {t}
                          </button>
                        ))}
                      </div>
                      <div className={s.orderFields}>
                        <label>
                          Kitchen note
                          <input placeholder="e.g. less spicy, no onion" value={note} onChange={(e) => setNote(e.target.value)} />
                        </label>
                      </div>
                      {bill && (
                        <div className={s.openBill}>
                          <span>
                            On the bill · {bill.id}
                            <b>{lkr(billTotal)}</b>
                          </span>
                          {Object.entries(bill.items).map(([i, q]) => (
                            <small key={i}>
                              {q} × {menu[i].name}
                            </small>
                          ))}
                        </div>
                      )}
                      <div className={s.orderItems}>
                        {cartItems.length ? (
                          cartItems.map(([i, q]) => (
                            <div key={i}>
                              <span>
                                <strong>{menu[i].name}</strong>
                                <small>
                                  {q} × {lkr(menu[i].price)}
                                </small>
                              </span>
                              <button
                                aria-label={`Remove ${menu[i].name}`}
                                onClick={() => setCart((prev) => ({ ...prev, [i]: Math.max(0, q - 1) }))}
                              >
                                <FiX />
                              </button>
                            </div>
                          ))
                        ) : (
                          <div className={s.emptyCart}>
                            <FiShoppingCart />
                            <strong>{bill ? 'Nothing new to send' : 'No items yet'}</strong>
                            <span>{bill ? 'Tap a dish for another round, or close the bill.' : 'Tap a dish to start an order.'}</span>
                          </div>
                        )}
                      </div>
                      <div className={s.totals}>
                        <span>
                          Subtotal<b>{lkr(total + billTotal)}</b>
                        </span>
                        <span>
                          Discount<b>{lkr(0)}</b>
                        </span>
                        <span>
                          Tax (demo)<b>{lkr(0)}</b>
                        </span>
                        <strong>
                          Total <b>{lkr(total + billTotal)}</b>
                        </strong>
                      </div>
                      {(!dineIn || (bill && !quantity)) && (
                        <select aria-label="Payment method" value={payment} onChange={(e) => setPayment(e.target.value)}>
                          {['Cash', 'Card', 'Bank transfer'].map((p) => (
                            <option key={p}>{p}</option>
                          ))}
                        </select>
                      )}
                      {!dineIn ? (
                        <button className={s.greenButton} disabled={!quantity} onClick={takePayment}>
                          <FiCreditCard />
                          Take payment &amp; send KOT
                          <FiArrowRight />
                        </button>
                      ) : bill && !quantity ? (
                        <button className={s.greenButton} onClick={closeBill}>
                          <FiCreditCard />
                          Close bill &amp; print
                          <FiArrowRight />
                        </button>
                      ) : (
                        <button className={s.greenButton} disabled={!quantity} onClick={holdBill}>
                          <FiPrinter />
                          Hold bill &amp; print KOT
                          <FiArrowRight />
                        </button>
                      )}
                      <small className={s.paymentNote}>Sample order only · no real payment</small>
                    </div>
                  </div>
                </>
              )}

              {screen === 'Kitchen display' && (
                <div className={s.kds}>
                  {stages.map(([key, label]) => {
                    const list = tickets.filter((t) => t.stage === key);
                    return (
                      <section key={key} className={s.kdsCol} data-stage={key} aria-label={label}>
                        <header>
                          <span>{label}</span>
                          <b>{list.length}</b>
                        </header>
                        {list.map((t) => (
                          <article key={t.id} className={s.ticket} data-stage={key}>
                            <div className={s.ticketTop}>
                              <strong>{t.id}</strong>
                              <span>
                                <FiClock /> {t.minutes} min
                              </span>
                            </div>
                            <small>{t.order}</small>
                            <div className={s.ticketMeta}>
                              <em data-type={t.type}>{t.type}</em>
                              {t.table && <b>Table {t.table}</b>}
                            </div>
                            <ul>
                              {t.items.map(([name, q]) => (
                                <li key={name}>
                                  <b>{q}×</b>
                                  {name}
                                </li>
                              ))}
                            </ul>
                            {t.note && <p className={s.ticketNote}>Note: {t.note}</p>}
                            <div className={s.ticketActions}>
                              {key !== 'new' && (
                                <button className={s.outlineButton} onClick={() => move(t.id, -1)}>
                                  Undo
                                </button>
                              )}
                              <button className={s.iconButton} aria-label={`Print ${t.id}`} onClick={() => setStatus(`${t.id} sent to the kitchen printer (demo).`)}>
                                <FiPrinter />
                              </button>
                              <button className={s.greenButton} onClick={() => move(t.id, 1)}>
                                {key === 'new' ? 'Start cooking' : key === 'preparing' ? 'Mark ready' : 'Served'}
                              </button>
                            </div>
                          </article>
                        ))}
                        {!list.length && <p className={s.kdsEmpty}>No tickets</p>}
                      </section>
                    );
                  })}
                </div>
              )}

              {screen === 'Sales' && (
                <>
                  <div className={s.stats}>
                    <Stat label="Receipts" value={sales.length} icon={FiFileText} />
                    <Stat label="Collected sales" value={lkr(salesTotal)} />
                    <Stat label="Refunded (demo)" value={lkr(0)} />
                    <Stat label="Sales after refunds" value={lkr(salesTotal)} />
                  </div>
                  <label className={s.search}>
                    <FiSearch />
                    <input placeholder="Search sales…" aria-label="Search sales" value={search} onChange={(e) => setSearch(e.target.value)} />
                  </label>
                  <div className={s.tableWrap}>
                    <table>
                      <thead>
                        <tr>
                          {['Receipt', 'Type', 'Customer', 'Payment', 'Total', 'Status', ''].map((l, i) => (
                            <th key={i}>{l}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {sales
                          .filter((x) => `${x.receipt} ${x.customer} ${x.payment} ${x.type}`.toLowerCase().includes(search.toLowerCase()))
                          .map((x) => (
                            <tr key={x.receipt}>
                              <td>
                                <strong>{x.receipt}</strong>
                                <small>Sam Perera</small>
                              </td>
                              <td>{x.type}</td>
                              <td>{x.customer}</td>
                              <td>{x.payment}</td>
                              <td>{lkr(x.total)}</td>
                              <td>
                                <span className={s.badge}>Completed</span>
                              </td>
                              <td>
                                <button className={s.textButton} onClick={() => setReceipt(x)}>
                                  View receipt
                                </button>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}

              {receipt && (
                <div className={s.receipt} role="status">
                  <FiCheckCircle />
                  <div>
                    <strong>
                      {receipt.receipt} · {lkr(receipt.total)}
                    </strong>
                    <span>
                      {receipt.type} · {receipt.payment} · Sample receipt
                    </span>
                  </div>
                  <button aria-label="Close sample receipt" onClick={() => setReceipt(null)}>
                    <FiX />
                  </button>
                </div>
              )}
              <p className={s.feedback} role="status">
                {status || 'Interactive sample based on the RestoMaster screens. Try a sale — it appears on the kitchen display.'}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className={s.caption}>
        <span>
          {view === 'interactive'
            ? 'Interactive frontend demo · sample data · no backend connection'
            : 'Actual RestoMaster screenshots supplied by WebPoint'}
        </span>
        <button onClick={reset}>
          <FiRefreshCw />
          Reset demo
        </button>
      </div>
    </div>
  );
}

function ReportPanels({ total }) {
  const heights = [38, 66, 40, 40, 58, 52, 50];
  const days = ['28 Nov', '29 Nov', '30 Nov', '1 Dec', '2 Dec', '3 Dec', '4 Dec'];
  return (
    <div className={s.reportPanels}>
      <div className={s.performance}>
        <h4>Sales performance</h4>
        <p>Net sales by day · LKR · sample data</p>
        <div className={s.barChart} role="img" aria-label="Illustrative sales performance over 7 days">
          {heights.map((h, i) => (
            <div key={days[i]}>
              <span style={{ height: `${h}%` }} />
              <small>{days[i].split(' ')[0]}</small>
            </div>
          ))}
        </div>
      </div>
      <div className={s.paymentChart}>
        <h4>Payment methods</h4>
        <p>Gross receipts by tender type</p>
        <div className={s.donut} role="img" aria-label="Sample payments: cash 50%, card 27%, bank transfer 23%">
          <span>
            Total collected<strong>{lkr(total)}</strong>
          </span>
        </div>
        {[
          ['Cash', '50%'],
          ['Card', '27%'],
          ['Bank transfer', '23%'],
        ].map(([name, pct], i) => (
          <div className={s.legend} key={name}>
            <span>
              <i style={{ background: ['#16514f', '#ddb34a', '#9b2f2f'][i] }} />
              {name}
            </span>
            <b>{pct}</b>
          </div>
        ))}
      </div>
    </div>
  );
}
