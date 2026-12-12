import React, { useCallback, useEffect, useState } from 'react';
import { IoAlertCircleOutline, IoArrowForward, IoCheckmarkCircleOutline, IoHourglassOutline, IoReceiptOutline, IoWalletOutline } from 'react-icons/io5';
import { packagesAPI } from '../../services/api';
import { useAuth } from '../../../context/AuthContext';
import PayInvoice, { INVOICE_STATUS, day, money } from '../client/InvoiceSheet';
import '../client/client.css';

const FILTERS = [
  { key: 'all', label: 'All', st: ['pending', 'overdue', 'submitted', 'paid'] },
  { key: 'due', label: 'To pay', st: ['pending', 'overdue'] },
  { key: 'submitted', label: 'Being checked', st: ['submitted'] },
  { key: 'paid', label: 'Paid', st: ['paid'] },
];
const plural = (n) => `${n} invoice${n === 1 ? '' : 's'}`;

/** Client payments: every project invoice. Open one to view, print and pay it by bank transfer. */
export default function Payment() {
  const { user } = useAuth();
  const [packages, setPackages] = useState(null);
  const [failed, setFailed] = useState(false);
  const [openId, setOpenId] = useState(null);
  const [filter, setFilter] = useState('all');

  const load = useCallback(() => packagesAPI.getMyPackages()
    .then((r) => { setPackages(r.data.packages || []); setFailed(false); })
    .catch(() => setFailed(true)), []);
  useEffect(() => { load(); }, [load]);

  if (!packages) {
    return (
      <div className="cv pz"><div className="pz-empty">
        {failed
          ? <><IoAlertCircleOutline /><h3>Could not load your invoices</h3><button type="button" className="cv-btn" onClick={load}>Try again</button></>
          : <p>Loading your invoices…</p>}
      </div></div>
    );
  }

  const all = packages.flatMap((pkg) => (pkg.invoices || []).map((inv) => ({ pkg, inv })))
    .sort((a, b) => new Date(b.inv.createdAt || 0) - new Date(a.inv.createdAt || 0));
  const pick = (key) => { const { st } = FILTERS.find((f) => f.key === key); return all.filter((x) => st.includes(x.inv.status)); };
  const sum = (key) => pick(key).reduce((s, x) => s + (x.inv.amount || 0), 0);
  const list = pick(filter);
  const open = all.find((x) => x.inv._id === openId);

  const stats = [
    { label: 'To pay', value: money(sum('due')), sub: plural(pick('due').length), icon: <IoWalletOutline />, color: '#ff9f0a', f: 'due' },
    { label: 'Being checked', value: money(sum('submitted')), sub: plural(pick('submitted').length), icon: <IoHourglassOutline />, color: '#0a84ff', f: 'submitted' },
    { label: 'Paid', value: money(sum('paid')), sub: plural(pick('paid').length), icon: <IoCheckmarkCircleOutline />, color: '#30d158', f: 'paid' },
    { label: 'All invoices', value: money(sum('all')), sub: plural(all.length), icon: <IoReceiptOutline />, color: '#5e5ce6', f: 'all' },
  ];

  return (
    <div className="cv pz">
      <div className="pz-head"><h2>Payments & invoices</h2><p>Open an invoice to see it in full, pay by bank transfer and send us your slip.</p></div>

      <div className="cv-kpis">
        {stats.map((s, i) => (
          <button type="button" key={s.label} className="cv-kpi" style={{ '--c': s.color, '--d': `${i * 60}ms` }} onClick={() => setFilter(s.f)}>
            <span className="cv-kpi-ic">{s.icon}</span>
            <span className="cv-kpi-txt"><small>{s.label}</small><b>{s.value}</b><em>{s.sub}</em></span>
          </button>
        ))}
      </div>

      {all.length > 0 && (
        <div className="pz-filters" role="group" aria-label="Filter invoices">
          {FILTERS.map((f) => <button type="button" key={f.key} aria-pressed={filter === f.key} className={filter === f.key ? 'is-on' : ''} onClick={() => setFilter(f.key)}>{f.label}</button>)}
        </div>
      )}

      {list.length === 0 ? (
        <div className="pz-empty"><IoReceiptOutline /><h3>{all.length ? 'Nothing here' : 'No invoices yet'}</h3><p>{all.length ? 'No invoices match this filter.' : 'When your project manager sends an invoice, it appears here.'}</p></div>
      ) : (
        <ul className="pz-list">
          {list.map(({ pkg, inv }) => {
            const s = INVOICE_STATUS[inv.status] || INVOICE_STATUS.pending;
            const due = inv.status === 'pending' || inv.status === 'overdue';
            return (
              <li key={inv._id} style={{ '--c': s.color }}>
                <span className="pz-ic"><IoReceiptOutline /></span>
                <div className="pz-main">
                  <b>{inv.description || 'Project payment'}</b>
                  <span>{inv.invoiceNo} · {pkg.projectTitle || pkg.title}</span>
                  {due && inv.rejectedAt && <em>Payment not confirmed: {inv.rejectReason}</em>}
                </div>
                <div className="pz-amt"><b>{money(inv.amount)}</b><span>{inv.status === 'paid' ? `Paid ${day(inv.paidOn || inv.paidDate)}` : inv.dueDate ? `Due ${day(inv.dueDate)}` : `Issued ${day(inv.createdAt)}`}</span></div>
                <span className="pz-status"><i />{s.label}</span>
                <button type="button" className={`cv-btn ${due ? '' : 'cv-btn--ghost'}`} onClick={() => setOpenId(inv._id)}>{due ? 'View & pay' : 'View'} <IoArrowForward /></button>
              </li>
            );
          })}
        </ul>
      )}

      {open && <PayInvoice key={open.inv._id} pkg={open.pkg} inv={open.inv} client={user} onClose={() => setOpenId(null)} onSent={load} />}
    </div>
  );
}
