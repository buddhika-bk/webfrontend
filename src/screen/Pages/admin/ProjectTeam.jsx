import React, { useEffect, useState } from 'react';
import { IoPersonAddOutline, IoClose, IoTimeOutline, IoPeopleOutline } from 'react-icons/io5';
import { packagesAPI, staffAPI } from '../../services/api';
import './ProjectTeam.css';

const ROLE_LABEL = { pm: 'Project Manager', developer: 'Developer', supervisor: 'Supervisor', designer: 'Designer' };
const ROLE_COLOR = { pm: '#0a84ff', developer: '#30d158', supervisor: '#ff9f0a', designer: '#bf5af2' };
const DEFAULT_FOR = { 'project-manager': 'pm', supervisor: 'supervisor', designer: 'designer' };

const ACTION_LABEL = {
  'project.created': 'Project opened',
  'project.deleted': 'Project deleted',
  'project.hold_updated': 'Hold status changed',
  'member.assigned': 'Added to team',
  'member.removed': 'Removed from team',
  'progress.updated': 'Progress updated',
  'invoice.created': 'Invoice added',
  'invoice.payment_reference_submitted': 'Client sent payment details', 'invoice.payment_rejected': 'Payment sent back to client',
  'invoice.payment_confirmed': 'Payment confirmed',
  'agreement.sent': 'Agreement sent',
  'agreement.signed': 'Agreement signed',
  'agreement.declined': 'Agreement declined',
};

const nameOf = (u) => u?.staffDetails?.fullName || u?.email || 'Former staff member';
const when = (d) => new Date(d).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

function describe(e) {
  const m = e.meta || {};
  if (e.action === 'member.assigned' || e.action === 'member.removed') {
    const role = ROLE_LABEL[e.toState || e.fromState] || '';
    return [m.name, role].filter(Boolean).join(' · ');
  }
  if (e.action === 'progress.updated') {
    const parts = [];
    if (m.progressFrom !== m.progressTo) parts.push(`${m.progressFrom ?? 0}% → ${m.progressTo}%`);
    if (e.fromState !== e.toState) parts.push(`${e.fromState} → ${e.toState}`);
    if (e.comment) parts.push(`“${e.comment}”`);
    return parts.join(' · ');
  }
  if (m.invoiceNo) return [m.invoiceNo, m.amount && `LKR ${Number(m.amount).toLocaleString()}`, m.transactionId && `Ref ${m.transactionId}`].filter(Boolean).join(' · ');
  if (m.title) return m.title + (e.comment ? ` · “${e.comment}”` : '');
  return e.comment || '';
}

/**
 * Team + activity cards for a project.
 * canManage: admin, or this project's PM with members.manage. Only admins assign/remove the PM.
 */
export default function ProjectTeam({ pkg, isAdmin, canManage, onMembers, toast }) {
  const members = (pkg.members || []).filter((m) => m.active);
  const [adding, setAdding] = useState(false);
  const [dir, setDir] = useState([]);
  const [form, setForm] = useState({ user: '', role: 'developer' });
  const [busy, setBusy] = useState('');
  const [log, setLog] = useState(null);

  const loadLog = () => packagesAPI.adminAudit(pkg._id).then((r) => setLog(r.data.entries)).catch(() => setLog([]));
  useEffect(() => { if (canManage) loadLog(); }, [pkg._id, canManage]);
  useEffect(() => {
    if (adding && !dir.length) staffAPI.directory().then((r) => setDir(r.data.staff)).catch(() => toast('Could not load staff list', 'error'));
  }, [adding]);

  const onMemberIds = new Set(members.map((m) => String(m.user?._id || m.user)));
  const options = dir.filter((s) => !onMemberIds.has(String(s._id)));
  const roleChoices = Object.keys(ROLE_LABEL).filter((r) => isAdmin || r !== 'pm');

  const pick = (id) => {
    const s = dir.find((x) => String(x._id) === id);
    const role = DEFAULT_FOR[s?.staffRole] || 'developer';
    setForm({ user: id, role: roleChoices.includes(role) ? role : 'developer' });
  };

  const add = async (e) => {
    e.preventDefault();
    setBusy('add');
    try {
      const r = await packagesAPI.adminAddMember(pkg._id, form);
      onMembers(r.data.members);
      toast('Added to the project team');
      setAdding(false); setForm({ user: '', role: 'developer' });
      loadLog();
    } catch (ex) { toast(ex.response?.data?.message || 'Could not add', 'error'); }
    setBusy('');
  };

  const remove = async (m) => {
    const id = String(m.user?._id || m.user);
    if (!window.confirm(`Remove ${nameOf(m.user)} from this project? They lose access straight away.`)) return;
    setBusy(id);
    try {
      const r = await packagesAPI.adminRemoveMember(pkg._id, id);
      onMembers(r.data.members);
      toast('Removed from the project team');
      loadLog();
    } catch (ex) { toast(ex.response?.data?.message || 'Could not remove', 'error'); }
    setBusy('');
  };

  const hasPm = members.some((m) => m.role === 'pm');

  return (
    <>
      <div className="adm-detail-card pt-card">
        <div className="adm-dc-head">
          <h3>Project team</h3>
          {canManage && !adding && <button className="adm-dc-btn" onClick={() => setAdding(true)}><IoPersonAddOutline style={{ verticalAlign: '-2px', marginRight: 4 }} />Add member</button>}
        </div>

        {!hasPm && <div className="pt-warn">No project manager yet. {isAdmin ? 'Assign one so work can be reviewed.' : 'Ask an admin to assign one.'}</div>}

        {members.length === 0 && <p className="adm-dc-empty"><IoPeopleOutline style={{ verticalAlign: '-2px' }} /> No one assigned. Staff only see projects they are on.</p>}
        <ul className="pt-list">
          {members.map((m) => {
            const id = String(m.user?._id || m.user);
            const removable = canManage && (isAdmin || m.role !== 'pm');
            return (
              <li key={id} style={{ '--rc': ROLE_COLOR[m.role] }}>
                <span className="pt-av">{nameOf(m.user).charAt(0).toUpperCase()}</span>
                <div className="pt-who">
                  <b>{nameOf(m.user)}</b>
                  <div className="pt-meta">
                    <span className="pt-role"><i />{ROLE_LABEL[m.role]}</span>
                    {m.user?.staffDetails?.jobTitle && m.user.staffDetails.jobTitle !== ROLE_LABEL[m.role] && <span>{m.user.staffDetails.jobTitle}</span>}
                  </div>
                </div>
                {removable && (
                  <button className="pt-x" disabled={busy === id} onClick={() => remove(m)} aria-label={`Remove ${nameOf(m.user)}`}><IoClose /></button>
                )}
              </li>
            );
          })}
        </ul>

        {adding && (
          <form className="pt-add" onSubmit={add}>
            <select value={form.user} onChange={(e) => pick(e.target.value)} required aria-label="Staff member">
              <option value="">Choose a staff member…</option>
              {options.map((s) => <option key={s._id} value={s._id}>{s.name}{s.jobTitle ? ` · ${s.jobTitle}` : ''}</option>)}
            </select>
            <select value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))} aria-label="Project role">
              {roleChoices.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
            </select>
            <div className="pt-add-actions">
              <button type="button" className="adm-dc-btn" onClick={() => setAdding(false)}>Cancel</button>
              <button type="submit" className="adm-dc-btn adm-dc-btn--green" disabled={busy === 'add' || !form.user}>Add</button>
            </div>
            {dir.length > 0 && options.length === 0 && <small>Every active staff member is already on this team.</small>}
          </form>
        )}
      </div>

      {canManage && (
        <div className="adm-detail-card pt-card">
          <div className="adm-dc-head"><h3>Activity log</h3><span className="pt-muted">Read-only record</span></div>
          {!log && <p className="adm-dc-empty">Loading…</p>}
          {log && log.length === 0 && <p className="adm-dc-empty">No recorded activity yet. New actions appear here.</p>}
          <ol className="pt-log">
            {log?.map((e) => (
              <li key={e._id}>
                <IoTimeOutline />
                <div>
                  <b>{ACTION_LABEL[e.action] || e.action}</b>
                  {describe(e) && <span className="pt-detail">{describe(e)}</span>}
                  <small>{when(e.at)} · {e.actor?.name || 'System'}{e.actor?.role ? ` (${e.actor.role})` : e.actor?.type ? ` (${e.actor.type})` : ''}</small>
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
    </>
  );
}
