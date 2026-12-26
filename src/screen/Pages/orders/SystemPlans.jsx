import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ordersAPI } from '../../services/api';
import { orderStatus, fmtDate, lkr } from './orderStatus';
import './Orders.css';
import './SystemPlans.css';
import SystemLogo from '../../../components/SystemLogo';
import Ico from '../../../components/glass/AppIcon';

const DAY = 864e5;
const daysUntil = (d) => (d ? Math.ceil((new Date(d) - Date.now()) / DAY) : null);
const perLabel = (cycle) => (cycle === 'annual' ? 'year' : 'month');

/** Shared data hook: the customer's orders + the system catalogue. */
export function useSystems() {
  const [orders, setOrders] = useState(null);
  const [catalog, setCatalog] = useState([]);
  const [error, setError] = useState('');
  const load = async () => {
    setError('');
    try {
      const [o, c] = await Promise.all([ordersAPI.my(), ordersAPI.catalog()]);
      setOrders(o.data.orders || []);
      setCatalog(c.data.products || []);
    } catch {
      setError('Could not load your systems. Please refresh.');
      setOrders([]);
    }
  };
  useEffect(() => { load(); }, []);
  return { orders, catalog, error, reload: load, setOrders };
}

/** Trial / billing-period bar used by plans and the progress timeline. */
export function PeriodBar({ order }) {
  const st = order.displayStatus || order.status;
  if (st === 'trial' || st === 'trial-expired') {
    const start = new Date(order.trial?.startedAt).getTime();
    const end = new Date(order.trial?.endsAt).getTime();
    const used = Math.min(100, Math.max(0, ((Date.now() - start) / (end - start)) * 100));
    const left = daysUntil(order.trial?.endsAt);
    return (
      <div className="sp-period">
        <div className="sp-period-top">
          <b>{left > 0 ? `${left} day${left === 1 ? '' : 's'} of free trial left` : 'Free trial ended'}</b>
          <span>{fmtDate(order.trial?.startedAt)} → {fmtDate(order.trial?.endsAt)}</span>
        </div>
        <div className={`sp-track ${left <= 3 ? 'is-warn' : ''}`}><i style={{ width: `${used}%` }} /></div>
      </div>
    );
  }
  if (st === 'active' && order.renewsAt) {
    const start = new Date(order.periodStart).getTime();
    const end = new Date(order.renewsAt).getTime();
    const used = Math.min(100, Math.max(0, ((Date.now() - start) / (end - start)) * 100));
    const left = daysUntil(order.renewsAt);
    return (
      <div className="sp-period">
        <div className="sp-period-top">
          <b>Renews on {fmtDate(order.renewsAt)}</b>
          <span>{left} day{left === 1 ? '' : 's'} left in this {perLabel(order.plan?.billingCycle)}ly period</span>
        </div>
        <div className={`sp-track sp-track--paid ${left <= 5 ? 'is-warn' : ''}`}><i style={{ width: `${used}%` }} /></div>
      </div>
    );
  }
  if (st === 'trial-requested') {
    return <p className="sp-muted">Your 14-day trial starts when our team sets up your system — usually within one business day.</p>;
  }
  return null;
}

function ChangePlan({ order, product, onDone }) {
  const [cycle, setCycle] = useState(order.plan?.billingCycle || 'monthly');
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState(null);
  const hasAnnual = product.plans.some((p) => p.annual);
  const currentMonthly = order.plan?.billingCycle === 'annual' ? (order.plan?.amount || 0) / 12 : order.plan?.amount || 0;
  const isActive = order.status === 'active';

  const choose = async (plan) => {
    setBusy(plan.name); setMsg(null);
    try {
      const r = await ordersAPI.changePlan(order._id, { plan: plan.name, billingCycle: cycle });
      setMsg({ ok: true, text: r.data.applied ? `Switched to ${plan.name}. Your trial continues with the new plan.` : `Request sent — we'll move you to ${plan.name} and confirm by email.` });
      onDone(r.data.order);
    } catch (e) {
      setMsg({ ok: false, text: e.response?.data?.message || 'Could not change the plan.' });
    } finally { setBusy(''); }
  };

  return (
    <div className="sp-change">
      <div className="sp-change-head">
        <h4>Change plan</h4>
        {hasAnnual && (
          <div className="sp-cycle" role="tablist">
            {['monthly', 'annual'].map((c) => (
              <button key={c} type="button" className={cycle === c ? 'is-on' : ''} onClick={() => setCycle(c)}>{c === 'monthly' ? 'Monthly' : 'Annual'}</button>
            ))}
          </div>
        )}
      </div>
      <div className="sp-plans">
        {product.plans.map((p) => {
          const amount = cycle === 'annual' ? p.annual : p.monthly;
          const current = p.name === order.plan?.name && cycle === order.plan?.billingCycle;
          const monthlyEq = cycle === 'annual' ? (p.annual || 0) / 12 : p.monthly;
          const kind = current ? 'Current plan' : monthlyEq > currentMonthly ? 'Upgrade' : monthlyEq < currentMonthly ? 'Downgrade' : 'Switch';
          return (
            <div key={p.name} className={`sp-plan ${current ? 'is-current' : ''} ${p.featured ? 'is-featured' : ''}`}>
              <span className={`sp-kind sp-kind--${kind.split(' ')[0].toLowerCase()}`}>{kind}</span>
              <h5>{p.name}</h5>
              <b>{amount ? lkr(amount) : '—'}<small>{amount ? ` / ${perLabel(cycle)}` : ' not available'}</small></b>
              <p>{p.summary}</p>
              <button
                type="button"
                className={`ord-btn ${kind === 'Upgrade' ? 'ord-btn--primary' : ''}`}
                disabled={current || !amount || !!busy || !!order.pendingChange?.planName}
                onClick={() => choose(p)}
              >
                {busy === p.name ? 'Saving…' : current ? 'Your plan' : isActive ? `Request ${kind.toLowerCase()}` : `${kind} now`}
              </button>
            </div>
          );
        })}
      </div>
      <p className="sp-muted">
        {isActive
          ? 'Paid subscriptions change at your next billing date — our team confirms the new price before anything is charged.'
          : 'During your free trial you can switch plans instantly — nothing is charged until you decide to continue.'}
      </p>
      {msg && <p className={msg.ok ? 'ord-ok' : 'ord-error'}>{msg.text}</p>}
    </div>
  );
}

/** My Packages → "Your WebPoint systems": every order with trial / renewal info and plan changes. */
export default function SystemPlans() {
  const { orders, catalog, error, setOrders } = useSystems();
  const [open, setOpen] = useState(null);
  const [withdrawing, setWithdrawing] = useState('');

  const byKey = useMemo(() => Object.fromEntries(catalog.map((p) => [p.key, p])), [catalog]);
  const owned = new Set((orders || []).filter((o) => o.status !== 'cancelled').map((o) => o.product?.key));
  const notOwned = catalog.filter((p) => !owned.has(p.key));
  const replace = (o) => setOrders((list) => list.map((x) => (x._id === o._id ? { ...x, ...o } : x)));

  const withdraw = async (o) => {
    setWithdrawing(o._id);
    try { const r = await ordersAPI.changePlan(o._id, { cancel: true }); replace(r.data.order); } catch { /* shown on next load */ }
    setWithdrawing('');
  };

  if (!orders) return <div className="ord-empty">Loading your systems…</div>;

  const counts = {
    trial: orders.filter((o) => ['trial', 'trial-requested'].includes(o.displayStatus || o.status)).length,
    active: orders.filter((o) => o.status === 'active').length,
    monthly: orders.filter((o) => o.status === 'active').reduce((s, o) => s + (o.plan?.billingCycle === 'annual' ? o.plan.amount / 12 : o.plan?.amount || 0), 0),
  };

  return (
    <section className="ord sp">
      <div className="ord-head">
        <div>
          <h2>Your WebPoint systems</h2>
          <p>Trials, subscriptions, renewal dates and plan options in one place.</p>
        </div>
        <Link to="/order" className="ord-btn ord-btn--primary">+ Add a system</Link>
      </div>

      <div className="sp-summary">
        <div><span>Systems</span><b>{orders.filter((o) => o.status !== 'cancelled').length}</b></div>
        <div><span>On free trial</span><b>{counts.trial}</b></div>
        <div><span>Paid subscriptions</span><b>{counts.active}</b></div>
        <div><span>Monthly spend</span><b>{lkr(Math.round(counts.monthly))}</b></div>
      </div>

      {error && <p className="ord-error">{error}</p>}

      {orders.length === 0 ? (
        <div className="ord-empty ord-empty--big">
          <span className="ord-empty-icon"><Ico g="🚀" /></span>
          <h3>No systems yet</h3>
          <p>Start a free 14-day trial of any WebPoint system below.</p>
        </div>
      ) : (
        <div className="ord-list">
          {orders.map((o) => {
            const st = orderStatus(o.displayStatus || o.status);
            const product = byKey[o.product?.key];
            const canChange = product && ['trial-requested', 'trial', 'active'].includes(o.status);
            return (
              <article key={o._id} className="ord-card sp-card">
                <header>
                  <SystemLogo id={o.product?.key} size={42} />
                  <div style={{ flex: 1 }}>
                    <span className="ord-no">{o.orderNo}</span>
                    <h3>{o.product?.name} <small>· {o.plan?.name}</small></h3>
                    <p className="ord-sub">{lkr(o.plan?.amount)} / {perLabel(o.plan?.billingCycle)}{o.status !== 'active' ? ' after the trial' : ''}</p>
                  </div>
                  <span className={`ord-badge ord-badge--${st.tone}`}>{st.label}</span>
                </header>

                <PeriodBar order={o} />

                {o.pendingChange?.planName && (
                  <div className="ord-note">
                    <Ico g="⏳" /> Change to <b>{o.pendingChange.planName}</b> ({o.pendingChange.billingCycle}, {lkr(o.pendingChange.amount)}) requested on {fmtDate(o.pendingChange.requestedAt)} — we'll confirm by email.
                    <button type="button" className="sp-link" disabled={withdrawing === o._id} onClick={() => withdraw(o)}>Withdraw request</button>
                  </div>
                )}

                {(o.access?.url || o.access?.username) && (
                  <div className="ord-access">
                    <h4>Your access</h4>
                    {o.access.url && <p>Sign in: <a href={o.access.url} target="_blank" rel="noreferrer">{o.access.url}</a></p>}
                    {o.access.username && <p>Username: <b>{o.access.username}</b></p>}
                  </div>
                )}

                <footer>
                  <span>Ordered {fmtDate(o.createdAt)}</span>
                  {canChange
                    ? <button type="button" className="sp-link" onClick={() => setOpen(open === o._id ? null : o._id)}>{open === o._id ? 'Hide plans' : 'Upgrade / change plan'}</button>
                    : <a href="https://wa.me/94707312180" target="_blank" rel="noreferrer">Need help?</a>}
                </footer>

                {open === o._id && product && <ChangePlan order={o} product={product} onDone={replace} />}
              </article>
            );
          })}
        </div>
      )}

      {notOwned.length > 0 && (
        <>
          <h4 className="sp-subhead">Add another system — 14 days free</h4>
          <div className="sp-addons">
            {notOwned.map((p) => (
              <Link key={p.key} to={`/order?product=${p.key}`} className="sp-addon" style={{ '--acc': p.accent }}>
                <i />
                <SystemLogo id={p.key} size={36} />
                <b>{p.name}</b>
                <span>{p.tagline}</span>
                <em>From {lkr(Math.min(...p.plans.map((x) => x.monthly)))} / month</em>
              </Link>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
