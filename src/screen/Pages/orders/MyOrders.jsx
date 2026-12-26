import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ordersAPI } from '../../services/api';
import { orderStatus, fmtDate, lkr } from './orderStatus';
import SystemLogo from '../../../components/SystemLogo';
import './Orders.css';
import Ico from '../../../components/glass/AppIcon';

/** Customer view of their system orders and 14-day trials (used in business + personal dashboards). */
export default function MyOrders() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');

  const load = () => {
    setError('');
    ordersAPI
      .my()
      .then((r) => setOrders(r.data.orders))
      .catch(() => setError('Could not load your orders. Please try again.'));
  };
  useEffect(load, []);

  if (error) {
    return (
      <div className="ord-empty">
        <p>{error}</p>
        <button className="ord-btn" onClick={load}>
          Retry
        </button>
      </div>
    );
  }
  if (!orders) return <div className="ord-empty">Loading your systems…</div>;

  return (
    <div className="ord">
      <div className="ord-head">
        <div>
          <h2>Systems &amp; free trials</h2>
          <p>Every WebPoint system you’ve ordered, with your trial status and sign-in details.</p>
        </div>
        <Link className="ord-btn ord-btn--primary" to="/order">
          + Order a system
        </Link>
      </div>

      {!orders.length ? (
        <div className="ord-empty ord-empty--big">
          <span className="ord-empty-icon"><Ico g="🚀" /></span>
          <h3>No systems yet</h3>
          <p>Try Mint POS, RestoMaster, SalonFlow, Webpoint One or LMS System free for 14 days.</p>
          <Link className="ord-btn ord-btn--primary" to="/order">
            Start a free trial
          </Link>
        </div>
      ) : (
        <div className="ord-list">
          {orders.map((o) => {
            const st = orderStatus(o.displayStatus);
            const total = o.trial?.days || 14;
            const left = o.trialDaysLeft ?? 0;
            const pct = o.status === 'trial' ? Math.max(4, Math.round(((total - left) / total) * 100)) : 0;
            return (
              <article key={o._id} className="ord-card">
                <header>
                  <SystemLogo id={o.product?.key} size={42} />
                  <div style={{ flex: 1 }}>
                    <span className="ord-no">{o.orderNo}</span>
                    <h3>
                      {o.product.name} <small>· {o.plan.name}</small>
                    </h3>
                    <p className="ord-sub">
                      {o.business.companyName} · {lkr(o.plan.amount)} / {o.plan.billingCycle === 'annual' ? 'year' : 'month'} after the trial
                    </p>
                  </div>
                  <span className={`ord-badge ord-badge--${st.tone}`}>{st.label}</span>
                </header>

                {o.displayStatus === 'trial-requested' && (
                  <p className="ord-note">
                    <Ico g="⏳" /> We’re setting up your {total}-day free trial. You’ll get your sign-in details by email and here — usually
                    within one business day.
                  </p>
                )}

                {o.status === 'trial' && (
                  <div className="ord-trial">
                    <div className="ord-trial-top">
                      <b>{o.displayStatus === 'trial-expired' ? 'Trial ended' : `${left} day${left === 1 ? '' : 's'} left`}</b>
                      <span>
                        {fmtDate(o.trial.startedAt)} → {fmtDate(o.trial.endsAt)}
                      </span>
                    </div>
                    <div className="ord-bar">
                      <span style={{ width: `${o.displayStatus === 'trial-expired' ? 100 : pct}%` }} />
                    </div>
                    {o.displayStatus === 'trial-expired' && (
                      <p className="ord-note">Your trial has ended. Contact us to continue with a paid plan — your data is kept.</p>
                    )}
                  </div>
                )}

                {(o.access?.url || o.access?.username || o.access?.note) && ['trial', 'active'].includes(o.status) && (
                  <div className="ord-access">
                    <h4>Your access</h4>
                    {o.access.url && (
                      <p>
                        Sign in:{' '}
                        <a href={o.access.url} target="_blank" rel="noopener noreferrer">
                          {o.access.url}
                        </a>
                      </p>
                    )}
                    {o.access.username && (
                      <p>
                        Username: <b>{o.access.username}</b>
                      </p>
                    )}
                    {o.access.note && <p className="ord-pre">{o.access.note}</p>}
                  </div>
                )}

                {o.status === 'active' && (
                  <p className="ord-note ord-note--ok"><Ico g="✓" /> Subscription active since {fmtDate(o.activatedAt)}. Thank you!</p>
                )}
                {o.status === 'cancelled' && (
                  <p className="ord-note ord-note--muted">This order was cancelled{o.cancelReason ? `: ${o.cancelReason}` : '.'}</p>
                )}

                <footer>
                  <span>Ordered {fmtDate(o.createdAt)}</span>
                  <Link to="/contact">Need help?</Link>
                </footer>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
