import React, { useEffect, useMemo, useState } from 'react';
import {
  IoLayersOutline, IoCheckmarkDoneOutline, IoWalletOutline, IoAlertCircleOutline, IoRocketOutline, IoChatbubblesOutline,
  IoArrowForward, IoDocumentTextOutline, IoTrendingUpOutline, IoReceiptOutline, IoSparklesOutline, IoPauseCircleOutline,
} from 'react-icons/io5';
import { packagesAPI, chatAPI, ordersAPI, notificationsAPI } from '../../services/api';
import UserAvatar, { nameOf } from '../../../components/glass/UserAvatar';
import { Donut, ProgressBars, LineChart, Ring } from './Charts';
import { TYPE_ICON, timeAgo } from './NotificationBell';
import './client.css';

export const PROJECT_STATUS = {
  'in-progress': { label: 'In progress', color: '#0a84ff' },
  active:        { label: 'Active', color: '#30d158' },
  pending:       { label: 'Starting soon', color: '#ff9f0a' },
  completed:     { label: 'Completed', color: '#bf5af2' },
  expired:       { label: 'Expired', color: '#8e8e93' },
  cancelled:     { label: 'Cancelled', color: '#ff453a' },
};
const lkr = (n) => `LKR ${Math.round(n || 0).toLocaleString('en-US')}`;
const shortLkr = (n) => (n >= 1e6 ? `LKR ${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `LKR ${Math.round(n / 1e3)}K` : lkr(n));
const greeting = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; };
const go = (tab) => window.dispatchEvent(new CustomEvent('wp:tab', { detail: tab }));

export default function ClientOverview({ user, kind = 'business' }) {
  const [pkgs, setPkgs] = useState(null);
  const [orders, setOrders] = useState([]);
  const [conv, setConv] = useState(null);
  const [feed, setFeed] = useState([]);
  const [range, setRange] = useState(6);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    packagesAPI.getMyPackages().then((r) => setPkgs(r.data.packages || [])).catch(() => setPkgs([]));
    ordersAPI.my().then((r) => setOrders(r.data.orders || [])).catch(() => {});
    chatAPI.getConversation().then((r) => setConv(r.data.conversation)).catch(() => {});
    notificationsAPI.list().then((r) => setFeed(r.data.items || [])).catch(() => {});
  }, []);

  const P = pkgs || [];
  const live = P.filter((p) => !['cancelled', 'expired'].includes(p.status));
  const invoices = P.flatMap((p) => (p.invoices || []).map((i) => ({ ...i, project: p.title })));
  const paid = invoices.filter((i) => i.status === 'paid').reduce((s, i) => s + (i.amount || 0), 0);
  const billed = invoices.reduce((s, i) => s + (i.amount || 0), 0);
  const due = invoices.filter((i) => ['pending', 'overdue'].includes(i.status));
  const toSign = P.flatMap((p) => (p.agreements || []).filter((a) => a.status === 'pending'));
  const onHold = P.filter((p) => p.holdInfo?.isOnHold);
  const avg = live.length ? Math.round(live.reduce((s, p) => s + (p.progress || 0), 0) / live.length) : 0;
  const liveSystems = orders.filter((o) => ['trial', 'active', 'renewal-due'].includes(o.displayStatus || o.status));

  const statusData = Object.entries(PROJECT_STATUS).map(([key, m]) => ({ key, label: m.label, color: m.color, value: P.filter((p) => p.status === key).length }))
    .filter((d) => d.value || ['in-progress', 'completed', 'pending'].includes(d.key));
  const invoiceData = [
    { key: 'paid', label: 'Paid', color: '#30d158', value: paid },
    { key: 'pending', label: 'Awaiting payment', color: '#ff9f0a', value: invoices.filter((i) => i.status === 'pending').reduce((s, i) => s + i.amount, 0) },
    { key: 'submitted', label: 'Being checked', color: '#0a84ff', value: invoices.filter((i) => i.status === 'submitted').reduce((s, i) => s + i.amount, 0) },
    { key: 'overdue', label: 'Overdue', color: '#ff453a', value: invoices.filter((i) => i.status === 'overdue').reduce((s, i) => s + i.amount, 0) },
  ];
  const bars = P.filter((p) => !status || p.status === status).map((p) => {
    const tasks = p.tasks || [];
    return {
      key: p._id, label: p.title, value: p.progress || 0, color: PROJECT_STATUS[p.status]?.color || '#0a84ff',
      sub: `${PROJECT_STATUS[p.status]?.label || p.status}${tasks.length ? ` · ${tasks.filter((t) => t.completed >= 100).length}/${tasks.length} tasks done` : ''}${p.deadline ? ` · due ${new Date(p.deadline).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}` : ''}`,
    };
  });

  // Payments and activity per month
  const months = useMemo(() => {
    const out = []; const d = new Date(); d.setDate(1);
    for (let i = range - 1; i >= 0; i -= 1) { const m = new Date(d.getFullYear(), d.getMonth() - i, 1); out.push(m); }
    return out;
  }, [range]);
  const inMonth = (date, m) => { if (!date) return false; const t = new Date(date); return t.getFullYear() === m.getFullYear() && t.getMonth() === m.getMonth(); };
  const lineLabels = months.map((m) => m.toLocaleDateString('en-GB', { month: 'short' }));
  const paySeries = [
    { key: 'billed', label: 'Invoiced', color: '#0a84ff', values: months.map((m) => invoices.filter((i) => inMonth(i.createdAt, m)).reduce((s, i) => s + i.amount, 0)) },
    { key: 'paid', label: 'Paid', color: '#30d158', values: months.map((m) => invoices.filter((i) => i.status === 'paid' && inMonth(i.paidDate || i.updatedAt, m)).reduce((s, i) => s + i.amount, 0)) },
  ];
  const actSeries = [
    { key: 'updates', label: 'Progress updates', color: '#bf5af2', values: months.map((m) => P.flatMap((p) => p.progressNotes || []).filter((n) => inMonth(n.updatedAt, m)).length) },
    { key: 'events', label: 'Account activity', color: '#32ade6', values: months.map((m) => feed.filter((f) => inMonth(f.at, m)).length) },
  ];
  const [lineMode, setLineMode] = useState('payments');

  const actions = [
    due.length && { tone: 'warn', icon: <IoReceiptOutline />, text: `${due.length} invoice${due.length > 1 ? 's' : ''} to pay · ${lkr(due.reduce((s, i) => s + i.amount, 0))}`, tab: 'payment' },
    toSign.length && { tone: 'info', icon: <IoDocumentTextOutline />, text: `${toSign.length} agreement${toSign.length > 1 ? 's' : ''} waiting for your signature`, tab: 'agreement' },
    onHold.length && { tone: 'grey', icon: <IoPauseCircleOutline />, text: `${onHold.length} project${onHold.length > 1 ? 's' : ''} on hold`, tab: 'hold-working' },
    conv?.unreadByUser && { tone: 'violet', icon: <IoChatbubblesOutline />, text: `${conv.unreadByUser} new message${conv.unreadByUser > 1 ? 's' : ''} from our team`, tab: 'messages' },
  ].filter(Boolean);

  const kpis = [
    { label: 'Active projects', value: live.filter((p) => p.status !== 'completed').length, sub: `${P.filter((p) => p.status === 'completed').length} completed`, icon: <IoLayersOutline />, color: '#0a84ff', tab: 'my-packages' },
    { label: 'Average progress', value: `${avg}%`, sub: 'across live projects', icon: <IoTrendingUpOutline />, color: '#bf5af2', tab: 'progress' },
    { label: 'Paid so far', value: shortLkr(paid), sub: billed ? `of ${shortLkr(billed)} invoiced` : 'No invoices yet', icon: <IoWalletOutline />, color: '#30d158', tab: 'payment' },
    { label: 'Live systems', value: liveSystems.length, sub: `${orders.length} order${orders.length === 1 ? '' : 's'} in total`, icon: <IoRocketOutline />, color: '#ff9f0a', tab: 'orders' },
  ];

  const loading = pkgs === null;
  const hasPayTab = kind === 'business';

  return (
    <div className="cv">
      {/* Hero */}
      <section className="cv-hero">
        <UserAvatar user={user} className="cv-hero-av" />
        <div className="cv-hero-text">
          <span>{greeting()},</span>
          <h2>{nameOf(user)}</h2>
          <p>{loading ? 'Loading your account…' : actions.length ? `You have ${actions.length} thing${actions.length > 1 ? 's' : ''} to look at today.` : 'Everything is on track. Here is how your projects are going.'}</p>
        </div>
        <Ring value={avg} size={108} stroke={11} color="#30d158" label="overall" />
      </section>

      {/* KPI tiles */}
      <div className="cv-kpis">
        {kpis.map((k, i) => (
          <button type="button" key={k.label} className="cv-kpi" style={{ '--c': k.color, '--d': `${i * 60}ms` }} onClick={() => (k.tab !== 'payment' || hasPayTab) && go(k.tab)}>
            <span className="cv-kpi-ic">{k.icon}</span>
            <span className="cv-kpi-txt"><small>{k.label}</small><b>{loading ? '—' : k.value}</b><em>{k.sub}</em></span>
            <IoArrowForward className="cv-kpi-go" />
          </button>
        ))}
      </div>

      {/* Needs attention */}
      {actions.length > 0 && (
        <div className="cv-actions">
          {actions.filter((a) => a.tab !== 'payment' || hasPayTab).map((a) => (
            <button key={a.tab} type="button" className={`cv-action cv-action--${a.tone}`} onClick={() => go(a.tab)}>{a.icon}<span>{a.text}</span><IoArrowForward /></button>
          ))}
        </div>
      )}

      <div className="cv-grid">
        {/* Project status pie */}
        <section className="cv-card">
          <header><div><h3>Projects by status</h3><p>Click a slice to filter the progress chart</p></div>{status && <button type="button" className="cv-chip" onClick={() => setStatus(null)}>Clear filter ✕</button>}</header>
          {P.length ? (
            <Donut data={statusData} centerLabel="projects" selected={status} onSelect={(k) => setStatus((s) => (s === k ? null : k))} />
          ) : <EmptyChart text="Your projects will appear here once we start working together." />}
        </section>

        {/* Progress bars */}
        <section className="cv-card">
          <header><div><h3>Progress by project</h3><p>{status ? `Showing ${PROJECT_STATUS[status]?.label.toLowerCase()} projects` : 'Approved progress from your project team'}</p></div>
            <button type="button" className="cv-link" onClick={() => go('my-packages')}>My projects <IoArrowForward /></button></header>
          {loading ? <p className="ch-empty">Loading…</p> : <ProgressBars data={bars} onSelect={() => go('my-packages')} empty={P.length ? 'No projects with this status.' : 'No projects yet.'} />}
        </section>

        {/* Line chart */}
        <section className="cv-card cv-wide">
          <header>
            <div><h3>{lineMode === 'payments' ? 'Invoices & payments' : 'Project activity'}</h3><p>Hover the chart for monthly figures · click a legend item to hide it</p></div>
            <div className="cv-seg-row">
              <div className="cv-seg">
                <button type="button" className={lineMode === 'payments' ? 'is-on' : ''} onClick={() => setLineMode('payments')}>Payments</button>
                <button type="button" className={lineMode === 'activity' ? 'is-on' : ''} onClick={() => setLineMode('activity')}>Activity</button>
              </div>
              <div className="cv-seg">
                {[3, 6, 12].map((n) => <button key={n} type="button" className={range === n ? 'is-on' : ''} onClick={() => setRange(n)}>{n}M</button>)}
              </div>
            </div>
          </header>
          {lineMode === 'payments'
            ? <LineChart labels={lineLabels} series={paySeries} format={lkr} emptyText="No invoices in this period." />
            : <LineChart labels={lineLabels} series={actSeries} emptyText="No activity in this period." />}
        </section>

        {/* Invoice pie */}
        <section className="cv-card">
          <header><div><h3>Invoices</h3><p>{billed ? `${Math.round((paid / billed) * 100)}% of the total is paid` : 'Nothing invoiced yet'}</p></div>
            {hasPayTab && <button type="button" className="cv-link" onClick={() => go('payment')}>Payments <IoArrowForward /></button>}</header>
          {billed ? <Donut data={invoiceData} size={180} thickness={26} centerLabel="invoiced" format={shortLkr} /> : <EmptyChart text="Invoices from your projects will show here." />}
        </section>

        {/* Activity */}
        <section className="cv-card">
          <header><div><h3>Recent activity</h3><p>The latest from your projects and systems</p></div></header>
          {feed.length === 0 ? <p className="ch-empty">No activity yet.</p> : (
            <ul className="cv-feed">
              {feed.slice(0, 6).map((n) => (
                <li key={n.id}>
                  <button type="button" onClick={() => go(n.tab)}>
                    <span className={`nb-ic nb-ic--${n.type}`}>{TYPE_ICON[n.type] || <IoSparklesOutline />}</span>
                    <span className="cv-feed-txt"><b>{n.title}</b><small>{n.body}</small></span>
                    <time>{timeAgo(n.at)}</time>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {!loading && P.length === 0 && orders.length === 0 && (
        <section className="cv-card cv-start">
          <IoAlertCircleOutline />
          <div><h3>Let’s get you started</h3><p>Start a free trial of one of our systems or ask us for a custom project.</p></div>
          <button type="button" className="cv-btn" onClick={() => go('service-packages')}>Browse services <IoArrowForward /></button>
        </section>
      )}
      {!loading && live.length > 0 && P.every((p) => p.status === 'completed') && (
        <p className="cv-note"><IoCheckmarkDoneOutline /> All your projects are complete.</p>
      )}
    </div>
  );
}

function EmptyChart({ text }) {
  return (
    <div className="cv-empty-chart">
      <svg viewBox="0 0 120 120" width="110" height="110" aria-hidden="true">
        <circle cx="60" cy="60" r="44" fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="18" />
        <circle cx="60" cy="60" r="44" fill="none" stroke="rgba(140,160,255,.3)" strokeWidth="18" strokeDasharray="60 300" strokeLinecap="round" transform="rotate(-90 60 60)" />
      </svg>
      <p>{text}</p>
    </div>
  );
}
