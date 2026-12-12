import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import {
  IoPeopleOutline, IoPersonOutline, IoBusinessOutline, IoCheckmarkCircleOutline, IoSparklesOutline, IoSearchOutline,
  IoRefresh, IoClose, IoMailOutline, IoCallOutline, IoLocationOutline, IoCalendarOutline, IoStorefrontOutline,
  IoGlobeOutline, IoTrashOutline, IoOpenOutline, IoCartOutline, IoChevronBack, IoChevronForward, IoShieldCheckmarkOutline,
  IoEllipsisHorizontal, IoPersonAddOutline, IoCheckmark,
} from 'react-icons/io5';
import { userAPI, ordersAPI } from '../../services/api';
import { orderStatus, fmtDate } from '../orders/orderStatus';
import NewUserDrawer from './NewUserDrawer';
import '../orders/Orders.css';
import './AdminUsersPanel.css';

const PAGE = 10;
const ALL_TYPES = [
  { key: '', label: 'All', icon: <IoPeopleOutline /> },
  { key: 'personal', label: 'Personal', icon: <IoPersonOutline /> },
  { key: 'business', label: 'Business', icon: <IoBusinessOutline /> },
  { key: 'admin', label: 'Admins', icon: <IoShieldCheckmarkOutline /> },
];

export const displayName = (u) => (u.userType === 'business'
  ? u.businessDetails?.companyName || u.businessDetails?.contactPerson
  : `${u.personalDetails?.firstName || ''} ${u.personalDetails?.lastName || ''}`.trim()) || u.email?.split('@')[0] || 'User';
const phoneOf = (u) => u.businessDetails?.businessPhone || u.personalDetails?.phoneNumber || '';
const addressOf = (u) => {
  const a = u.businessDetails?.businessAddress || u.personalDetails?.address || {};
  return [a.street, a.city, a.country].filter(Boolean).join(', ');
};
const HUES = ['#5b4bff', '#0a84ff', '#30d158', '#ff9f0a', '#ff375f', '#bf5af2', '#32ade6'];
const hueOf = (s = '') => HUES[[...s].reduce((n, c) => n + c.charCodeAt(0), 0) % HUES.length];

function Avatar({ user, size = 38 }) {
  return (
    <span className="au-av" style={{ '--hue': hueOf(user.email), width: size, height: size, fontSize: size * 0.4 }}>
      {displayName(user).charAt(0).toUpperCase()}
    </span>
  );
}

function Switch({ on, busy, onChange, label }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={busy}
      className={`au-switch ${on ? 'is-on' : ''}`} onClick={(e) => { e.stopPropagation(); onChange(); }}>
      <i />
    </button>
  );
}

export default function AdminUsersPanel({ initialType = '', initialUserId = '', onOpenOrders, canManage = true, isAdmin = true }) {
  const navigate = useNavigate();
  const [users, setUsers] = useState(null);
  const [orders, setOrders] = useState([]);
  const [type, setType] = useState(initialType);
  const [status, setStatus] = useState('');
  const [sort, setSort] = useState('new');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [selId, setSelId] = useState(initialUserId);
  const [busy, setBusy] = useState('');
  const [confirmDel, setConfirmDel] = useState(false);
  const [toast, setToast] = useState(null);
  const [creating, setCreating] = useState(false);
  const [created, setCreated] = useState(null); // { name, email, password } shown once

  const load = async () => {
    try {
      const [u, o] = await Promise.all([userAPI.getAllUsers(), ordersAPI.adminList({}).catch(() => ({ data: { orders: [] } }))]);
      setUsers(u.data.users || []);
      setOrders(o.data.orders || []);
    } catch {
      setUsers([]);
      flash('Could not load users.', false);
    }
  };
  useEffect(() => { load(); }, []);
  useEffect(() => { setPage(1); }, [type, status, search, sort]);

  const flash = (text, ok = true) => { setToast({ text, ok }); setTimeout(() => setToast(null), 3000); };

  const ordersByUser = useMemo(() => {
    const m = {};
    orders.forEach((o) => { const id = o.user?._id || o.user; if (id) (m[id] = m[id] || []).push(o); });
    return m;
  }, [orders]);

  const all = users || [];
  const monthAgo = Date.now() - 30 * 864e5;
  const counts = {
    '': all.length,
    personal: all.filter((u) => u.userType === 'personal').length,
    business: all.filter((u) => u.userType === 'business').length,
    admin: all.filter((u) => u.userType === 'admin').length,
  };
  const kpis = [
    { label: 'Total users', value: all.length, icon: <IoPeopleOutline />, tile: '#0a84ff' },
    { label: 'Business', value: counts.business, icon: <IoBusinessOutline />, tile: '#ff9f0a' },
    { label: 'Personal', value: counts.personal, icon: <IoPersonOutline />, tile: '#bf5af2' },
    { label: 'Active', value: all.filter((u) => u.isActive !== false).length, icon: <IoCheckmarkCircleOutline />, tile: '#30d158' },
    { label: 'New (30 days)', value: all.filter((u) => new Date(u.createdAt) > monthAgo).length, icon: <IoSparklesOutline />, tile: '#ff375f' },
  ];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = all.filter((u) => (!type || u.userType === type)
      && (!status || String(u.isActive !== false) === status)
      && (!q || [u.email, displayName(u), phoneOf(u), u.businessDetails?.contactPerson].some((v) => String(v || '').toLowerCase().includes(q))));
    const by = {
      new: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
      old: (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
      name: (a, b) => displayName(a).localeCompare(displayName(b)),
      systems: (a, b) => (ordersByUser[b._id]?.length || 0) - (ordersByUser[a._id]?.length || 0),
    }[sort];
    return [...list].sort(by);
  }, [all, type, status, search, sort, ordersByUser]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const rows = filtered.slice((page - 1) * PAGE, page * PAGE);
  const sel = all.find((u) => u._id === selId) || null;
  const selOrders = sel ? ordersByUser[sel._id] || [] : [];

  const toggleActive = async (u) => {
    setBusy(u._id);
    try {
      await userAPI.updateUser(u._id, { isActive: u.isActive === false });
      setUsers((list) => list.map((x) => (x._id === u._id ? { ...x, isActive: u.isActive === false } : x)));
      flash(`${displayName(u)} is now ${u.isActive === false ? 'active' : 'inactive'}.`);
    } catch { flash('Could not update the account status.', false); }
    setBusy('');
  };

  const remove = async (u) => {
    setBusy(u._id);
    try {
      await userAPI.deleteUser(u._id);
      setUsers((list) => list.filter((x) => x._id !== u._id));
      setSelId(''); setConfirmDel(false);
      flash(`${displayName(u)} was deleted.`);
    } catch { flash('Could not delete this user.', false); }
    setBusy('');
  };

  const latestOrder = (u) => (ordersByUser[u._id] || [])[0];

  return (
    <section className="ord au">
      <div className="au-head">
        <div>
          <h2>Users</h2>
          <p>Every personal, business and admin account — with their WebPoint systems.</p>
        </div>
        <div className="nu-head-actions">
          <button type="button" className="ord-btn" onClick={() => { setUsers(null); load(); }}><IoRefresh /> Refresh</button>
          {isAdmin && <button type="button" className="ord-btn ord-btn--primary" onClick={() => setCreating(true)}><IoPersonAddOutline /> New user</button>}
        </div>
      </div>

      {created && (
        <div className="sf-created">
          <span className="au-tile" style={{ '--tile': '#30d158' }}><IoCheckmark /></span>
          <div>
            <b>{created.name} can now sign in</b>
            <span>Email <code>{created.email}</code> · password <code>{created.password}</code> · sign in at <code>/login</code>. This password is shown only once.</span>
          </div>
          <button type="button" className="ord-btn" onClick={() => { navigator.clipboard?.writeText(`${created.email}\n${created.password}`); flash('Copied.'); }}>Copy</button>
          <button type="button" className="au-icon-btn" onClick={() => setCreated(null)} aria-label="Dismiss"><IoClose /></button>
        </div>
      )}

      {creating && (
        <NewUserDrawer
          onClose={() => setCreating(false)}
          onCreated={(u, password) => {
            setCreating(false);
            setUsers((list) => [u, ...(list || [])]);
            setCreated({ name: displayName(u), email: u.email, password });
          }}
        />
      )}

      <div className="au-kpis">
        {kpis.map((k, i) => (
          <div key={k.label} className="au-kpi" style={{ animationDelay: `${i * 0.05}s` }}>
            <span className="au-tile" style={{ '--tile': k.tile }}>{k.icon}</span>
            <div><span>{k.label}</span><b>{users ? k.value : '—'}</b></div>
          </div>
        ))}
      </div>

      <div className="au-toolbar">
        <div className="au-seg" role="tablist">
          {ALL_TYPES.filter((t) => isAdmin || t.key !== 'admin').map((t) => (
            <button key={t.key || 'all'} type="button" role="tab" aria-selected={type === t.key} className={type === t.key ? 'is-on' : ''} onClick={() => setType(t.key)}>
              {t.icon}<span>{t.label}</span><em>{counts[t.key]}</em>
            </button>
          ))}
        </div>
        <div className="au-filters">
          <label className="au-search">
            <IoSearchOutline />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, email or phone…" aria-label="Search users" />
          </label>
          <select className="au-select" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status">
            <option value="">Any status</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
          <select className="au-select" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
            <option value="new">Newest first</option>
            <option value="old">Oldest first</option>
            <option value="name">Name A–Z</option>
            <option value="systems">Most systems</option>
          </select>
        </div>
      </div>

      <div className="au-table-wrap">
        <table className="au-table">
          <thead>
            <tr><th>User</th><th>Type</th><th>Phone</th><th>Systems</th><th>Active</th><th>Joined</th><th aria-label="Actions" /></tr>
          </thead>
          <tbody>
            {!users && Array.from({ length: 5 }).map((_, i) => (
              <tr key={i} className="au-skel"><td colSpan={7}><i /></td></tr>
            ))}
            {users && rows.length === 0 && (
              <tr><td colSpan={7} className="au-empty"><IoPeopleOutline /><b>No users found</b><span>Try another filter or search.</span></td></tr>
            )}
            {rows.map((u) => {
              const lo = latestOrder(u);
              const n = ordersByUser[u._id]?.length || 0;
              return (
                <tr key={u._id} onClick={() => { setSelId(u._id); setConfirmDel(false); }} className={selId === u._id ? 'is-sel' : ''}>
                  <td>
                    <div className="au-user">
                      <Avatar user={u} />
                      <div><b>{displayName(u)}</b><span>{u.email}</span></div>
                    </div>
                  </td>
                  <td><span className={`au-type au-type--${u.userType}`}>{u.userType}</span></td>
                  <td className="au-muted">{phoneOf(u) || '—'}</td>
                  <td>
                    {n ? (
                      <span className="au-sys">
                        <b>{n}</b>
                        <span className={`ord-badge ord-badge--${orderStatus(lo.displayStatus || lo.status).tone}`}>{lo.product?.name} · {orderStatus(lo.displayStatus || lo.status).label}</span>
                      </span>
                    ) : <span className="au-muted">—</span>}
                  </td>
                  <td>{u.userType === 'admin' || !canManage ? <span className="au-muted">{u.isActive === false ? 'Inactive' : canManage ? '—' : 'Active'}</span> : <Switch on={u.isActive !== false} busy={busy === u._id} onChange={() => toggleActive(u)} label={`Active: ${u.email}`} />}</td>
                  <td className="au-muted">{fmtDate(u.createdAt)}</td>
                  <td><button type="button" className="au-icon-btn" aria-label="Open details" onClick={(e) => { e.stopPropagation(); setSelId(u._id); }}><IoEllipsisHorizontal /></button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {users && filtered.length > 0 && (
        <div className="au-pager">
          <span>Showing {(page - 1) * PAGE + 1}–{Math.min(page * PAGE, filtered.length)} of {filtered.length}</span>
          <div>
            <button type="button" className="au-icon-btn" disabled={page === 1} onClick={() => setPage((p) => p - 1)} aria-label="Previous page"><IoChevronBack /></button>
            <b>{page} / {pages}</b>
            <button type="button" className="au-icon-btn" disabled={page === pages} onClick={() => setPage((p) => p + 1)} aria-label="Next page"><IoChevronForward /></button>
          </div>
        </div>
      )}

      {toast && <div className={`au-toast ${toast.ok ? '' : 'is-err'}`}>{toast.text}</div>}

      {sel && createPortal(
        <div className="au-portal" onClick={() => setSelId('')}>
          <aside className="au-drawer" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={`User ${displayName(sel)}`}>
            <header className="au-drawer-head">
              <Avatar user={sel} size={56} />
              <div>
                <span className={`au-type au-type--${sel.userType}`}>{sel.userType}</span>
                <h3>{displayName(sel)}</h3>
                <p>{sel.email}</p>
              </div>
              <button type="button" className="au-icon-btn" onClick={() => setSelId('')} aria-label="Close"><IoClose /></button>
            </header>

            {sel.userType !== 'admin' && canManage && (
              <div className="au-status-row">
                <div><b>{sel.isActive === false ? 'Account inactive' : 'Account active'}</b><span>{sel.isActive === false ? 'This user cannot sign in.' : 'This user can sign in normally.'}</span></div>
                <Switch on={sel.isActive !== false} busy={busy === sel._id} onChange={() => toggleActive(sel)} label="Account active" />
              </div>
            )}

            <section className="au-block">
              <h4>Contact & details</h4>
              <dl className="au-dl">
                <dt><IoMailOutline /> Email</dt><dd>{sel.email}</dd>
                <dt><IoCallOutline /> Phone</dt><dd>{phoneOf(sel) || '—'}</dd>
                {sel.userType === 'business' && <>
                  <dt><IoPersonOutline /> Contact</dt><dd>{sel.businessDetails?.contactPerson || '—'}</dd>
                  <dt><IoStorefrontOutline /> Industry</dt><dd>{sel.businessDetails?.industry || '—'}</dd>
                  <dt><IoGlobeOutline /> Website</dt><dd>{sel.businessDetails?.website || '—'}</dd>
                </>}
                <dt><IoLocationOutline /> Address</dt><dd>{addressOf(sel) || '—'}</dd>
                <dt><IoCalendarOutline /> Joined</dt><dd>{fmtDate(sel.createdAt)}</dd>
              </dl>
            </section>

            <section className="au-block">
              <h4>Systems & trials <em>{selOrders.length}</em></h4>
              {selOrders.length === 0 ? <p className="au-muted">No orders yet.</p> : (
                <ul className="au-orders">
                  {selOrders.map((o) => {
                    const s = orderStatus(o.displayStatus || o.status);
                    return (
                      <li key={o._id}>
                        <span className="au-tile" style={{ '--tile': '#5e5ce6' }}><IoCartOutline /></span>
                        <div><b>{o.product?.name} · {o.plan?.name}</b><span>{o.orderNo} · {fmtDate(o.createdAt)}</span></div>
                        <span className={`ord-badge ord-badge--${s.tone}`}>{s.label}</span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <footer className="au-drawer-foot">
              {selOrders.length > 0 && onOpenOrders && (
                <button type="button" className="ord-btn ord-btn--primary" onClick={() => { const e = sel.email; setSelId(''); onOpenOrders(e); }}><IoCartOutline /> View orders</button>
              )}
              {isAdmin && <button type="button" className="ord-btn" onClick={() => navigate(`/admin/users/${sel._id}`)}><IoOpenOutline /> Full profile & edit</button>}
              {sel.userType !== 'admin' && canManage && (confirmDel ? (
                <div className="au-confirm">
                  <span>Delete {displayName(sel)} permanently? This cannot be undone.</span>
                  <div>
                    <button type="button" className="ord-btn" onClick={() => setConfirmDel(false)}>Keep</button>
                    <button type="button" className="ord-btn ord-btn--danger" disabled={busy === sel._id} onClick={() => remove(sel)}>{busy === sel._id ? 'Deleting…' : 'Delete user'}</button>
                  </div>
                </div>
              ) : (
                <button type="button" className="ord-btn au-del" onClick={() => setConfirmDel(true)}><IoTrashOutline /> Delete user</button>
              ))}
            </footer>
          </aside>
        </div>,
        document.body,
      )}
    </section>
  );
}
