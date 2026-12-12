import React from 'react';
import { Link } from 'react-router-dom';
import { useSystems, PeriodBar } from './SystemPlans';
import { orderStatus, fmtDate, lkr } from './orderStatus';
import './Orders.css';
import './SystemPlans.css';
import Ico from '../../../components/glass/AppIcon';

/** Progress page → where each system stands: requested → trial → paid, plus trial / renewal dates. */
export default function SystemTimeline() {
  const { orders, error } = useSystems();
  if (!orders) return <div className="ord-empty">Loading…</div>;
  const live = orders.filter((o) => o.status !== 'cancelled');

  return (
    <section className="ord sp">
      <div className="ord-head">
        <div>
          <h2>System progress</h2>
          <p>Free-trial periods, renewal dates and setup progress for your WebPoint systems.</p>
        </div>
      </div>
      {error && <p className="ord-error">{error}</p>}

      {live.length === 0 ? (
        <div className="ord-empty ord-empty--big">
          <span className="ord-empty-icon"><Ico g="📈" /></span>
          <h3>Nothing in progress yet</h3>
          <p>Start a 14-day free trial and track it here.</p>
          <Link to="/order" className="ord-btn ord-btn--primary">Start a free trial</Link>
        </div>
      ) : (
        <div className="ord-list">
          {live.map((o) => {
            const st = o.displayStatus || o.status;
            const s = orderStatus(st);
            const steps = [
              { key: 'req', label: 'Order placed', date: o.createdAt, done: true },
              { key: 'trial', label: 'Free trial', date: o.trial?.startedAt, done: !!o.trial?.startedAt || o.status === 'active' },
              { key: 'paid', label: 'Subscription', date: o.activatedAt, done: o.status === 'active' },
              { key: 'renew', label: o.status === 'active' ? `Renews ${fmtDate(o.renewsAt)}` : 'Renewal', date: null, done: false, next: o.status === 'active' },
            ];
            const current = o.status === 'active' ? 3 : o.trial?.startedAt ? 1 : 0;
            return (
              <article key={o._id} className="ord-card sp-card">
                <header>
                  <div>
                    <span className="ord-no">{o.orderNo}</span>
                    <h3>{o.product?.name} <small>· {o.plan?.name}</small></h3>
                    <p className="ord-sub">{lkr(o.plan?.amount)} / {o.plan?.billingCycle === 'annual' ? 'year' : 'month'}</p>
                  </div>
                  <span className={`ord-badge ord-badge--${s.tone}`}>{s.label}</span>
                </header>

                <ol className="sp-steps">
                  {steps.map((step, i) => (
                    <li key={step.key} className={`${step.done ? 'is-done' : ''} ${i === current ? 'is-current' : ''} ${step.next ? 'is-next' : ''}`}>
                      <i>{step.done ? <Ico g="✓" /> : i + 1}</i>
                      <b>{step.label}</b>
                      <span>{step.date ? fmtDate(step.date) : step.next ? 'Upcoming' : '—'}</span>
                    </li>
                  ))}
                </ol>

                <PeriodBar order={o} />

                {st === 'trial-expired' && (
                  <div className="ord-note">Your free trial has ended. Message us or reply to your trial email to continue on the {o.plan?.name} plan.</div>
                )}
                {o.pendingChange?.planName && (
                  <div className="ord-note">Plan change to <b>{o.pendingChange.planName}</b> is being processed.</div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
