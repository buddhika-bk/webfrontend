import React from 'react';
import { Link } from 'react-router-dom';
import { useSystems } from './SystemPlans';
import { orderStatus, lkr } from './orderStatus';
import './Orders.css';
import './SystemPlans.css';
import Ico from '../../../components/glass/AppIcon';
import UsdHint from '../../../components/UsdHint';

const ICONS = { 'mint-pos': <Ico g="🛒" />, restomaster: <Ico g="🍽️" />, salonflow: <Ico g="💇" />, 'webpoint-one': <Ico g="🏢" />, 'webpoint-lms': <Ico g="🎓" /> };

/** Services page → the five WebPoint systems, each with a free-trial button (or its current status). */
export default function SystemCatalog() {
  const { orders, catalog } = useSystems();
  const mine = Object.fromEntries((orders || []).filter((o) => o.status !== 'cancelled').map((o) => [o.product?.key, o]));

  return (
    <section className="ord sp">
      <div className="ord-head">
        <div>
          <h2>WebPoint systems</h2>
          <p>Every system comes with a free 14-day trial — no card needed.</p>
        </div>
      </div>
      <div className="sp-catalog">
        {catalog.map((p) => {
          const o = mine[p.key];
          const from = Math.min(...p.plans.map((x) => x.monthly));
          return (
            <article key={p.key} className="sp-sys" style={{ '--acc': p.accent }}>
              <div className="sp-sys-top">
                <span className="sp-sys-icon">{ICONS[p.key] || <Ico g="◈" />}</span>
                {o && <span className={`ord-badge ord-badge--${orderStatus(o.displayStatus || o.status).tone}`}>{orderStatus(o.displayStatus || o.status).label}</span>}
              </div>
              <h3>{p.name}</h3>
              <p className="sp-sys-tag">{p.tagline}</p>
              <ul>
                {p.plans.map((pl) => (
                  <li key={pl.name}><b>{pl.name}</b><span>{lkr(pl.monthly)}/mo<UsdHint inline lkr={pl.monthly} /></span></li>
                ))}
              </ul>
              <div className="sp-sys-foot">
                <span>From <b>{lkr(from)}</b>/month<UsdHint inline lkr={from} /></span>
                <div>
                  <Link to={p.path} className="ord-btn">Details</Link>
                  {o
                    ? <button type="button" onClick={() => window.dispatchEvent(new CustomEvent('wp:tab', { detail: 'my-packages' }))} className="ord-btn ord-btn--primary">Manage</button>
                    : <Link to={`/order?product=${p.key}`} className="ord-btn ord-btn--primary">Start free trial</Link>}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
