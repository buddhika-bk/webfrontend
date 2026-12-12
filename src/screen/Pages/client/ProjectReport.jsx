import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  IoClose, IoCalendarOutline, IoFlagOutline, IoTimeOutline, IoCheckmarkCircle, IoListOutline, IoTrendingUpOutline,
  IoDocumentTextOutline, IoReceiptOutline, IoChatbubblesOutline, IoPauseCircleOutline, IoEllipseOutline,
  IoCartOutline, IoGlobeOutline, IoCodeSlashOutline, IoMegaphoneOutline, IoCashOutline, IoColorPaletteOutline, IoCloudOutline, IoBulbOutline, IoCubeOutline,
} from 'react-icons/io5';
import { Ring } from './Charts';
import { PROJECT_STATUS } from './ClientOverview';
import { focusProject } from './MyProjects';
import './client.css';

const CAT = { pos: <IoCartOutline />, website: <IoGlobeOutline />, software: <IoCodeSlashOutline />, marketing: <IoMegaphoneOutline />, financial: <IoCashOutline />, design: <IoColorPaletteOutline />, cloud: <IoCloudOutline />, consulting: <IoBulbOutline />, other: <IoCubeOutline /> };
const dmy = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');
const lkr = (n) => `LKR ${Math.round(n || 0).toLocaleString('en-US')}`;
const dayKey = (d) => (d ? new Date(d).toDateString() : '');

/** Full project report for clients, in the dashboard's navy glass style. */
export default function ProjectReport({ pkg, onClose, showPayments = true }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [onClose]);

  const st = PROJECT_STATUS[pkg.status] || { label: pkg.status, color: '#8e8e93' };
  const tasks = pkg.tasks || [];
  const done = tasks.filter((t) => t.completed >= 100).length;
  const deadline = pkg.deadline || pkg.expiryDate;
  const left = deadline ? Math.ceil((new Date(deadline) - Date.now()) / 864e5) : null;
  const started = pkg.startDate || pkg.createdAt;
  const elapsed = started && deadline ? Math.min(100, Math.max(0, Math.round(((Date.now() - new Date(started)) / (new Date(deadline) - new Date(started))) * 100))) : null;

  // One entry per update: same text on the same day is shown once
  const seen = new Set();
  const updates = [...(pkg.progressNotes || [])]
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    .filter((n) => { const k = `${n.note}|${dayKey(n.updatedAt)}`; if (seen.has(k)) return false; seen.add(k); return true; });
  const noteTexts = new Set(updates.map((n) => n.note));
  const extra = [...new Set(pkg.recentUpdates || [])].filter((u) => !noteTexts.has(u));

  const ags = pkg.agreements || [];
  const agPending = ags.filter((a) => a.status === 'pending').length;
  const invs = pkg.invoices || [];
  const paid = invs.filter((i) => i.status === 'paid').reduce((s, i) => s + i.amount, 0);
  const billed = invs.reduce((s, i) => s + i.amount, 0);
  const go = (tab) => { onClose(); focusProject(pkg._id, tab); };

  return createPortal(
    <div className="pv-bg" onClick={onClose}>
      <div className="pv" role="dialog" aria-modal="true" aria-label={`${pkg.projectTitle || pkg.title} report`} style={{ '--sc': st.color }} onClick={(e) => e.stopPropagation()}>
        <header className="pv-head">
          <span className="mp-cat">{CAT[pkg.category] || CAT.other}</span>
          <div className="pv-title">
            <small>Project report</small>
            <h2>{pkg.projectTitle || pkg.title}</h2>
            <div className="mp-meta">
              <span className="mp-status"><i />{st.label}</span>
              <span style={{ textTransform: 'capitalize' }}>{pkg.category}</span>
              {pkg.holdInfo?.isOnHold && <span className="mp-hold"><IoPauseCircleOutline /> On hold</span>}
            </div>
          </div>
          <button type="button" className="nb-x" onClick={onClose} aria-label="Close"><IoClose /></button>
        </header>

        <div className="pv-body">
          {/* Summary */}
          <section className="pv-summary">
            <Ring value={pkg.progress || 0} size={112} stroke={11} color={st.color} label="complete" />
            <div className="pv-stats">
              <div><IoCalendarOutline /><span><small>Started</small><b>{dmy(started)}</b></span></div>
              <div><IoFlagOutline /><span><small>Deadline</small><b>{dmy(deadline)}</b></span></div>
              <div><IoTimeOutline /><span><small>Time left</small><b>{left === null ? '—' : pkg.status === 'completed' ? 'Finished' : left >= 0 ? `${left} day${left === 1 ? '' : 's'}` : `${-left} days over`}</b></span></div>
              <div><IoListOutline /><span><small>Milestones</small><b>{tasks.length ? `${done} of ${tasks.length} done` : '—'}</b></span></div>
            </div>
          </section>

          {elapsed !== null && pkg.status !== 'completed' && (
            <section className="pv-pace">
              <div className="pv-pace-row"><span>Work done</span><b>{pkg.progress || 0}%</b></div>
              <div className="pv-track"><span style={{ width: `${pkg.progress || 0}%`, background: st.color }} /></div>
              <div className="pv-pace-row"><span>Time used</span><b>{elapsed}%</b></div>
              <div className="pv-track"><span style={{ width: `${elapsed}%`, background: 'rgba(205,214,255,.45)' }} /></div>
            </section>
          )}

          {pkg.holdInfo?.isOnHold && (
            <div className="mp-hold-box"><IoPauseCircleOutline /><div><b>This project is on hold</b><span>{pkg.holdInfo.reason || 'We’ll let you know when work resumes.'}</span></div></div>
          )}

          <div className="pv-grid">
            <section className="pv-card">
              <h3><IoListOutline /> Milestones</h3>
              {tasks.length === 0 ? <p className="mp-muted">Milestones will appear here as the plan is set.</p> : (
                <ul className="pv-tasks">
                  {tasks.map((t, i) => {
                    const pct = Math.min(100, t.completed || 0);
                    const state = pct >= 100 ? 'done' : pct > 0 ? 'doing' : 'todo';
                    return (
                      <li key={i} className={`is-${state}`}>
                        <i>{state === 'done' ? <IoCheckmarkCircle /> : state === 'doing' ? <IoTimeOutline /> : <IoEllipseOutline />}</i>
                        <div>
                          <span className="pv-task-top"><b>{t.name}</b><em>{state === 'done' ? 'Done' : state === 'doing' ? `${pct}%` : 'Not started'}</em></span>
                          <span className="pv-track pv-track--sm"><span style={{ width: `${pct}%` }} /></span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <section className="pv-card">
              <h3><IoTrendingUpOutline /> Updates</h3>
              {updates.length === 0 && extra.length === 0 ? <p className="mp-muted">Updates approved by your project manager will show here.</p> : (
                <ol className="mp-timeline">
                  {updates.map((n, i) => <li key={i}><time>{dmy(n.updatedAt)}</time><p>{n.note}</p></li>)}
                  {extra.map((u, i) => <li key={`x${i}`}><p>{u}</p></li>)}
                </ol>
              )}
            </section>
          </div>

          <div className="mp-tiles pv-links">
            <button type="button" className={`mp-tile ${agPending ? 'is-hot' : ''}`} onClick={() => go('agreement')}>
              <span className="mp-tile-ic" style={{ '--c': '#0a84ff' }}><IoDocumentTextOutline /></span>
              <span><small>Agreements</small><b>{ags.length ? (agPending ? `${agPending} waiting for your signature` : `${ags.length - agPending} of ${ags.length} signed`) : 'None yet'}</b><em>Open agreements</em></span>
            </button>
            {showPayments && (
              <button type="button" className="mp-tile" onClick={() => go('payment')}>
                <span className="mp-tile-ic" style={{ '--c': '#30d158' }}><IoReceiptOutline /></span>
                <span><small>Payments</small><b>{billed ? `${lkr(paid)} of ${lkr(billed)} paid` : 'No invoices yet'}</b><em>Open payments</em></span>
              </button>
            )}
          </div>
        </div>

        <footer className="pv-foot">
          <button type="button" className="cv-btn cv-btn--ghost" onClick={() => { onClose(); window.dispatchEvent(new CustomEvent('wp:tab', { detail: 'messages' })); }}><IoChatbubblesOutline /> Ask a question</button>
          <button type="button" className="cv-btn" onClick={onClose}>Close</button>
        </footer>
      </div>
    </div>,
    document.body,
  );
}
