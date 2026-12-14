import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  IoCloudUploadOutline, IoAttachOutline, IoCheckmarkCircle, IoShieldCheckmarkOutline, IoArrowUndoOutline,
  IoCloseCircleOutline, IoPaperPlaneOutline, IoTimeOutline, IoEyeOutline, IoRefresh,
} from 'react-icons/io5';
import { packagesAPI } from '../../services/api';
import Attachments, { PendingFiles } from '../../../components/glass/Attachments';
import './ProgressReview.css';

const STATUS = {
  submitted:         { label: 'Waiting for supervisor', color: '#ff9f0a' },
  verified:          { label: 'Verified · waiting for PM', color: '#0a84ff' },
  approved:          { label: 'Approved · client can see it', color: '#30d158' },
  changes_requested: { label: 'Sent back for changes', color: '#ff453a' },
  rejected:          { label: 'Rejected', color: '#8e8e93' },
};
const ACTION_TEXT = { submitted: 'submitted', resubmitted: 'resubmitted', verified: 'verified', approved: 'approved and published', sent_back: 'sent back', rejected: 'rejected' };
const ROLE_TEXT = { pm: 'Project Manager', supervisor: 'Supervisor', developer: 'Developer', designer: 'Designer', admin: 'Admin' };
const who = (u) => u?.staffDetails?.fullName || (u?.userType === 'admin' ? 'Admin' : u?.email) || 'Someone';
const when = (d) => new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const MAX_FILES = 5;

/**
 * Progress review workflow on a project:
 * developer/designer submits → supervisor verifies → project manager approves → client sees it.
 */
export default function ProgressReview({ pkg, isAdmin, can, toast, onPublished }) {
  const [data, setData] = useState(null);
  const [form, setForm] = useState(null);           // { summary, progress, files, previous }
  const [busy, setBusy] = useState(false);
  const [review, setReview] = useState(null);       // { id, action, comment }
  const [filter, setFilter] = useState('open');
  const fileRef = useRef(null);

  const load = useCallback(() => {
    packagesAPI.progressUpdates(pkg._id).then((r) => setData(r.data)).catch(() => setData({ updates: [], error: true }));
  }, [pkg._id]);
  useEffect(() => { load(); }, [load]);

  if (!data) return <div className="adm-detail-card pr-card"><div className="adm-dc-head"><h3>Progress updates</h3></div><p className="adm-dc-empty">Loading…</p></div>;

  const role = isAdmin ? 'admin' : data.myProjectRole;
  const canSubmit = can('progress.submit') && (data.canLead || ['developer', 'designer', 'pm', 'admin'].includes(role));
  // Mirrors the server: a role that was given verify/approve can use it on its projects, but not on its own work
  const extra = (u) => data.canLead && !['pm', 'admin'].includes(role) && String(u.author?._id || u.author) !== String(data.me);
  const supervises = (u) => (role === 'supervisor' || extra(u)) && can('progress.verify');
  const approves = (u) => role === 'admin' || ((role === 'pm' || extra(u)) && can('progress.approve'));
  const needsSupervisor = data.requiresSupervisor;

  const actionsFor = (u) => {
    const acts = [];
    if (u.status === 'submitted' && supervises(u)) acts.push('verify', 'send_back');
    if (approves(u) && (u.status === 'verified' || (u.status === 'submitted' && (!needsSupervisor || role === 'admin')))) acts.push('approve', 'send_back', 'reject');
    return [...new Set(acts)];
  };
  const waitingOnMe = data.updates.filter((u) => actionsFor(u).length).length;
  const shown = data.updates.filter((u) => (filter === 'open' ? ['submitted', 'verified', 'changes_requested'].includes(u.status) : true));

  const startForm = (prev) => setForm({
    summary: prev ? prev.summary : '', progress: prev ? prev.progress : pkg.progress || 0, files: [], previous: prev?._id,
  });

  const addFiles = (list) => {
    const next = [...form.files, ...list].slice(0, MAX_FILES);
    if (form.files.length + list.length > MAX_FILES) toast(`You can attach up to ${MAX_FILES} files.`, 'error');
    setForm((f) => ({ ...f, files: next }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    const fd = new FormData();
    fd.append('summary', form.summary);
    fd.append('progress', form.progress);
    if (form.previous) fd.append('previous', form.previous);
    form.files.forEach((f) => fd.append('files', f));
    try {
      await packagesAPI.submitProgress(pkg._id, fd);
      toast(needsSupervisor ? 'Submitted — the supervisor will verify it.' : 'Submitted — the project manager will review it.');
      setForm(null); setFilter('open'); load();
    } catch (ex) { toast(ex.response?.data?.message || 'Could not submit.', 'error'); }
    setBusy(false);
  };

  const doReview = async (id, action, comment = '') => {
    setBusy(true);
    try {
      await packagesAPI.reviewProgress(pkg._id, id, { action, comment });
      toast({ verify: 'Verified — sent to the project manager.', approve: 'Approved — the client can now see this progress.', send_back: 'Sent back to the author.', reject: 'Update rejected.' }[action]);
      setReview(null); load();
      if (action === 'approve') onPublished?.();
    } catch (ex) { toast(ex.response?.data?.message || 'Could not save the review.', 'error'); }
    setBusy(false);
  };

  return (
    <div className="adm-detail-card pr-card">
      <div className="adm-dc-head">
        <h3>Progress updates {waitingOnMe > 0 && <span className="pr-badge">{waitingOnMe} need you</span>}</h3>
        <div style={{ display: 'flex', gap: 6 }}>
          <button type="button" className="adm-dc-btn" onClick={load} aria-label="Refresh"><IoRefresh /></button>
          {canSubmit && !form && <button type="button" className="adm-dc-btn" onClick={() => startForm()}><IoCloudUploadOutline /> Submit progress</button>}
        </div>
      </div>

      <ol className="pr-flow" aria-label="Review steps">
        <li><b>1</b>Developer / designer submits</li>
        <li className={needsSupervisor ? '' : 'is-skip'}><b>2</b>Supervisor verifies{!needsSupervisor && <small>no supervisor on team</small>}</li>
        <li><b>3</b>Project manager approves</li>
        <li><b>4</b>Client sees it</li>
      </ol>

      {form && (
        <form className="pr-form" onSubmit={submit}>
          {form.previous && <div className="pr-note">Resubmitting an update that was sent back. Change what the reviewer asked for.</div>}
          <label className="pr-label">What was done?
            <textarea value={form.summary} onChange={(e) => setForm((f) => ({ ...f, summary: e.target.value }))} required rows={3} maxLength={4000}
              placeholder="e.g. Finished the menu screens and connected the printer. Screenshots attached." />
          </label>
          <label className="pr-label">Overall progress after this work: <b>{form.progress}%</b>
            <input type="range" min={0} max={100} step={5} value={form.progress} onChange={(e) => setForm((f) => ({ ...f, progress: Number(e.target.value) }))} />
          </label>
          <div
            className="pr-drop"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); addFiles([...e.dataTransfer.files]); }}
          >
            <button type="button" className="adm-dc-btn" onClick={() => fileRef.current?.click()}><IoAttachOutline /> Attach images or files</button>
            <span>or drop them here · up to {MAX_FILES}, 15 MB each</span>
            <input ref={fileRef} type="file" multiple hidden onChange={(e) => { addFiles([...e.target.files]); e.target.value = ''; }} />
          </div>
          <PendingFiles files={form.files} onRemove={(i) => setForm((f) => ({ ...f, files: f.files.filter((_, j) => j !== i) }))} />
          <div className="pr-form-actions">
            <button type="button" className="adm-dc-btn" onClick={() => setForm(null)}>Cancel</button>
            <button type="submit" className="adm-dc-btn adm-dc-btn--green" disabled={busy}><IoPaperPlaneOutline /> {busy ? 'Sending…' : 'Send for review'}</button>
          </div>
        </form>
      )}

      <div className="pr-tabs" role="tablist">
        <button type="button" className={filter === 'open' ? 'is-on' : ''} onClick={() => setFilter('open')}>In review</button>
        <button type="button" className={filter === 'all' ? 'is-on' : ''} onClick={() => setFilter('all')}>All ({data.updates.length})</button>
      </div>

      {shown.length === 0 && <p className="adm-dc-empty">{filter === 'open' ? 'Nothing waiting for review.' : 'No progress submitted yet.'}</p>}

      <ul className="pr-list">
        {shown.map((u) => {
          const st = STATUS[u.status];
          const acts = actionsFor(u);
          const mine = String(u.author?._id) === String(data.me);
          return (
            <li key={u._id} className="pr-item" style={{ '--sc': st.color }}>
              <div className="pr-item-head">
                <span className="pr-status"><i />{st.label}</span>
                <span className="pr-pct">{u.progress}%</span>
              </div>
              <p className="pr-summary">{u.summary}</p>
              <Attachments attachments={u.attachments} urlFor={(a) => packagesAPI.progressFilePath(pkg._id, u._id, a._id)} />

              <ul className="pr-history">
                {u.history.map((h, i) => (
                  <li key={i}>
                    <IoTimeOutline />
                    <span><b>{who(h.by)}</b> <em>({ROLE_TEXT[h.role] || h.role})</em> {ACTION_TEXT[h.action] || h.action} · {when(h.at)}
                      {h.comment && <q>{h.comment}</q>}
                    </span>
                  </li>
                ))}
              </ul>

              {acts.length > 0 && (review?.id === u._id ? (
                <div className="pr-review">
                  <textarea autoFocus rows={2} value={review.comment} onChange={(e) => setReview((r) => ({ ...r, comment: e.target.value }))}
                    placeholder={review.action === 'approve' || review.action === 'verify' ? 'Comment (optional)' : 'What needs to change? (required)'} />
                  <div className="pr-form-actions">
                    <button type="button" className="adm-dc-btn" onClick={() => setReview(null)}>Cancel</button>
                    <button type="button" className={`adm-dc-btn ${['approve', 'verify'].includes(review.action) ? 'adm-dc-btn--green' : 'pr-btn-danger'}`} disabled={busy}
                      onClick={() => doReview(u._id, review.action, review.comment)}>
                      {{ verify: 'Verify', approve: 'Approve & publish', send_back: 'Send back', reject: 'Reject' }[review.action]}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="pr-actions">
                  {acts.includes('verify') && <button type="button" className="adm-dc-btn adm-dc-btn--green" onClick={() => setReview({ id: u._id, action: 'verify', comment: '' })}><IoShieldCheckmarkOutline /> Verify</button>}
                  {acts.includes('approve') && <button type="button" className="adm-dc-btn adm-dc-btn--green" onClick={() => setReview({ id: u._id, action: 'approve', comment: '' })}><IoCheckmarkCircle /> Approve & show client</button>}
                  {acts.includes('send_back') && <button type="button" className="adm-dc-btn" onClick={() => setReview({ id: u._id, action: 'send_back', comment: '' })}><IoArrowUndoOutline /> Send back</button>}
                  {acts.includes('reject') && <button type="button" className="adm-dc-btn pr-btn-danger" onClick={() => setReview({ id: u._id, action: 'reject', comment: '' })}><IoCloseCircleOutline /> Reject</button>}
                </div>
              ))}

              {u.status === 'changes_requested' && mine && canSubmit && !form && (
                <div className="pr-actions"><button type="button" className="adm-dc-btn" onClick={() => startForm(u)}><IoCloudUploadOutline /> Fix and resubmit</button></div>
              )}
              {u.status === 'submitted' && needsSupervisor && approves(u) && role !== 'admin' && (
                <p className="pr-wait"><IoEyeOutline /> Waiting for the supervisor to verify before you can approve.</p>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
