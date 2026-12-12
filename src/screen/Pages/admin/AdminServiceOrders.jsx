import React, { useEffect, useState } from 'react';
import { IoReceiptOutline, IoCallOutline, IoMailOutline, IoChevronDown } from 'react-icons/io5';
import { serviceOrdersAPI } from '../../services/api';
import { fmt, fmtLkr, fmtUsd } from '../../../data/fx';
import './AdminServiceOrders.css';

const STATUSES = [
  ['new', 'New — call the customer', '#ff9f0a'],
  ['contacted', 'Contacted', '#0a84ff'],
  ['confirmed', 'Confirmed', '#30d158'],
  ['in-progress', 'In progress', '#5e5ce6'],
  ['completed', 'Completed', '#30d158'],
  ['cancelled', 'Cancelled', '#ff453a'],
];
const META = Object.fromEntries(STATUSES.map(([k, l, c]) => [k, { label: l, color: c }]));
const price = (o) => (o.amounts?.lkr ? { lkr: fmtLkr(o.amounts.lkr), usd: fmtUsd(o.amounts.usd) } : { lkr: fmt(o.plan.amount, o.plan.currency), usd: '' });
const when = (d) => new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

// Orders for our services (web, design, software, mobile). Each has an invoice; an agent calls the customer.
export default function AdminServiceOrders({ readOnly, search = '' }) {
  const [orders, setOrders] = useState(null);
  const [filter, setFilter] = useState('open');
  const [open, setOpen] = useState(null);
  const [note, setNote] = useState('');
  const [err, setErr] = useState('');

  const load = () => serviceOrdersAPI.adminList().then((r) => setOrders(r.data.orders || [])).catch(() => setOrders([]));
  useEffect(() => { load(); }, []);
  useEffect(() => { if (search) { setFilter('all'); const hit = orders?.find((o) => o.orderNo === search); if (hit) setOpen(hit._id); } }, [search, orders]);

  const update = async (o, body) => {
    setErr('');
    try {
      const r = await serviceOrdersAPI.adminUpdate(o._id, { ...body, note: note.trim() || undefined });
      setOrders((list) => list.map((x) => (x._id === o._id ? r.data.order : x)));
      setNote('');
    } catch (e) { setErr(e.response?.data?.message || 'Could not update the order.'); }
  };

  if (!orders) return <div className="aso"><p className="aso-muted">Loading service orders…</p></div>;
  const counts = { open: orders.filter((o) => !['completed', 'cancelled'].includes(o.status)).length, new: orders.filter((o) => o.status === 'new').length, all: orders.length };
  const shown = orders.filter((o) => (filter === 'all' ? true : filter === 'new' ? o.status === 'new' : !['completed', 'cancelled'].includes(o.status)));

  return (
    <section className="aso">
      <header className="aso-head">
        <div>
          <h2>Service orders</h2>
          <p>Web, design, software and app orders. Call the customer, then move the order along.</p>
        </div>
        <div className="aso-seg">
          {[['new', 'New'], ['open', 'Open'], ['all', 'All']].map(([k, l]) => (
            <button key={k} type="button" className={filter === k ? 'is-on' : ''} onClick={() => setFilter(k)}>{l}<em>{counts[k]}</em></button>
          ))}
        </div>
      </header>

      {shown.length === 0 && <p className="aso-muted">No service orders here yet.</p>}
      <div className="aso-list">
        {shown.map((o) => {
          const m = META[o.status] || META.new;
          const isOpen = open === o._id;
          return (
            <article key={o._id} className={`aso-card ${isOpen ? 'is-open' : ''}`} style={{ '--sc': m.color }}>
              <button type="button" className="aso-top" onClick={() => { setOpen(isOpen ? null : o._id); setNote(''); setErr(''); }}>
                <span className="aso-ic"><IoReceiptOutline /></span>
                <span className="aso-title">
                  <b>{o.service.name} · {o.plan.name}</b>
                  <small>{o.contact.company || o.contact.name} · {o.orderNo} · {when(o.createdAt)}</small>
                </span>
                <span className="aso-amt">{price(o).lkr}<small>{price(o).usd} · {o.invoice.status}</small></span>
                <span className="aso-status"><i />{m.label}</span>
                <IoChevronDown className="aso-chev" />
              </button>
              {isOpen && (
                <div className="aso-body">
                  <div className="aso-grid">
                    <div>
                      <h4>Customer</h4>
                      <p><b>{o.contact.name}</b>{o.contact.company && <> · {o.contact.company}</>} <span className="aso-tag">{o.customerType}</span></p>
                      <p className="aso-links">
                        <a href={`tel:${o.contact.phone.replace(/[^\d+]/g, '')}`}><IoCallOutline /> {o.contact.phone}</a>
                        <a href={`mailto:${o.contact.email}`}><IoMailOutline /> {o.contact.email}</a>
                      </p>
                      {o.notes && <p className="aso-notes">“{o.notes}”</p>}
                    </div>
                    <div>
                      <h4>Invoice {o.invoice.number}</h4>
                      <p>{price(o).lkr}{price(o).usd && ` (${price(o).usd})`} starting price · {o.invoice.status}{o.fx?.rate && <><br /><small>1 USD = LKR {o.fx.rate} on the order day</small></>}</p>
                      <ul className="aso-feats">{(o.plan.features || []).map((f) => <li key={f}>{f}</li>)}</ul>
                    </div>
                  </div>

                  <h4>History</h4>
                  <ol className="aso-hist">
                    {[...(o.history || [])].reverse().map((h, i) => (
                      <li key={i}><b>{META[h.status]?.label || h.status}</b>{h.note && <> — {h.note}</>}<small>{when(h.at)}</small></li>
                    ))}
                  </ol>

                  {!readOnly && (
                    <div className="aso-manage">
                      <input value={note} maxLength={500} onChange={(e) => setNote(e.target.value)} placeholder="Note for the history (optional) — e.g. called, agreed $280 final quote" />
                      <div className="aso-btns">
                        {STATUSES.filter(([k]) => k !== o.status && k !== 'new').map(([k, l, c]) => (
                          <button key={k} type="button" style={{ '--sc': c }} onClick={() => update(o, { status: k })}>{l.replace(' — call the customer', '')}</button>
                        ))}
                        {o.invoice.status !== 'paid' && <button type="button" className="aso-paid" onClick={() => update(o, { invoiceStatus: 'paid' })}>Mark invoice paid</button>}
                      </div>
                      {err && <p className="aso-err">{err}</p>}
                    </div>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
