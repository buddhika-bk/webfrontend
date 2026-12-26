import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { IoCheckmark, IoArrowForward, IoSparkles, IoReceiptOutline, IoChatbubblesOutline } from 'react-icons/io5';
import { SERVICES, chosenPlan, rememberPlan } from '../../../data/serviceCatalog';
import { serviceOrdersAPI } from '../../services/api';
import { useUsdLkr, dual, rateLine, fmt, fmtLkr, fmtUsd } from '../../../data/fx';
import Ico from '../../../components/glass/AppIcon';
import SystemLogo from '../../../components/SystemLogo';
import './client.css';

const STATUS = {
  new: ['Awaiting agent call', '#ff9f0a'],
  contacted: ['Agent in touch', '#0a84ff'],
  confirmed: ['Confirmed', '#30d158'],
  'in-progress': ['In progress', '#5e5ce6'],
  completed: ['Completed', '#30d158'],
  cancelled: ['Cancelled', '#ff453a'],
};

// Client dashboard › Services: every service we offer, with its plans, plus the customer's service orders.
// "Order this plan" goes to the checkout, which creates the order and shows the invoice.
export default function ServiceCatalog() {
  const navigate = useNavigate();
  const picked = useRef(chosenPlan()).current;
  const [active, setActive] = useState(() => (SERVICES.some((s) => s.id === picked?.service) ? picked.service : SERVICES[0].id));
  const [orders, setOrders] = useState([]);
  const fx = useUsdLkr();
  const pickedRef = useRef(null);
  const svc = SERVICES.find((s) => s.id === active);
  const isPicked = (p) => picked && picked.service === svc.id && picked.plan === p.name;

  useEffect(() => {
    serviceOrdersAPI.my().then((r) => setOrders(r.data.orders || [])).catch(() => {});
    if (pickedRef.current) setTimeout(() => pickedRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 250);
  }, []);

  const order = (plan) => {
    rememberPlan(svc.id, plan.name);
    navigate(`/service-checkout?service=${encodeURIComponent(svc.id)}&plan=${encodeURIComponent(plan.name)}`);
  };

  return (
    <div className="mp svc">
      <div className="mp-head">
        <div>
          <h2>Our services</h2>
          <p>Pick a service and a plan, then place your order. You get an invoice right away, and an agent contacts you to confirm the details.</p>
        </div>
      </div>

      {orders.length > 0 && (
        <section className="svc-orders">
          <h4 className="svc-label">Your service orders</h4>
          {orders.map((o) => {
            const [label, color] = STATUS[o.status] || STATUS.new;
            return (
              <div className="svc-order" key={o._id} style={{ '--sc': color }}>
                <span className="svc-order-ic"><IoReceiptOutline /></span>
                <div className="svc-order-main">
                  <b>{o.service.name} · {o.plan.name}</b>
                  <span>{o.orderNo} · {new Date(o.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })} · {o.amounts?.lkr ? `${fmtLkr(o.amounts.lkr)} · ${fmtUsd(o.amounts.usd)}` : fmt(o.plan.amount, o.plan.currency)} upwards</span>
                </div>
                <span className="svc-order-status"><i />{label}</span>
                <div className="svc-order-actions">
                  <button type="button" className="cv-btn cv-btn--ghost" onClick={() => window.dispatchEvent(new CustomEvent('wp:tab', { detail: 'messages' }))}><IoChatbubblesOutline /> Message</button>
                  <button type="button" className="cv-btn" onClick={() => navigate(`/invoice/${o._id}`)}>View invoice <IoArrowForward /></button>
                </div>
              </div>
            );
          })}
        </section>
      )}

      <div className="svc-tabs" role="tablist">
        {SERVICES.map((s) => (
          <button key={s.id} type="button" role="tab" aria-selected={active === s.id} className={active === s.id ? 'is-on' : ''}
            style={{ '--sc': s.color }} onClick={() => setActive(s.id)}>
            <Ico g={s.icon} /> {s.title}
          </button>
        ))}
      </div>

      <button type="button" className="svc-pos" onClick={() => document.getElementById('wp-systems')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
        <SystemLogo id="mint-pos" size={38} />
        <span><b>Need a POS system?</b><span>Mint POS is ready to use — checkout, stock, customers and reports. Start a free trial below.</span></span>
        <IoArrowForward />
      </button>

      <section className="svc-hero" key={svc.id} style={{ '--sc': svc.color }}>
        <div className="svc-img"><img src={svc.image} alt={svc.title} /></div>
        <div className="svc-info">
          <span className="svc-tag">{svc.tagline}</span>
          <h3>{svc.title}</h3>
          <p>{svc.description}</p>
          <ul className="svc-feats">
            {svc.features.map((f) => <li key={f}><IoCheckmark /> {f}</li>)}
          </ul>
        </div>
      </section>

      <h4 className="svc-label">Plans</h4>
      <div className="svc-plans" key={`p-${svc.id}`}>
        {svc.packages.map((p, i) => {
          const mine = isPicked(p);
          return (
            <article key={p.name} ref={mine ? pickedRef : undefined} style={{ '--sc': svc.color, '--d': `${i * 0.07}s` }}
              className={`svc-plan ${i === 1 ? 'is-pop' : ''} ${mine ? 'is-mine' : ''}`}>
              {mine ? <span className="svc-badge svc-badge--mine"><IoSparkles /> Your pick</span>
                : i === 1 && <span className="svc-badge">Popular</span>}
              <h5>{p.name}</h5>
              <div className="svc-price"><b>{dual(p.amount, p.currency, fx.rate).main}</b><span>upwards</span><em>{dual(p.amount, p.currency, fx.rate).alt}</em></div>
              <ul>{p.features.map((f) => <li key={f}><IoCheckmark /> {f}</li>)}</ul>
              <button type="button" className={`cv-btn ${i === 1 || mine ? 'svc-go' : 'cv-btn--ghost'} svc-choose`} onClick={() => order(p)}>
                Order this plan <IoArrowForward />
              </button>
            </article>
          );
        })}
      </div>
      <p className="svc-note">Prices in LKR and USD · {rateLine(fx)}. Prices are starting points — nothing is charged when you order. Your agent confirms the final quote with you first.</p>
    </div>
  );
}
