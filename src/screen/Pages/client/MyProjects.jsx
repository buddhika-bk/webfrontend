import React, { useEffect, useMemo, useState } from 'react';
import {
  IoSearchOutline, IoTrendingUpOutline, IoDocumentTextOutline, IoReceiptOutline, IoChatbubblesOutline, IoChevronDown,
  IoCalendarOutline, IoFlagOutline, IoCheckmarkCircle, IoTimeOutline, IoPauseCircleOutline, IoLayersOutline, IoArrowForward,
  IoCartOutline, IoGlobeOutline, IoCodeSlashOutline, IoMegaphoneOutline, IoCashOutline, IoColorPaletteOutline, IoCloudOutline, IoBulbOutline, IoCubeOutline,
} from 'react-icons/io5';
import { packagesAPI } from '../../services/api';
import { Ring } from './Charts';
import { PROJECT_STATUS } from './ClientOverview';
import './client.css';

const CAT = { pos: <IoCartOutline />, website: <IoGlobeOutline />, software: <IoCodeSlashOutline />, marketing: <IoMegaphoneOutline />, financial: <IoCashOutline />, design: <IoColorPaletteOutline />, cloud: <IoCloudOutline />, consulting: <IoBulbOutline />, other: <IoCubeOutline /> };
const lkr = (n) => `LKR ${Math.round(n || 0).toLocaleString('en-US')}`;
const dmy = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : null);
const daysTo = (d) => (d ? Math.ceil((new Date(d) - Date.now()) / 864e5) : null);

// Remember which project the client opened, so Progress / Agreements can focus on it
export const focusProject = (id, tab) => {
  if (id) sessionStorage.setItem('wp:focusProject', id); else sessionStorage.removeItem('wp:focusProject');
  if (tab) window.dispatchEvent(new CustomEvent('wp:tab', { detail: tab }));
};
export const getFocusProject = () => sessionStorage.getItem('wp:focusProject');

/** Bar shown above the Progress and Agreements pages, linking back to My Projects */
export function ProjectLinkBar({ page, showFocus = true }) {
  const [focus, setFocus] = useState(getFocusProject());
  const [title, setTitle] = useState('');
  useEffect(() => {
    if (!focus) return;
    packagesAPI.getMyPackage(focus).then((r) => setTitle(r.data.package?.title || '')).catch(() => setTitle(''));
  }, [focus]);
  const clear = () => { focusProject(null); setFocus(null); window.dispatchEvent(new Event('wp:focus')); };
  return (
    <div className="mp-linkbar">
      <button type="button" className="mp-back" onClick={() => focusProject(null, 'my-packages')}><IoLayersOutline /> My projects</button>
      <span className="mp-linkbar-sep">/</span>
      <b>{page}</b>
      {showFocus && focus && title && (
        <span className="mp-focus-chip">Showing <b>{title}</b><button type="button" onClick={clear} aria-label="Show all projects">Show all</button></span>
      )}
    </div>
  );
}

const needsYou = (p) => (p.agreements || []).some((a) => a.status === 'pending') || (p.invoices || []).some((i) => ['pending', 'overdue'].includes(i.status));

export default function MyProjects({ showPayments = true }) {
  const [pkgs, setPkgs] = useState(null);
  const [filter, setFilter] = useState('all');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(() => getFocusProject());

  useEffect(() => { packagesAPI.getMyPackages().then((r) => setPkgs(r.data.packages || [])).catch(() => setPkgs([])); }, []);

  const P = pkgs || [];
  const counts = {
    all: P.length,
    running: P.filter((p) => ['in-progress', 'active', 'pending'].includes(p.status)).length,
    done: P.filter((p) => p.status === 'completed').length,
    you: P.filter(needsYou).length,
  };
  const list = useMemo(() => P.filter((p) => (
    filter === 'all' ? true : filter === 'running' ? ['in-progress', 'active', 'pending'].includes(p.status) : filter === 'done' ? p.status === 'completed' : needsYou(p)
  )).filter((p) => !q || `${p.title} ${p.projectTitle || ''} ${p.category}`.toLowerCase().includes(q.toLowerCase())), [P, filter, q]);

  if (pkgs === null) return <div className="mp"><div className="mp-loading"><span className="mp-spin" /> Loading your projects…</div></div>;

  return (
    <div className="mp">
      <header className="mp-head">
        <div>
          <h2>My projects</h2>
          <p>Everything about your projects in one place — progress, agreements and payments. Open a project for the full picture.</p>
        </div>
        <label className="mp-search"><IoSearchOutline /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search projects" /></label>
      </header>

      <div className="mp-tabs" role="tablist">
        {[['all', 'All'], ['running', 'In progress'], ['done', 'Completed'], ['you', 'Needs you']].map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={filter === k} className={filter === k ? 'is-on' : ''} onClick={() => setFilter(k)}>
            {l}<em className={k === 'you' && counts.you ? 'is-hot' : ''}>{counts[k]}</em>
          </button>
        ))}
      </div>

      {P.length === 0 ? (
        <div className="mp-empty">
          <IoLayersOutline />
          <h3>No projects yet</h3>
          <p>When we start a project for you, you’ll follow its progress, sign agreements and see invoices here.</p>
          <button type="button" className="cv-btn" onClick={() => window.dispatchEvent(new CustomEvent('wp:tab', { detail: 'service-packages' }))}>Browse services <IoArrowForward /></button>
        </div>
      ) : list.length === 0 ? <p className="mp-none">No projects match.</p> : (
        <div className="mp-list">
          {list.map((p, i) => <ProjectCard key={p._id} p={p} i={i} open={open === p._id} onToggle={() => setOpen((o) => (o === p._id ? null : p._id))} showPayments={showPayments} />)}
        </div>
      )}
    </div>
  );
}

function ProjectCard({ p, i, open, onToggle, showPayments }) {
  const st = PROJECT_STATUS[p.status] || { label: p.status, color: '#8e8e93' };
  const ags = p.agreements || [];
  const invs = p.invoices || [];
  const agPending = ags.filter((a) => a.status === 'pending');
  const paid = invs.filter((x) => x.status === 'paid').reduce((s, x) => s + x.amount, 0);
  const billed = invs.reduce((s, x) => s + x.amount, 0);
  const nextDue = invs.filter((x) => ['pending', 'overdue'].includes(x.status)).sort((a, b) => new Date(a.dueDate || 0) - new Date(b.dueDate || 0))[0];
  const notes = [...(p.progressNotes || [])].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  const tasks = p.tasks || [];
  const deadline = p.deadline || p.expiryDate;
  const left = daysTo(deadline);

  return (
    <article className={`mp-card ${open ? 'is-open' : ''}`} style={{ '--sc': st.color, '--d': `${i * 60}ms` }}>
      <button type="button" className="mp-card-top" onClick={onToggle} aria-expanded={open}>
        <span className="mp-cat">{CAT[p.category] || CAT.other}</span>
        <span className="mp-title">
          <b>{p.projectTitle || p.title}</b>
          <span className="mp-meta">
            <span className="mp-status"><i />{st.label}</span>
            {deadline && <span><IoFlagOutline /> {left !== null && left >= 0 && p.status !== 'completed' ? `${left} day${left === 1 ? '' : 's'} left` : `Due ${dmy(deadline)}`}</span>}
            {p.holdInfo?.isOnHold && <span className="mp-hold"><IoPauseCircleOutline /> On hold</span>}
          </span>
        </span>
        <Ring value={p.progress || 0} size={64} stroke={7} color={st.color} />
        <IoChevronDown className="mp-chev" />
      </button>

      {/* Summary tiles: progress, agreements, payments */}
      <div className="mp-tiles">
        <button type="button" className="mp-tile" onClick={() => focusProject(p._id, 'progress')}>
          <span className="mp-tile-ic" style={{ '--c': '#bf5af2' }}><IoTrendingUpOutline /></span>
          <span><small>Latest progress</small><b>{notes[0]?.note || 'Work is getting started'}</b><em>{notes[0] ? dmy(notes[0].updatedAt) : `${p.progress || 0}% complete`}</em></span>
        </button>
        <button type="button" className={`mp-tile ${agPending.length ? 'is-hot' : ''}`} onClick={() => focusProject(p._id, 'agreement')}>
          <span className="mp-tile-ic" style={{ '--c': '#0a84ff' }}><IoDocumentTextOutline /></span>
          <span><small>Agreements</small>
            <b>{ags.length ? (agPending.length ? `${agPending.length} waiting for your signature` : `${ags.filter((a) => a.status === 'confirmed').length} of ${ags.length} signed`) : 'None yet'}</b>
            <em>{agPending.length ? 'Tap to review and sign' : ags.length ? 'All up to date' : 'We’ll send one when needed'}</em></span>
        </button>
        {showPayments && (
          <button type="button" className={`mp-tile ${nextDue ? 'is-hot' : ''}`} onClick={() => focusProject(p._id, 'payment')}>
            <span className="mp-tile-ic" style={{ '--c': '#30d158' }}><IoReceiptOutline /></span>
            <span><small>Payments</small>
              <b>{billed ? `${lkr(paid)} of ${lkr(billed)} paid` : 'No invoices yet'}</b>
              <em>{nextDue ? `${nextDue.invoiceNo} · ${lkr(nextDue.amount)}${nextDue.dueDate ? ` due ${dmy(nextDue.dueDate)}` : ''}` : billed ? (paid >= billed ? 'Fully paid' : 'We are checking your payment') : `Project value ${lkr(p.price?.amount)}`}</em></span>
          </button>
        )}
      </div>

      {open && (
        <div className="mp-detail">
          <div className="mp-detail-grid">
            <section>
              <h4>About this project</h4>
              {p.description ? <p className="mp-desc">{p.description}</p> : <p className="mp-muted">No description.</p>}
              <dl className="mp-dl">
                <div><dt><IoCalendarOutline /> Started</dt><dd>{dmy(p.startDate || p.createdAt)}</dd></div>
                {deadline && <div><dt><IoFlagOutline /> Deadline</dt><dd>{dmy(deadline)}</dd></div>}
                <div><dt><IoLayersOutline /> Category</dt><dd style={{ textTransform: 'capitalize' }}>{p.category}</dd></div>
                {p.price?.amount > 0 && <div><dt><IoCashOutline /> Value</dt><dd>{lkr(p.price.amount)}</dd></div>}
              </dl>
              {p.features?.length > 0 && (
                <>
                  <h4>What’s included</h4>
                  <ul className="mp-features">{p.features.map((f, k) => <li key={k}><IoCheckmarkCircle />{f}</li>)}</ul>
                </>
              )}
              {p.holdInfo?.isOnHold && (
                <div className="mp-hold-box"><IoPauseCircleOutline /><div><b>This project is on hold</b><span>{p.holdInfo.reason || 'We’ll let you know when work resumes.'}{p.holdInfo.expectedResumeDate && ` Expected to resume ${dmy(p.holdInfo.expectedResumeDate)}.`}</span></div></div>
              )}
            </section>

            <section>
              <h4>Milestones</h4>
              {tasks.length === 0 ? <p className="mp-muted">Milestones will appear here as the plan is set.</p> : (
                <ul className="mp-tasks">
                  {tasks.map((t, k) => (
                    <li key={k} className={t.completed >= 100 ? 'is-done' : ''}>
                      <span><i>{t.completed >= 100 ? <IoCheckmarkCircle /> : <IoTimeOutline />}</i>{t.name}</span>
                      <span className="mp-task-bar"><span style={{ width: `${t.completed}%` }} /></span>
                      <em>{t.completed}%</em>
                    </li>
                  ))}
                </ul>
              )}
              <h4>Progress timeline</h4>
              {notes.length === 0 ? <p className="mp-muted">Updates approved by your project manager will show here.</p> : (
                <ol className="mp-timeline">
                  {notes.slice(0, 5).map((n, k) => <li key={k}><time>{dmy(n.updatedAt)}</time><p>{n.note}</p></li>)}
                </ol>
              )}
            </section>
          </div>
          <div className="mp-detail-actions">
            <button type="button" className="cv-btn" onClick={() => focusProject(p._id, 'progress')}><IoTrendingUpOutline /> Full progress</button>
            <button type="button" className="cv-btn cv-btn--ghost" onClick={() => focusProject(p._id, 'agreement')}><IoDocumentTextOutline /> Agreements{agPending.length > 0 && <em className="mp-dot">{agPending.length}</em>}</button>
            {showPayments && <button type="button" className="cv-btn cv-btn--ghost" onClick={() => focusProject(p._id, 'payment')}><IoReceiptOutline /> Payments</button>}
            <button type="button" className="cv-btn cv-btn--ghost" onClick={() => window.dispatchEvent(new CustomEvent('wp:tab', { detail: 'messages' }))}><IoChatbubblesOutline /> Ask a question</button>
          </div>
        </div>
      )}
    </article>
  );
}
