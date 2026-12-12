import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { FiArrowRight, FiCheck, FiCheckCircle, FiHeadphones, FiMessageCircle, FiPhone, FiPrinter } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { GlassBackdrop } from '../../../components/glass/Glass';
import { serviceOrdersAPI, getDashboardRoute } from '../../services/api';
import { useUsdLkr, dual, fmtLkr, fmtUsd } from '../../../data/fx';
import './OrderCheckout.css';
import './ServiceInvoice.css';

const PHONES = [
  { label: '070-7312180', href: 'tel:+94707312180' },
  { label: '071-6646377', href: 'tel:+94716646377' },
];
const WHATSAPP = 'https://wa.me/94706646255';

const STATUS = {
  new: ['Awaiting agent call', 'is-wait'],
  contacted: ['Agent in touch', 'is-wait'],
  confirmed: ['Confirmed', 'is-ok'],
  'in-progress': ['Work in progress', 'is-ok'],
  completed: ['Completed', 'is-ok'],
  cancelled: ['Cancelled', 'is-off'],
};
const STAGES = [
  { key: 'new', title: 'Order placed', text: 'Your invoice is ready' },
  { key: 'contacted', title: 'Agent contacts you', text: 'Call + dashboard message' },
  { key: 'confirmed', title: 'Quote confirmed', text: 'Final scope & price agreed' },
  { key: 'in-progress', title: 'Work starts', text: 'Track it in your dashboard' },
];
const day = (d) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

export default function ServiceInvoice() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [err, setErr] = useState('');
  const fx = useUsdLkr();
  const fresh = params.get('new') === '1';

  useEffect(() => {
    serviceOrdersAPI.one(id)
      .then((r) => setOrder(r.data.order))
      .catch((e) => setErr(e.response?.status === 404 ? 'We could not find this invoice.' : 'Could not load your invoice. Please refresh.'));
  }, [id]);

  const dash = (tab) => navigate(`${getDashboardRoute()}?tab=${tab}`);

  if (err || !order) {
    return (
      <div className="wp oc"><GlassBackdrop /><div className="oc-wrap"><p className={err ? 'oc-error' : 'oc-muted'}>{err || 'Loading your invoice…'}</p></div></div>
    );
  }

  const [statusText, statusCls] = STATUS[order.status] || STATUS.new;
  // amounts fixed on the order day (older orders: convert at today's rate)
  const rate = order.fx?.rate || fx.rate;
  const { lkr, usd } = order.amounts?.lkr ? order.amounts : dual(order.plan.amount, order.plan.currency, rate);
  const reached = order.status === 'cancelled' ? 0 : Math.max(0, STAGES.findIndex((s) => s.key === order.status));
  const cur = order.status === 'completed' ? STAGES.length : reached + 1; // stages before this are done

  return (
    <div className="wp oc inv-page">
      <GlassBackdrop />
      <div className="oc-wrap inv-wrap">
        {fresh && (
          <div className="inv-banner wp-glass">
            <span className="inv-banner-ic"><FiCheckCircle /></span>
            <div>
              <h1>Thank you! Your order is placed.</h1>
              <p>Order <b>{order.orderNo}</b> · invoice <b>{order.invoice.number}</b>. We also emailed a copy to {order.contact.email}.</p>
            </div>
          </div>
        )}

        {/* What happens next */}
        <section className="inv-agent wp-glass">
          <span className="inv-agent-ic"><FiHeadphones /></span>
          <div className="inv-agent-body">
            <h2>{order.status === 'new' ? 'An agent will connect with you shortly' : 'Your WebPoint agent'}</h2>
            <p>
              One of our agents will call you on <b>{order.contact.phone}</b> and message you in your dashboard — usually within one business day —
              to talk through your project, confirm the final quote and share payment details. Nothing is charged until you agree.
            </p>
            <div className="inv-contact">
              {PHONES.map((p) => <a key={p.href} href={p.href} className="inv-chip"><FiPhone /> {p.label}</a>)}
              <a href={WHATSAPP} target="_blank" rel="noreferrer" className="inv-chip inv-chip--wa"><FaWhatsapp /> WhatsApp</a>
              <button type="button" className="inv-chip inv-chip--hot" onClick={() => dash('messages')}><FiMessageCircle /> Message our team</button>
            </div>
          </div>
        </section>

        <ol className="inv-steps">
          {STAGES.map((s, i) => (
            <li key={s.key} className={i < cur ? 'is-done' : i === cur ? 'is-now' : ''}>
              <span>{i < cur ? <FiCheck /> : i + 1}</span>
              <b>{s.title}</b><small>{s.text}</small>
            </li>
          ))}
        </ol>

        {/* The invoice */}
        <article className="inv-doc" aria-label={`Invoice ${order.invoice.number}`}>
          <header className="inv-doc-head">
            <div>
              <div className="inv-brand">WebPoint<span>.lk</span></div>
              <small>Digital systems that drive growth<br />070-7312180 · 071-6646377</small>
            </div>
            <div className="inv-doc-meta">
              <h2>INVOICE</h2>
              <dl>
                <div><dt>Invoice no.</dt><dd>{order.invoice.number}</dd></div>
                <div><dt>Order no.</dt><dd>{order.orderNo}</dd></div>
                <div><dt>Date</dt><dd>{day(order.invoice.issuedAt || order.createdAt)}</dd></div>
              </dl>
              <span className={`inv-status ${statusCls}`}>{order.invoice.status === 'paid' ? 'Paid' : statusText}</span>
            </div>
          </header>

          <section className="inv-bill">
            <div>
              <h3>Bill to</h3>
              <p><b>{order.contact.company || order.contact.name}</b>{order.contact.company && <><br />{order.contact.name}</>}<br />{order.contact.phone}<br />{order.contact.email}</p>
            </div>
            <div>
              <h3>Payment</h3>
              <p>{order.invoice.status === 'paid' ? 'Received — thank you.' : 'Due after your agent confirms the final quote. No payment is needed today.'}</p>
            </div>
          </section>

          <table className="inv-table">
            <thead><tr><th>Description</th><th>Qty</th><th>Amount</th></tr></thead>
            <tbody>
              <tr>
                <td>
                  <b>{order.service.name} — {order.plan.name} plan</b>
                  <ul>{(order.plan.features || []).map((f) => <li key={f}>{f}</li>)}</ul>
                </td>
                <td>1</td>
                <td>{fmtLkr(lkr)}<small>{fmtUsd(usd)} · upwards</small></td>
              </tr>
            </tbody>
          </table>

          <div className="inv-totals">
            <div><span>Subtotal</span><b>{fmtLkr(lkr)}</b></div>
            <div><span>Paid today</span><b>LKR 0</b></div>
            <div className="inv-total"><span>Estimated total</span><b>{fmtLkr(lkr)}</b></div>
            <div className="inv-usd"><span>In US dollars</span><b>{fmtUsd(usd)}</b></div>
            <small className="inv-rate">{order.plan.currency === 'LKR' ? 'Priced in LKR' : 'Priced in USD'} · 1 USD = LKR {Number(rate).toFixed(2)}{order.fx?.at ? ` (${day(order.fx.at)})` : ''}</small>
          </div>

          {order.notes && <p className="inv-notes"><b>Your notes:</b> {order.notes}</p>}
          <p className="inv-foot">The amount is the starting price of the plan. Your agent confirms the final quote with you before any work or payment.</p>
        </article>

        <div className="inv-actions">
          <button type="button" className="wp-btn wp-btn--primary" onClick={() => dash('service-packages')}>Go to my dashboard <FiArrowRight /></button>
          <button type="button" className="wp-btn" onClick={() => window.print()}><FiPrinter /> Print / save PDF</button>
          <Link className="wp-btn" to="/service">Explore more services</Link>
        </div>
      </div>
    </div>
  );
}
