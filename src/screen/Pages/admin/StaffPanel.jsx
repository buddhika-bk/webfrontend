import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  IoPeopleOutline, IoPersonAddOutline, IoKeyOutline, IoShieldCheckmarkOutline, IoClose, IoMailOutline, IoCallOutline,
  IoBriefcaseOutline, IoPersonOutline, IoRefresh, IoTrashOutline, IoAdd, IoLockClosed, IoCheckmark, IoSparklesOutline,
  IoEyeOutline, IoEyeOffOutline, IoSaveOutline, IoArrowUndoOutline, IoSearchOutline, IoEllipsisHorizontal,
} from 'react-icons/io5';
import { staffAPI } from '../../services/api';
import { fmtDate } from '../orders/orderStatus';
import '../orders/Orders.css';
import './AdminUsersPanel.css';
import './StaffPanel.css';

const genPassword = () => {
  const c = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  const s = '!@#$%&*';
  const arr = new Uint32Array(12);
  crypto.getRandomValues(arr);
  const base = [...arr].map((n) => c[n % c.length]).join('');
  return `${base.slice(0, 6)}${s[arr[0] % s.length]}${base.slice(6, 11)}`;
};
const COLORS = ['#0a84ff', '#ff9f0a', '#30d158', '#bf5af2', '#ff375f', '#32ade6', '#5e5ce6', '#ffd60a'];

function Switch({ on, busy, onChange, label, disabled }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={busy || disabled}
      className={`au-switch ${on ? 'is-on' : ''}`} onClick={(e) => { e.stopPropagation(); onChange(); }}>
      <i />
    </button>
  );
}

function RoleBadge({ role }) {
  if (!role) return <span className="sf-role sf-role--none">No role</span>;
  return <span className="sf-role" style={{ '--rc': role.color }}><i />{role.name}</span>;
}

function Field({ label, icon, children, hint }) {
  return (
    <label className="sf-field">
      <span>{label}</span>
      <div className="sf-input">{icon && <i>{icon}</i>}{children}</div>
      {hint && <small>{hint}</small>}
    </label>
  );
}

/* ───────────── Team members ───────────── */
function StaffForm({ roles, catalog, staff, onClose, onSaved }) {
  const editing = !!staff;
  const [f, setF] = useState(() => ({
    fullName: staff?.staffDetails?.fullName || '', email: staff?.email || '', phone: staff?.staffDetails?.phone || '',
    jobTitle: staff?.staffDetails?.jobTitle || '', role: staff?.staffRole || roles[0]?.key || '', password: editing ? '' : genPassword(),
  }));
  const [show, setShow] = useState(!editing);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [confirmDel, setConfirmDel] = useState(false);
  const role = roles.find((r) => r.key === f.role);
  const set = (k) => (e) => { setErr(''); setF((x) => ({ ...x, [k]: e.target.value })); };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr('');
    try {
      const payload = { ...f };
      if (editing && !payload.password) delete payload.password;
      if (editing) delete payload.email;
      const r = editing ? await staffAPI.update(staff._id, payload) : await staffAPI.create(payload);
      onSaved(r.data.staff, editing ? 'updated' : 'created', !editing || f.password ? f.password : '');
    } catch (ex) {
      setErr(ex.response?.data?.message || 'Could not save.');
    } finally { setBusy(false); }
  };

  const remove = async () => {
    setBusy(true);
    try { await staffAPI.remove(staff._id); onSaved(staff, 'deleted'); } catch (ex) { setErr(ex.response?.data?.message || 'Could not delete.'); setBusy(false); }
  };

  return createPortal(
    <div className="au-portal" onClick={onClose}>
      <form className="au-drawer sf-drawer" onClick={(e) => e.stopPropagation()} onSubmit={submit} role="dialog" aria-label={editing ? 'Edit staff member' : 'Register staff member'}>
        <header className="sf-drawer-head">
          <span className="au-tile" style={{ '--tile': role?.color || '#5e5ce6' }}>{editing ? <IoPersonOutline /> : <IoPersonAddOutline />}</span>
          <div>
            <h3>{editing ? staff.staffDetails?.fullName || staff.email : 'Register staff member'}</h3>
            <p>{editing ? staff.email : 'Create a sign-in for someone on your team.'}</p>
          </div>
          <button type="button" className="au-icon-btn" onClick={onClose} aria-label="Close"><IoClose /></button>
        </header>

        <div className="sf-grid">
          <Field label="Full name" icon={<IoPersonOutline />}><input value={f.fullName} onChange={set('fullName')} required placeholder="Nimal Perera" /></Field>
          <Field label="Work email" icon={<IoMailOutline />}>
            <input type="email" value={f.email} onChange={set('email')} required placeholder="name@webpoint.lk" disabled={editing} />
          </Field>
          <Field label="Phone" icon={<IoCallOutline />}><input value={f.phone} onChange={set('phone')} placeholder="07X XXX XXXX" /></Field>
          <Field label="Job title" icon={<IoBriefcaseOutline />}><input value={f.jobTitle} onChange={set('jobTitle')} placeholder="e.g. Senior Developer" /></Field>
        </div>

        <div className="sf-block">
          <h4>Role</h4>
          <div className="sf-role-pick">
            {roles.map((r) => (
              <button type="button" key={r.key} className={f.role === r.key ? 'is-on' : ''} style={{ '--rc': r.color }} onClick={() => setF((x) => ({ ...x, role: r.key }))}>
                <i />
                <b>{r.name}</b>
                <span>{r.permissions.length} permission{r.permissions.length === 1 ? '' : 's'}</span>
              </button>
            ))}
          </div>
          {role && (
            <div className="sf-role-preview">
              <p>{role.description || 'No description.'}</p>
              <ul>
                {catalog.map((p) => (
                  <li key={p.key} className={role.permissions.includes(p.key) ? 'is-on' : ''}>
                    <i>{role.permissions.includes(p.key) ? <IoCheckmark /> : null}</i>{p.label}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="sf-block">
          <h4>{editing ? 'Reset password (optional)' : 'Temporary password'}</h4>
          <div className="sf-pass">
            <div className="sf-input"><i><IoKeyOutline /></i>
              <input type={show ? 'text' : 'password'} value={f.password} onChange={set('password')} minLength={8}
                required={!editing} placeholder={editing ? 'Leave empty to keep the current password' : 'At least 8 characters'} autoComplete="new-password" />
              <button type="button" className="sf-eye" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? <IoEyeOffOutline /> : <IoEyeOutline />}</button>
            </div>
            <button type="button" className="ord-btn" onClick={() => { setShow(true); setF((x) => ({ ...x, password: genPassword() })); }}><IoSparklesOutline /> Generate</button>
          </div>
          <small className="sf-hint">Share it with the staff member privately. They sign in at <b>/staff/login</b> and can change it from “Forgot password”.</small>
        </div>

        {err && <div className="sf-err">{err}</div>}

        <footer className="au-drawer-foot">
          <button type="submit" className="ord-btn ord-btn--primary" disabled={busy}>{busy ? 'Saving…' : editing ? <><IoSaveOutline /> Save changes</> : <><IoPersonAddOutline /> Register staff member</>}</button>
          {editing && (confirmDel ? (
            <div className="au-confirm">
              <span>Remove {staff.staffDetails?.fullName || staff.email}? They will lose access immediately.</span>
              <div>
                <button type="button" className="ord-btn" onClick={() => setConfirmDel(false)}>Keep</button>
                <button type="button" className="ord-btn ord-btn--danger" disabled={busy} onClick={remove}>Remove</button>
              </div>
            </div>
          ) : (
            <button type="button" className="ord-btn au-del" onClick={() => setConfirmDel(true)}><IoTrashOutline /> Remove staff member</button>
          ))}
        </footer>
      </form>
    </div>,
    document.body,
  );
}

function TeamTab({ roles, catalog, staff, setStaff, reload, flash }) {
  const [filter, setFilter] = useState('');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null); // staff object | 'new'
  const [busy, setBusy] = useState('');
  const [created, setCreated] = useState(null);
  const roleOf = (k) => roles.find((r) => r.key === k);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return staff.filter((s) => (!filter || s.staffRole === filter)
      && (!q || [s.email, s.staffDetails?.fullName, s.staffDetails?.jobTitle, s.staffDetails?.phone].some((v) => String(v || '').toLowerCase().includes(q))));
  }, [staff, filter, search]);

  const toggle = async (s) => {
    setBusy(s._id);
    try {
      const r = await staffAPI.update(s._id, { isActive: !s.isActive });
      setStaff((list) => list.map((x) => (x._id === s._id ? r.data.staff : x)));
      flash(`${s.staffDetails?.fullName || s.email} ${r.data.staff.isActive ? 'can sign in again' : 'can no longer sign in'}.`);
    } catch (e) { flash(e.response?.data?.message || 'Could not update.', false); }
    setBusy('');
  };

  const onSaved = (s, what, password) => {
    setEditing(null);
    if (what === 'deleted') setStaff((list) => list.filter((x) => x._id !== s._id));
    else if (what === 'created') setStaff((list) => [s, ...list]);
    else setStaff((list) => list.map((x) => (x._id === s._id ? s : x)));
    if (password) setCreated({ name: s.staffDetails?.fullName || s.email, email: s.email, password, reset: what === 'updated' });
    else flash(what === 'deleted' ? 'Staff member removed.' : 'Changes saved.');
    reload(true);
  };

  return (
    <>
      <div className="sf-roles-strip">
        <button type="button" className={`sf-chip ${!filter ? 'is-on' : ''}`} onClick={() => setFilter('')}>
          <span className="au-tile" style={{ '--tile': '#8e8e93' }}><IoPeopleOutline /></span>
          <div><b>{staff.length}</b><span>All staff</span></div>
        </button>
        {roles.map((r) => (
          <button type="button" key={r.key} className={`sf-chip ${filter === r.key ? 'is-on' : ''}`} onClick={() => setFilter(filter === r.key ? '' : r.key)}>
            <span className="au-tile" style={{ '--tile': r.color }}>{r.name.charAt(0)}</span>
            <div><b>{staff.filter((s) => s.staffRole === r.key).length}</b><span>{r.name}</span></div>
          </button>
        ))}
      </div>

      <div className="au-toolbar">
        <label className="au-search">
          <IoSearchOutline />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, email or title…" aria-label="Search staff" />
        </label>
        <button type="button" className="ord-btn ord-btn--primary" onClick={() => setEditing('new')} disabled={!roles.length}><IoPersonAddOutline /> Register staff</button>
      </div>

      {created && (
        <div className="sf-created">
          <span className="au-tile" style={{ '--tile': '#30d158' }}><IoCheckmark /></span>
          <div>
            <b>{created.reset ? `New password set for ${created.name}` : `${created.name} can now sign in`}</b>
            <span>Email <code>{created.email}</code> · password <code>{created.password}</code> · sign in at <code>/staff/login</code>. This password is shown only once.</span>
          </div>
          <button type="button" className="ord-btn" onClick={() => { navigator.clipboard?.writeText(`${created.email}\n${created.password}`); flash('Copied.'); }}>Copy</button>
          <button type="button" className="au-icon-btn" onClick={() => setCreated(null)} aria-label="Dismiss"><IoClose /></button>
        </div>
      )}

      <div className="au-table-wrap">
        <table className="au-table">
          <thead><tr><th>Staff member</th><th>Role</th><th>Job title</th><th>Phone</th><th>Can sign in</th><th>Last sign-in</th><th aria-label="Actions" /></tr></thead>
          <tbody>
            {rows.length === 0 && (
              <tr><td colSpan={7} className="au-empty"><IoPeopleOutline /><b>{staff.length ? 'No staff match' : 'No staff yet'}</b><span>{staff.length ? 'Try another filter.' : 'Register your first team member to give them access.'}</span></td></tr>
            )}
            {rows.map((s) => {
              const r = roleOf(s.staffRole);
              return (
                <tr key={s._id} onClick={() => setEditing(s)}>
                  <td>
                    <div className="au-user">
                      <span className="au-av" style={{ '--hue': r?.color || '#8e8e93', width: 38, height: 38, fontSize: 15 }}>{(s.staffDetails?.fullName || s.email).charAt(0).toUpperCase()}</span>
                      <div><b>{s.staffDetails?.fullName || '—'}</b><span>{s.email}</span></div>
                    </div>
                  </td>
                  <td><RoleBadge role={r} /></td>
                  <td className="au-muted">{s.staffDetails?.jobTitle || '—'}</td>
                  <td className="au-muted">{s.staffDetails?.phone || '—'}</td>
                  <td><Switch on={s.isActive !== false} busy={busy === s._id} onChange={() => toggle(s)} label={`Can sign in: ${s.email}`} /></td>
                  <td className="au-muted">{s.lastLogin ? fmtDate(s.lastLogin) : 'Never'}</td>
                  <td><button type="button" className="au-icon-btn" aria-label="Edit" onClick={(e) => { e.stopPropagation(); setEditing(s); }}><IoEllipsisHorizontal /></button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {editing && (
        <StaffForm roles={roles} catalog={catalog} staff={editing === 'new' ? null : editing} onClose={() => setEditing(null)} onSaved={onSaved} />
      )}
    </>
  );
}

/* ───────────── Roles & access matrix ───────────── */
function RolesTab({ roles, catalog, reload, flash }) {
  const [draft, setDraft] = useState({});
  const [saving, setSaving] = useState(false);
  const [newRole, setNewRole] = useState(null);
  const [confirmDel, setConfirmDel] = useState('');

  useEffect(() => { setDraft(Object.fromEntries(roles.map((r) => [r.key, [...r.permissions]]))); }, [roles]);
  const changed = roles.filter((r) => [...(draft[r.key] || [])].sort().join() !== [...r.permissions].sort().join());
  const groups = catalog.reduce((g, p) => { (g[p.group] = g[p.group] || []).push(p); return g; }, {});

  // Mirrors the backend rules: manage/reply needs view; invoices & agreements need package access
  const toggle = (role, perm) => setDraft((d) => {
    if (role !== 'project-manager' && catalog.find((p) => p.key === perm)?.fixed) return d;
    const cur = new Set(d[role] || []);
    const [area, action] = perm.split('.');
    if (cur.has(perm)) {
      cur.delete(perm);
      if (action === 'view') [...cur].filter((p) => p.startsWith(`${area}.`)).forEach((p) => cur.delete(p));
      if (perm === 'packages.view') [...cur].filter((p) => /^(invoices|agreements)\./.test(p)).forEach((p) => cur.delete(p));
    } else {
      cur.add(perm);
      if (action !== 'view' && catalog.some((p) => p.key === `${area}.view`)) cur.add(`${area}.view`);
      if (area === 'invoices' || area === 'agreements') cur.add('packages.view');
    }
    return { ...d, [role]: [...cur] };
  });

  const save = async () => {
    setSaving(true);
    try {
      await Promise.all(changed.map((r) => staffAPI.updateRole(r.key, { permissions: draft[r.key] })));
      flash(`Access updated for ${changed.map((r) => r.name).join(', ')}. Staff see the change within 30 seconds.`);
      await reload(true);
    } catch (e) { flash(e.response?.data?.message || 'Could not save.', false); }
    setSaving(false);
  };

  const createRole = async (e) => {
    e.preventDefault();
    try {
      const base = roles.find((r) => r.key === newRole.copy);
      await staffAPI.createRole({ name: newRole.name, description: newRole.description, color: newRole.color, permissions: base ? base.permissions.filter((k) => !catalog.find((p) => p.key === k)?.fixed) : [] });
      setNewRole(null);
      flash(`Role “${newRole.name}” created — set its access below.`);
      await reload(true);
    } catch (ex) { flash(ex.response?.data?.message || 'Could not create the role.', false); }
  };

  const delRole = async (r) => {
    try { await staffAPI.deleteRole(r.key); setConfirmDel(''); flash(`Role “${r.name}” deleted.`); await reload(true); } catch (ex) { flash(ex.response?.data?.message || 'Could not delete.', false); setConfirmDel(''); }
  };

  return (
    <>
      <div className="sf-role-cards">
        {roles.map((r) => (
          <article key={r.key} className="sf-role-card" style={{ '--rc': r.color }}>
            <header>
              <span className="au-tile" style={{ '--tile': r.color }}>{r.name.charAt(0)}</span>
              <div><h4>{r.name}</h4><span>{r.members} member{r.members === 1 ? '' : 's'} · {(draft[r.key] || r.permissions).length} of {catalog.length} permissions</span></div>
              {!r.builtIn && (confirmDel === r.key
                ? <span className="sf-mini-confirm"><button type="button" onClick={() => setConfirmDel('')}>Keep</button><button type="button" className="is-danger" onClick={() => delRole(r)}>Delete</button></span>
                : <button type="button" className="au-icon-btn" aria-label={`Delete ${r.name}`} onClick={() => setConfirmDel(r.key)}><IoTrashOutline /></button>)}
            </header>
            <p>{r.description || 'Custom role.'}</p>
            <div className="sf-meter"><i style={{ width: `${((draft[r.key] || r.permissions).length / catalog.length) * 100}%` }} /></div>
          </article>
        ))}
        <button type="button" className="sf-role-card sf-role-card--new" onClick={() => setNewRole({ name: '', description: '', color: COLORS[roles.length % COLORS.length], copy: '' })}>
          <span className="au-tile" style={{ '--tile': '#8e8e93' }}><IoAdd /></span>
          <b>New role</b>
          <span>e.g. QA Tester, Sales, Support</span>
        </button>
      </div>

      {newRole && (
        <form className="sf-new-role" onSubmit={createRole}>
          <Field label="Role name" icon={<IoShieldCheckmarkOutline />}><input value={newRole.name} onChange={(e) => setNewRole((x) => ({ ...x, name: e.target.value }))} required maxLength={40} placeholder="QA Tester" /></Field>
          <Field label="Description"><input value={newRole.description} onChange={(e) => setNewRole((x) => ({ ...x, description: e.target.value }))} maxLength={200} placeholder="What this role does" /></Field>
          <label className="sf-field"><span>Start from</span>
            <select className="au-select" value={newRole.copy} onChange={(e) => setNewRole((x) => ({ ...x, copy: e.target.value }))}>
              <option value="">No access</option>
              {roles.map((r) => <option key={r.key} value={r.key}>Same as {r.name}</option>)}
            </select>
          </label>
          <div className="sf-field"><span>Colour</span>
            <div className="sf-colors">{COLORS.map((c) => <button type="button" key={c} aria-label={c} className={newRole.color === c ? 'is-on' : ''} style={{ background: c }} onClick={() => setNewRole((x) => ({ ...x, color: c }))} />)}</div>
          </div>
          <div className="sf-new-actions">
            <button type="button" className="ord-btn" onClick={() => setNewRole(null)}>Cancel</button>
            <button type="submit" className="ord-btn ord-btn--primary"><IoAdd /> Create role</button>
          </div>
        </form>
      )}

      <div className="au-table-wrap">
        <table className="au-table sf-matrix">
          <thead>
            <tr>
              <th>Permission</th>
              <th className="sf-col"><span className="sf-col-head" style={{ '--rc': '#ff7a1a' }}><i />Admin</span></th>
              {roles.map((r) => <th key={r.key} className="sf-col"><span className="sf-col-head" style={{ '--rc': r.color }}><i />{r.name}</span></th>)}
            </tr>
          </thead>
          <tbody>
            {Object.entries(groups).map(([g, perms]) => (
              <React.Fragment key={g}>
                <tr className="sf-group"><td colSpan={roles.length + 2}>{g}</td></tr>
                {perms.map((p) => (
                  <tr key={p.key}>
                    <td><b className="sf-perm">{p.label}</b><code className="sf-key">{p.key}</code></td>
                    <td className="sf-col"><span className="sf-check is-on is-locked" title="Admins always have full access"><IoLockClosed /></span></td>
                    {roles.map((r) => {
                      const on = (draft[r.key] || []).includes(p.key);
                      if (p.fixed && r.key !== 'project-manager') {
                        return <td key={r.key} className="sf-col"><span className="sf-check is-locked is-off" title="Reserved for admins and Project Managers"><IoLockClosed /></span></td>;
                      }
                      return (
                        <td key={r.key} className="sf-col">
                          <button type="button" className={`sf-check ${on ? 'is-on' : ''}`} style={{ '--rc': r.color }} onClick={() => toggle(r.key, p.key)} aria-pressed={on} aria-label={`${r.name}: ${p.label}`}>
                            {on && <IoCheckmark />}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </React.Fragment>
            ))}
            <tr className="sf-group"><td colSpan={roles.length + 2}>Team</td></tr>
            <tr>
              <td><b className="sf-perm">Register staff and edit roles</b><code className="sf-key">staff.manage</code></td>
              <td className="sf-col"><span className="sf-check is-on is-locked"><IoLockClosed /></span></td>
              {roles.map((r) => <td key={r.key} className="sf-col"><span className="sf-check is-locked is-off" title="Only admins can manage staff">—</span></td>)}
            </tr>
          </tbody>
        </table>
      </div>
      <p className="au-muted sf-note">Turning on a “manage” or “reply” permission also turns on its “view” permission, and invoice or agreement access also turns on “View projects”. Locked rows are reserved for admins and Project Managers and can’t be given to other roles: the overview, orders, customers and customer messages, project price and client details, team management, final progress approval, invoices and agreements. Supervisors verify progress, developers and designers submit it, and everyone on the team can use Team Chat. Admins always keep full access and are the only ones who can register staff or change roles.</p>

      <div className={`sf-savebar ${changed.length ? 'is-shown' : ''}`}>
        <span>{changed.length ? `Unsaved access changes for ${changed.map((r) => r.name).join(', ')}` : ''}</span>
        <div>
          <button type="button" className="ord-btn" onClick={() => setDraft(Object.fromEntries(roles.map((r) => [r.key, [...r.permissions]])))} disabled={saving}><IoArrowUndoOutline /> Discard</button>
          <button type="button" className="ord-btn ord-btn--primary" onClick={save} disabled={saving}><IoSaveOutline /> {saving ? 'Saving…' : 'Save access'}</button>
        </div>
      </div>
    </>
  );
}

export default function StaffPanel() {
  const [view, setView] = useState('team');
  const [roles, setRoles] = useState(null);
  const [catalog, setCatalog] = useState([]);
  const [staff, setStaff] = useState([]);
  const [toast, setToast] = useState(null);
  const flash = (text, ok = true) => { setToast({ text, ok }); setTimeout(() => setToast(null), 3500); };

  const load = async (quiet) => {
    if (!quiet) setRoles(null);
    try {
      const [r, p, s] = await Promise.all([staffAPI.roles(), staffAPI.permissions(), staffAPI.list()]);
      setRoles(r.data.roles); setCatalog(p.data.permissions); setStaff(s.data.staff);
    } catch { setRoles([]); flash('Could not load staff and roles.', false); }
  };
  useEffect(() => { load(); }, []);

  return (
    <section className="ord au sf">
      <div className="au-head">
        <div>
          <h2>Staff & roles</h2>
          <p>Register your team and decide exactly what each role can see and do.</p>
        </div>
        <div className="sf-head-actions">
          <div className="au-seg" role="tablist">
            <button type="button" role="tab" aria-selected={view === 'team'} className={view === 'team' ? 'is-on' : ''} onClick={() => setView('team')}><IoPeopleOutline /><span>Team members</span><em>{staff.length}</em></button>
            <button type="button" role="tab" aria-selected={view === 'roles'} className={view === 'roles' ? 'is-on' : ''} onClick={() => setView('roles')}><IoShieldCheckmarkOutline /><span>Roles & access</span><em>{roles?.length ?? 0}</em></button>
          </div>
          <button type="button" className="au-icon-btn" onClick={() => load()} aria-label="Refresh"><IoRefresh /></button>
        </div>
      </div>

      {!roles ? <div className="ord-empty">Loading…</div>
        : view === 'team'
          ? <TeamTab roles={roles} catalog={catalog} staff={staff} setStaff={setStaff} reload={load} flash={flash} />
          : <RolesTab roles={roles} catalog={catalog} reload={load} flash={flash} />}

      {toast && <div className={`au-toast ${toast.ok ? '' : 'is-err'}`}>{toast.text}</div>}
    </section>
  );
}
