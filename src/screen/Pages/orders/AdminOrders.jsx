import React, { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ordersAPI } from '../../services/api';
import { ORDER_STATUSES, orderStatus, fmtDate, lkr } from './orderStatus';
import './Orders.css';
import Ico from '../../../components/glass/AppIcon';

const PRODUCTS = [
  ['', 'All systems'],
  ['mint-pos', 'Mint POS'],
  ['restomaster', 'RestoMaster'],
  ['salonflow', 'SalonFlow'],
  ['webpoint-one', 'Webpoint One'],
  ['webpoint-lms', 'Webpoint LMS'],
];

/** Admin: every system order, with the actions that drive the 14-day trial lifecycle. */
export default function AdminOrders({ initialSearch = '', readOnly = false }) {
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState({ status: '', product: '', search: initialSearch });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sel, setSel] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
      const [o, s] = await Promise.all([ordersAPI.adminList(params), ordersAPI.adminStats()]);
      setOrders(o.data.orders);
      setStats(s.data.stats);
    } catch {
      setError('Could not load orders.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const t = setTimeout(load, filters.search ? 300 : 0);
    return () => clearTimeout(t);
  }, [load, filters.search]);

  const onUpdated = (order) => {
    setOrders((list) => list.map((o) => (o._id === order._id ? order : o)));
    setSel(order);
    ordersAPI.adminStats().then((s) => setStats(s.data.stats)).catch(() => {});
  };

  const cards = stats
    ? [
        ['New requests', stats.requested, 'amber', 'trial-requested'],
        ['Active trials', stats.activeTrials, 'blue', 'trial'],
        ['Ending in 3 days', stats.expiringSoon, 'red', 'trial'],
        ['Trials expired', stats.expired, 'red', 'trial-expired'],
        ['Paid subscriptions', stats.active, 'green', 'active'],
        ['All orders', stats.total, 'grey', ''],
      ]
    : [];

  return (
    <div className="ord ord--admin">
      <div className="ord-stats">
        {cards.map(([label, val, tone, status]) => (
          <button
            key={label}
            className={`ord-stat ord-stat--${tone} ${filters.status === status && status ? 'is-on' : ''}`}
            onClick={() => setFilters((f) => ({ ...f, status }))}
          >
            <span>{label}</span>
            <b>{val}</b>
          </button>
        ))}
      </div>

      <div className="ord-filters">
        <input
          className="ord-input"
          placeholder="Search order no, business, name, email or phone…"
          value={filters.search}
          onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
        />
        <select className="ord-input" value={filters.status} onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}>
          <option value="">All statuses</option>
          {Object.entries(ORDER_STATUSES).map(([k, v]) => (
            <option key={k} value={k}>
              {v.label}
            </option>
          ))}
        </select>
        <select className="ord-input" value={filters.product} onChange={(e) => setFilters((f) => ({ ...f, product: e.target.value }))}>
          {PRODUCTS.map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
        <button className="ord-btn" onClick={load}>
          <Ico g="↻" /> Refresh
        </button>
      </div>

      {error && <p className="ord-error">{error}</p>}

      <div className="ord-table-wrap">
        <table className="ord-table">
          <thead>
            <tr>
              <th>Order</th>
              <th>Business</th>
              <th>System</th>
              <th>Status</th>
              <th>Trial ends</th>
              <th>Placed</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => {
              const st = orderStatus(o.displayStatus);
              return (
                <tr key={o._id} onClick={() => setSel(o)} className={sel?._id === o._id ? 'is-sel' : ''} tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && setSel(o)}>
                  <td>
                    <b>{o.orderNo}</b>
                  </td>
                  <td>
                    <b>{o.business.companyName}</b>
                    <small>
                      {o.contact.name} · {o.contact.phone}
                    </small>
                  </td>
                  <td>
                    {o.product.name}
                    <small>
                      {o.plan.name} · {lkr(o.plan.amount)}/{o.plan.billingCycle === 'annual' ? 'yr' : 'mo'}
                    </small>
                  </td>
                  <td>
                    <span className={`ord-badge ord-badge--${st.tone}`}>{st.label}</span>
                  </td>
                  <td>
                    {o.status === 'trial' ? (
                      <>
                        {fmtDate(o.trial.endsAt)}
                        <small>{o.displayStatus === 'trial-expired' ? 'ended' : `${o.trialDaysLeft} days left`}</small>
                      </>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td>{fmtDate(o.createdAt)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!loading && !orders.length && <p className="ord-empty">No orders match these filters.</p>}
        {loading && <p className="ord-empty">Loading…</p>}
      </div>

      {sel && <OrderPanel key={sel._id} order={sel} readOnly={readOnly} onClose={() => setSel(null)} onUpdated={onUpdated} />}
    </div>
  );
}

function OrderPanel({ order, readOnly, onClose, onUpdated }) {
  const [access, setAccess] = useState({
    accessUrl: order.access?.url || '',
    accessUsername: order.access?.username || '',
    accessNote: order.access?.note || '',
  });
  const [days, setDays] = useState(14);
  const [extend, setExtend] = useState(7);
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState(order.adminNotes || '');
  const [notify, setNotify] = useState(true);
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState('');
  const st = orderStatus(order.displayStatus);
  const b = order.business;

  async function run(action, payload = {}, confirmText) {
    if (confirmText && !window.confirm(confirmText)) return;
    setBusy(action);
    setMsg('');
    try {
      const r = await ordersAPI.adminUpdate(order._id, { action, notifyCustomer: notify, ...payload });
      onUpdated(r.data.order);
      setMsg('Saved ✓');
    } catch (e) {
      setMsg(e.response?.data?.message || 'Could not update the order.');
    } finally {
      setBusy('');
    }
  }

  return createPortal(
    <div className={`wpd ord ord-portal ${readOnly ? 'is-readonly' : ''}`}><div className="ord-panel-backdrop" onClick={onClose}>
      <aside className="ord-panel" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={`Order ${order.orderNo}`}>
        <header>
          <div>
            <span className="ord-no">{order.orderNo}</span>
            <h3>
              {order.product.name} · {order.plan.name}
            </h3>
            <p className="ord-sub">
              {lkr(order.plan.amount)} / {order.plan.billingCycle === 'annual' ? 'year' : 'month'} · placed {fmtDate(order.createdAt)}
            </p>
          </div>
          <button className="ord-x" onClick={onClose} aria-label="Close">
            <Ico g="✕" />
          </button>
        </header>
        <span className={`ord-badge ord-badge--${st.tone}`}>{st.label}</span>
        {order.status === 'trial' && (
          <p className="ord-sub">
            Trial {fmtDate(order.trial.startedAt)} → {fmtDate(order.trial.endsAt)}
            {order.displayStatus !== 'trial-expired' && ` · ${order.trialDaysLeft} days left`}
          </p>
        )}

        <section>
          <h4>Customer</h4>
          <dl className="ord-dl">
            <dt>Name</dt>
            <dd>{order.contact.name}</dd>
            <dt>Phone</dt>
            <dd>
              <a href={`tel:${order.contact.phone}`}>{order.contact.phone}</a> ·{' '}
              <a href={`https://wa.me/${order.contact.phone.replace(/\D/g, '').replace(/^0/, '94')}`} target="_blank" rel="noopener noreferrer">
                WhatsApp
              </a>
            </dd>
            <dt>Email</dt>
            <dd>
              <a href={`mailto:${order.contact.email}`}>{order.contact.email}</a>
            </dd>
            <dt>Account</dt>
            <dd>
              {order.user?.userType || '—'}
              {order.user && !order.user.isActive && ' (deactivated)'}
            </dd>
          </dl>
        </section>

        <section>
          <h4>Business</h4>
          <dl className="ord-dl">
            <dt>Name</dt>
            <dd>{b.companyName}</dd>
            {b.industry && (
              <>
                <dt>Industry</dt>
                <dd>{b.industry}</dd>
              </>
            )}
            <dt>Size</dt>
            <dd>
              {b.outlets || 1} outlet{b.outlets > 1 ? 's' : ''}
              {b.staffCount ? ` · ${b.staffCount} staff` : ''}
            </dd>
            {(b.address?.street || b.address?.city) && (
              <>
                <dt>Address</dt>
                <dd>{[b.address.street, b.address.city, b.address.country].filter(Boolean).join(', ')}</dd>
              </>
            )}
            {b.businessPhone && (
              <>
                <dt>Business phone</dt>
                <dd>{b.businessPhone}</dd>
              </>
            )}
            {b.registrationNumber && (
              <>
                <dt>Reg. no.</dt>
                <dd>{b.registrationNumber}</dd>
              </>
            )}
            {b.website && (
              <>
                <dt>Website</dt>
                <dd>
                  <a href={b.website} target="_blank" rel="noopener noreferrer">
                    {b.website}
                  </a>
                </dd>
              </>
            )}
          </dl>
          {order.notes && <p className="ord-pre ord-quote">“{order.notes}”</p>}
        </section>

        {readOnly && <p className="ord-note">Your role can view this order but not change it.</p>}
        <section className="ord-manage">
          <h4>Access details for the customer</h4>
          <div className="ord-form">
            <input className="ord-input" placeholder="System sign-in URL" value={access.accessUrl} onChange={(e) => setAccess((a) => ({ ...a, accessUrl: e.target.value }))} />
            <input className="ord-input" placeholder="Username" value={access.accessUsername} onChange={(e) => setAccess((a) => ({ ...a, accessUsername: e.target.value }))} />
            <textarea className="ord-input" rows="2" placeholder="Note shown to the customer (don’t put passwords here — send them separately)" value={access.accessNote} onChange={(e) => setAccess((a) => ({ ...a, accessNote: e.target.value }))} />
          </div>
        </section>

        <section className="ord-manage">
          <h4>Actions</h4>
          <label className="ord-check">
            <input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} /> Email the customer about trial / activation changes
          </label>
          <div className="ord-actions">
            {order.pendingChange?.planName && (
              <div className="ord-note">
                Customer asked to move to <b>{order.pendingChange.planName}</b> ({order.pendingChange.billingCycle}, {lkr(order.pendingChange.amount)}) on {fmtDate(order.pendingChange.requestedAt)}.
                <div className="ord-action" style={{ marginTop: 10 }}>
                  <button className="ord-btn ord-btn--green" disabled={!!busy} onClick={() => run('apply-change', {}, `Move this subscription to ${order.pendingChange.planName}?`)}>Apply plan change</button>
                  <button className="ord-btn ord-btn--danger" disabled={!!busy} onClick={() => run('reject-change', {}, 'Decline this plan change?')}>Decline</button>
                </div>
              </div>
            )}
            {order.status === 'active' && order.renewsAt && (
              <p className="ord-sub">Renews {fmtDate(order.renewsAt)} · {order.plan?.billingCycle} billing</p>
            )}
            {['trial-requested', 'cancelled'].includes(order.status) && (
              <div className="ord-action">
                <input className="ord-input ord-input--sm" type="number" min="1" max="90" value={days} onChange={(e) => setDays(e.target.value)} aria-label="Trial days" />
                <button className="ord-btn ord-btn--primary" disabled={!!busy} onClick={() => run('start-trial', { days, ...access })}>
                  {busy === 'start-trial' ? 'Starting…' : `Start ${days}-day trial`}
                </button>
              </div>
            )}
            {order.status === 'trial' && (
              <div className="ord-action">
                <input className="ord-input ord-input--sm" type="number" min="1" max="60" value={extend} onChange={(e) => setExtend(e.target.value)} aria-label="Extend by days" />
                <button className="ord-btn" disabled={!!busy} onClick={() => run('extend-trial', { days: extend })}>
                  Extend trial
                </button>
              </div>
            )}
            {['trial', 'trial-requested'].includes(order.status) && (
              <button className="ord-btn ord-btn--green" disabled={!!busy} onClick={() => run('activate', access, 'Mark this order as paid and activate the subscription?')}>
                <Ico g="✓" /> Activate paid subscription
              </button>
            )}
            {order.status !== 'cancelled' ? (
              <div className="ord-action">
                <input className="ord-input" placeholder="Cancel reason (optional)" value={reason} onChange={(e) => setReason(e.target.value)} />
                <button className="ord-btn ord-btn--danger" disabled={!!busy} onClick={() => run('cancel', { reason }, 'Cancel this order?')}>
                  Cancel order
                </button>
              </div>
            ) : (
              <button className="ord-btn" disabled={!!busy} onClick={() => run('reopen')}>
                Reopen order
              </button>
            )}
          </div>
        </section>

        <section>
          <h4>Internal notes</h4>
          <textarea className="ord-input" rows="3" placeholder="Only admins see this" value={notes} onChange={(e) => setNotes(e.target.value)} />
          <button className="ord-btn" disabled={!!busy} onClick={() => run('note', { adminNotes: notes, ...access })}>
            Save notes &amp; access details
          </button>
          {msg && <p className={msg.startsWith('Saved') ? 'ord-ok' : 'ord-error'}>{msg}</p>}
        </section>

        <section>
          <h4>History</h4>
          <ol className="ord-history">
            {[...(order.history || [])].reverse().map((h, i) => (
              <li key={i}>
                <span className={`ord-dot ord-dot--${orderStatus(h.status).tone}`} />
                <div>
                  <b>{h.note || orderStatus(h.status).label}</b>
                  <small>{new Date(h.at).toLocaleString('en-GB')}</small>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </aside>
    </div></div>,
    document.body,
  );
}
