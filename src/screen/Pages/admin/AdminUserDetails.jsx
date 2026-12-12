import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate, useParams } from 'react-router-dom';
import {
  IoArrowBack, IoCreateOutline, IoKeyOutline, IoTrashOutline, IoMailOutline, IoCallOutline, IoPersonOutline,
  IoStorefrontOutline, IoGlobeOutline, IoLocationOutline, IoCalendarOutline, IoTimeOutline, IoCopyOutline,
  IoCheckmarkCircle, IoAlertCircleOutline, IoCartOutline, IoBusinessOutline, IoLanguageOutline, IoNotificationsOutline,
  IoSparklesOutline, IoEyeOutline, IoEyeOffOutline, IoClose, IoCheckmark, IoShieldCheckmarkOutline, IoFingerPrintOutline,
} from 'react-icons/io5';
import { userAPI, ordersAPI } from '../../services/api';
import { orderStatus, fmtDate } from '../orders/orderStatus';
import { displayName } from './AdminUsersPanel';
import '../orders/Orders.css';
import './AdminUsersPanel.css';
import './StaffPanel.css';
import './AdminUserDetails.css';

const HUES = ['#5b4bff', '#0a84ff', '#30d158', '#ff9f0a', '#ff375f', '#bf5af2', '#32ade6'];
const hueOf = (s = '') => HUES[[...s].reduce((n, c) => n + c.charCodeAt(0), 0) % HUES.length];
const TYPE = {
  business: { label: 'Business', color: '#ff9f0a', icon: <IoBusinessOutline /> },
  personal: { label: 'Personal', color: '#0a84ff', icon: <IoPersonOutline /> },
  admin:    { label: 'Admin', color: '#ff375f', icon: <IoShieldCheckmarkOutline /> },
  staff:    { label: 'Staff', color: '#5e5ce6', icon: <IoShieldCheckmarkOutline /> },
};
const LANG = { en: 'English', si: 'Sinhala', ta: 'Tamil' };
const dateTime = (d) => (d ? new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Never');
const genPassword = () => {
  const c = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  const arr = crypto.getRandomValues(new Uint32Array(11));
  const b = [...arr].map((n) => c[n % c.length]).join('');
  return `${b.slice(0, 6)}#${b.slice(6)}`;
};

// Editable copy of the user's details
const toForm = (u) => ({
  userType: u.userType,
  personalDetails: {
    firstName: u.personalDetails?.firstName || '', lastName: u.personalDetails?.lastName || '', phoneNumber: u.personalDetails?.phoneNumber || '',
    address: { street: '', city: '', country: '', zipCode: '', ...(u.personalDetails?.address || {}) },
  },
  businessDetails: {
    companyName: u.businessDetails?.companyName || '', contactPerson: u.businessDetails?.contactPerson || '', businessPhone: u.businessDetails?.businessPhone || '',
    industry: u.businessDetails?.industry || '', website: u.businessDetails?.website || '',
    businessAddress: { street: '', city: '', country: '', zipCode: '', ...(u.businessDetails?.businessAddress || {}) },
  },
  profile: { preferences: {
    language: u.profile?.preferences?.language || 'en', timezone: u.profile?.preferences?.timezone || 'Asia/Colombo',
    notifications: { email: u.profile?.preferences?.notifications?.email ?? true, sms: u.profile?.preferences?.notifications?.sms ?? false },
  } },
});

function Row({ icon, label, children }) {
  return <div className="ud-row"><dt>{icon}{label}</dt><dd>{children || <span className="ud-none">—</span>}</dd></div>;
}
function Field({ label, icon, value, onChange, type = 'text', placeholder, required, wide }) {
  return (
    <label className={`sf-field ${wide ? 'ud-wide' : ''}`}>
      <span>{label}{required && <em className="ud-req"> *</em>}</span>
      <div className="sf-input">{icon && <i>{icon}</i>}<input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} required={required} /></div>
    </label>
  );
}
function Switch({ on, onChange, busy, label }) {
  return <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={busy} className={`au-switch ${on ? 'is-on' : ''}`} onClick={onChange}><i /></button>;
}

export default function AdminUserDetails() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState(false);
  const [pwOpen, setPwOpen] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);

  const backToUsers = () => navigate('/admin/dashboard?tab=users');
  const flash = (msg, tone = 'ok') => { setToast({ msg, tone }); setTimeout(() => setToast(null), 3500); };

  const load = async () => {
    try {
      const r = await userAPI.getUserById(id);
      setUser(r.data.user); setForm(toForm(r.data.user)); setError('');
    } catch (e) { setError(e.response?.status === 404 ? 'This user no longer exists.' : 'Could not load this user.'); }
  };
  useEffect(() => {
    load();
    ordersAPI.adminList({}).then((r) => setOrders((r.data.orders || []).filter((o) => String(o.user?._id || o.user) === String(id)))).catch(() => {});
  }, [id]); // eslint-disable-line

  const dirty = useMemo(() => user && form && JSON.stringify(form) !== JSON.stringify(toForm(user)), [form, user]);
  const isCustomer = ['personal', 'business'].includes(user?.userType);

  // form setters
  const setPD = (k) => (v) => setForm((f) => ({ ...f, personalDetails: { ...f.personalDetails, [k]: v } }));
  const setPA = (k) => (v) => setForm((f) => ({ ...f, personalDetails: { ...f.personalDetails, address: { ...f.personalDetails.address, [k]: v } } }));
  const setBD = (k) => (v) => setForm((f) => ({ ...f, businessDetails: { ...f.businessDetails, [k]: v } }));
  const setBA = (k) => (v) => setForm((f) => ({ ...f, businessDetails: { ...f.businessDetails, businessAddress: { ...f.businessDetails.businessAddress, [k]: v } } }));
  const setPref = (k, v) => setForm((f) => ({ ...f, profile: { preferences: { ...f.profile.preferences, [k]: v } } }));
  const setNote = (k, v) => setForm((f) => ({ ...f, profile: { preferences: { ...f.profile.preferences, notifications: { ...f.profile.preferences.notifications, [k]: v } } } }));

  const save = async (e) => {
    e?.preventDefault();
    setSaving(true);
    try {
      const r = await userAPI.updateUser(id, form);
      setUser(r.data.user); setForm(toForm(r.data.user)); setEditing(false);
      flash('Profile saved.');
    } catch (ex) { flash(ex.response?.data?.message || 'Could not save the profile.', 'err'); }
    setSaving(false);
  };
  const cancelEdit = () => { setForm(toForm(user)); setEditing(false); };

  const toggleActive = async () => {
    setBusy(true);
    try {
      const r = await userAPI.updateUser(id, { isActive: !user.isActive });
      setUser(r.data.user);
      flash(r.data.user.isActive ? 'Account activated — they can sign in.' : 'Account deactivated — they can no longer sign in.');
    } catch (ex) { flash(ex.response?.data?.message || 'Could not change the status.', 'err'); }
    setBusy(false);
  };

  const remove = async () => {
    setBusy(true);
    try { await userAPI.deleteUser(id); backToUsers(); } catch (ex) { flash(ex.response?.data?.message || 'Could not delete this user.', 'err'); setBusy(false); }
  };

  if (error && !user) {
    return (
      <div className="ud"><div className="ud-state">
        <IoAlertCircleOutline /><h2>{error}</h2>
        <button type="button" className="ord-btn" onClick={backToUsers}><IoArrowBack /> Back to users</button>
      </div></div>
    );
  }
  if (!user || !form) return <div className="ud"><div className="ud-state"><span className="ud-spin" /><p>Loading profile…</p></div></div>;

  const t = TYPE[user.userType] || TYPE.personal;
  const name = displayName(user);
  const pd = user.personalDetails || {};
  const bd = user.businessDetails || {};
  const addr = (user.userType === 'business' ? bd.businessAddress : pd.address) || {};
  const prefs = user.profile?.preferences || {};
  const editType = form.userType;

  return (
    <div className="ud">
      {/* Breadcrumb */}
      <nav className="ud-crumbs">
        <button type="button" className="ud-back" onClick={backToUsers}><IoArrowBack /> Users</button>
        <span>/</span><b>{name}</b>
      </nav>

      {/* Hero */}
      <header className="ud-hero" style={{ '--hue': hueOf(user.email), '--tc': t.color }}>
        <span className="ud-avatar">{name.charAt(0).toUpperCase()}</span>
        <div className="ud-hero-main">
          <div className="ud-chips">
            <span className="ud-chip ud-chip--type">{t.icon}{t.label}</span>
            <span className={`ud-chip ${user.isActive ? 'ud-chip--ok' : 'ud-chip--off'}`}><i />{user.isActive ? 'Active' : 'Inactive'}</span>
            {user.isEmailVerified && <span className="ud-chip ud-chip--muted"><IoCheckmarkCircle />Email verified</span>}
          </div>
          <h1>{name}</h1>
          <p>{user.email} · Joined {fmtDate(user.createdAt)}</p>
        </div>
        {!editing && (
          <div className="ud-hero-actions">
            {isCustomer && <button type="button" className="ord-btn ord-btn--primary" onClick={() => setEditing(true)}><IoCreateOutline /> Edit profile</button>}
            {user.userType !== 'admin' && <button type="button" className="ord-btn" onClick={() => setPwOpen(true)}><IoKeyOutline /> Change password</button>}
          </div>
        )}
      </header>

      {toast && <div className={`ud-toast ud-toast--${toast.tone}`}>{toast.tone === 'ok' ? <IoCheckmarkCircle /> : <IoAlertCircleOutline />}{toast.msg}</div>}

      <form className="ud-grid" onSubmit={save}>
        <div className="ud-col">
          {/* Details */}
          <section className="ud-card">
            <div className="ud-card-head">
              <span className="au-tile" style={{ '--tile': t.color }}>{t.icon}</span>
              <div><h2>{user.userType === 'business' ? 'Business details' : 'Personal details'}</h2><p>Who this account belongs to and how to reach them.</p></div>
            </div>

            {!editing ? (
              <dl className="ud-rows">
                {user.userType === 'business' ? (
                  <>
                    <Row icon={<IoStorefrontOutline />} label="Company">{bd.companyName}</Row>
                    <Row icon={<IoPersonOutline />} label="Contact person">{bd.contactPerson}</Row>
                    <Row icon={<IoCallOutline />} label="Phone">{bd.businessPhone && <a href={`tel:${bd.businessPhone}`}>{bd.businessPhone}</a>}</Row>
                    <Row icon={<IoBusinessOutline />} label="Industry">{bd.industry}</Row>
                    <Row icon={<IoGlobeOutline />} label="Website">{bd.website && <a href={/^https?:/.test(bd.website) ? bd.website : `https://${bd.website}`} target="_blank" rel="noreferrer">{bd.website}</a>}</Row>
                  </>
                ) : (
                  <>
                    <Row icon={<IoPersonOutline />} label="Name">{`${pd.firstName || ''} ${pd.lastName || ''}`.trim()}</Row>
                    <Row icon={<IoCallOutline />} label="Phone">{pd.phoneNumber && <a href={`tel:${pd.phoneNumber}`}>{pd.phoneNumber}</a>}</Row>
                  </>
                )}
                <Row icon={<IoMailOutline />} label="Email"><a href={`mailto:${user.email}`}>{user.email}</a></Row>
              </dl>
            ) : (
              <div className="ud-form">
                <div className="ud-type-pick ud-wide">
                  {['business', 'personal'].map((k) => (
                    <button key={k} type="button" className={editType === k ? 'is-on' : ''} style={{ '--rc': TYPE[k].color }} onClick={() => setForm((f) => ({ ...f, userType: k }))}>
                      {TYPE[k].icon}{TYPE[k].label}
                    </button>
                  ))}
                </div>
                {editType === 'business' ? (
                  <>
                    <Field label="Company name" icon={<IoStorefrontOutline />} value={form.businessDetails.companyName} onChange={setBD('companyName')} required />
                    <Field label="Contact person" icon={<IoPersonOutline />} value={form.businessDetails.contactPerson} onChange={setBD('contactPerson')} required />
                    <Field label="Business phone" icon={<IoCallOutline />} value={form.businessDetails.businessPhone} onChange={setBD('businessPhone')} type="tel" />
                    <Field label="Industry" icon={<IoBusinessOutline />} value={form.businessDetails.industry} onChange={setBD('industry')} />
                    <Field label="Website" icon={<IoGlobeOutline />} value={form.businessDetails.website} onChange={setBD('website')} placeholder="www.example.lk" wide />
                  </>
                ) : (
                  <>
                    <Field label="First name" icon={<IoPersonOutline />} value={form.personalDetails.firstName} onChange={setPD('firstName')} required />
                    <Field label="Last name" value={form.personalDetails.lastName} onChange={setPD('lastName')} required />
                    <Field label="Phone" icon={<IoCallOutline />} value={form.personalDetails.phoneNumber} onChange={setPD('phoneNumber')} type="tel" wide />
                  </>
                )}
                <p className="sf-hint ud-wide">The email address is the sign-in name and can’t be changed here.</p>
              </div>
            )}
          </section>

          {/* Address */}
          <section className="ud-card">
            <div className="ud-card-head">
              <span className="au-tile" style={{ '--tile': '#32ade6' }}><IoLocationOutline /></span>
              <div><h2>{user.userType === 'business' ? 'Business address' : 'Address'}</h2></div>
            </div>
            {!editing ? (
              <dl className="ud-rows">
                <Row icon={<IoLocationOutline />} label="Street">{addr.street}</Row>
                <Row icon={<IoLocationOutline />} label="City">{addr.city}</Row>
                <Row icon={<IoGlobeOutline />} label="Country">{addr.country}</Row>
                <Row icon={<IoMailOutline />} label="Postal code">{addr.zipCode}</Row>
              </dl>
            ) : (() => {
              const a = editType === 'business' ? form.businessDetails.businessAddress : form.personalDetails.address;
              const set = editType === 'business' ? setBA : setPA;
              return (
                <div className="ud-form">
                  <Field label="Street" icon={<IoLocationOutline />} value={a.street} onChange={set('street')} wide />
                  <Field label="City" value={a.city} onChange={set('city')} />
                  <Field label="Country" value={a.country} onChange={set('country')} />
                  <Field label="Postal code" value={a.zipCode} onChange={set('zipCode')} />
                </div>
              );
            })()}
          </section>

          {/* Orders */}
          {isCustomer && (
            <section className="ud-card">
              <div className="ud-card-head">
                <span className="au-tile" style={{ '--tile': '#5e5ce6' }}><IoCartOutline /></span>
                <div><h2>Systems & trials <em className="ud-count">{orders.length}</em></h2><p>Everything this customer has ordered.</p></div>
                {orders.length > 0 && <button type="button" className="ord-btn ud-head-btn" onClick={() => navigate('/admin/dashboard?tab=orders')}>Open orders</button>}
              </div>
              {orders.length === 0 ? <p className="au-muted">No orders yet.</p> : (
                <ul className="au-orders">
                  {orders.map((o) => {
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
          )}
        </div>

        <div className="ud-col">
          {/* Account */}
          <section className="ud-card">
            <div className="ud-card-head">
              <span className="au-tile" style={{ '--tile': '#30d158' }}><IoFingerPrintOutline /></span>
              <div><h2>Account</h2></div>
            </div>
            <div className="au-status-row">
              <div><b>{user.isActive ? 'Can sign in' : 'Sign-in blocked'}</b><span>{user.isActive ? 'Turn off to block this account.' : 'Turn on to let them sign in again.'}</span></div>
              <Switch on={user.isActive} busy={busy} onChange={toggleActive} label="Account active" />
            </div>
            <dl className="ud-rows">
              <Row icon={<IoFingerPrintOutline />} label="User ID">
                <button type="button" className="ud-copy" onClick={() => { navigator.clipboard?.writeText(user._id); flash('User ID copied.'); }} title="Copy">
                  <code>{user._id.slice(-8)}</code><IoCopyOutline />
                </button>
              </Row>
              <Row icon={<IoCheckmarkCircle />} label="Email verified">{user.isEmailVerified ? 'Yes' : 'Not yet'}</Row>
              <Row icon={<IoCalendarOutline />} label="Member since">{dateTime(user.createdAt)}</Row>
              <Row icon={<IoTimeOutline />} label="Last sign-in">{dateTime(user.lastLogin)}</Row>
            </dl>
          </section>

          {/* Preferences */}
          <section className="ud-card">
            <div className="ud-card-head">
              <span className="au-tile" style={{ '--tile': '#bf5af2' }}><IoNotificationsOutline /></span>
              <div><h2>Preferences</h2></div>
            </div>
            {!editing ? (
              <dl className="ud-rows">
                <Row icon={<IoLanguageOutline />} label="Language">{LANG[prefs.language || 'en']}</Row>
                <Row icon={<IoTimeOutline />} label="Time zone">{prefs.timezone || 'Asia/Colombo'}</Row>
                <Row icon={<IoMailOutline />} label="Email updates">{prefs.notifications?.email === false ? 'Off' : 'On'}</Row>
                <Row icon={<IoCallOutline />} label="SMS updates">{prefs.notifications?.sms ? 'On' : 'Off'}</Row>
              </dl>
            ) : (
              <div className="ud-form ud-form--one">
                <label className="sf-field"><span>Language</span>
                  <select className="ud-select" value={form.profile.preferences.language} onChange={(e) => setPref('language', e.target.value)}>
                    {Object.entries(LANG).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </label>
                <label className="sf-field"><span>Time zone</span>
                  <select className="ud-select" value={form.profile.preferences.timezone} onChange={(e) => setPref('timezone', e.target.value)}>
                    {['Asia/Colombo', 'Asia/Kolkata', 'Asia/Dubai', 'Asia/Singapore', 'Europe/London'].map((z) => <option key={z}>{z}</option>)}
                  </select>
                </label>
                <div className="ud-toggle-row"><span>Email updates</span><Switch on={form.profile.preferences.notifications.email} onChange={() => setNote('email', !form.profile.preferences.notifications.email)} label="Email updates" /></div>
                <div className="ud-toggle-row"><span>SMS updates</span><Switch on={form.profile.preferences.notifications.sms} onChange={() => setNote('sms', !form.profile.preferences.notifications.sms)} label="SMS updates" /></div>
              </div>
            )}
          </section>

          {/* Danger zone */}
          {user.userType !== 'admin' && !editing && (
            <section className="ud-card ud-danger">
              <div className="ud-card-head">
                <span className="au-tile" style={{ '--tile': '#ff453a' }}><IoTrashOutline /></span>
                <div><h2>Delete account</h2><p>Removes the user and their sign-in for good.</p></div>
              </div>
              {confirmDel ? (
                <div className="au-confirm">
                  Delete <b>{name}</b>? This can’t be undone.
                  <div>
                    <button type="button" className="ord-btn" onClick={() => setConfirmDel(false)}>Keep</button>
                    <button type="button" className="ord-btn au-del" disabled={busy} onClick={remove}>{busy ? 'Deleting…' : 'Delete'}</button>
                  </div>
                </div>
              ) : <button type="button" className="ord-btn au-del" onClick={() => setConfirmDel(true)}><IoTrashOutline /> Delete user</button>}
            </section>
          )}
        </div>

        {/* Save bar */}
        {editing && (
          <div className="ud-savebar">
            <span>{dirty ? 'You have unsaved changes' : 'Editing profile'}</span>
            <button type="button" className="ord-btn" onClick={cancelEdit}>Cancel</button>
            <button type="submit" className="ord-btn ord-btn--primary" disabled={saving || !dirty}>{saving ? 'Saving…' : <><IoCheckmark /> Save changes</>}</button>
          </div>
        )}
      </form>

      {pwOpen && <PasswordDialog user={user} name={name} onClose={() => setPwOpen(false)} onDone={() => { setPwOpen(false); flash(`Password changed for ${name}. Share it with them securely.`); }} />}
    </div>
  );
}

function PasswordDialog({ user, name, onClose, onDone }) {
  const [pw, setPw] = useState(genPassword());
  const [show, setShow] = useState(true);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [copied, setCopied] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    if (pw.length < 8) return setErr('Use at least 8 characters.');
    setBusy(true); setErr('');
    try { await userAPI.setPassword(user._id, pw); onDone(); } catch (ex) { setErr(ex.response?.data?.message || 'Could not change the password.'); setBusy(false); }
  };
  return createPortal(
    <div className="ud-modal-bg" onClick={onClose}>
      <form className="ud-modal" onClick={(e) => e.stopPropagation()} onSubmit={submit} role="dialog" aria-label="Change password">
        <header>
          <span className="au-tile" style={{ '--tile': '#ff9f0a' }}><IoKeyOutline /></span>
          <div><h3>Change password</h3><p>Set a new password for <b>{name}</b>. Their old password stops working straight away.</p></div>
          <button type="button" className="au-icon-btn" onClick={onClose} aria-label="Close"><IoClose /></button>
        </header>
        <div className="sf-pass">
          <div className="sf-input"><i><IoKeyOutline /></i>
            <input type={show ? 'text' : 'password'} value={pw} onChange={(e) => { setErr(''); setPw(e.target.value); }} minLength={8} required autoComplete="new-password" autoFocus />
            <button type="button" className="sf-eye" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? <IoEyeOffOutline /> : <IoEyeOutline />}</button>
          </div>
          <button type="button" className="ord-btn" onClick={() => { setShow(true); setPw(genPassword()); }}><IoSparklesOutline /> Generate</button>
        </div>
        <div className="ud-pw-meta">
          <span className={pw.length >= 8 ? 'is-ok' : ''}><IoCheckmarkCircle /> At least 8 characters</span>
          <button type="button" className="ud-link" onClick={() => { navigator.clipboard?.writeText(`${user.email}\n${pw}`); setCopied(true); }}>
            <IoCopyOutline /> {copied ? 'Copied' : 'Copy email + password'}
          </button>
        </div>
        <p className="sf-hint">No email is sent. Share the new password with {user.userType === 'staff' ? 'the staff member' : 'the customer'} yourself. They can change it later with “Forgot password”.</p>
        {err && <div className="sf-err">{err}</div>}
        <footer>
          <button type="button" className="ord-btn" onClick={onClose}>Cancel</button>
          <button type="submit" className="ord-btn ord-btn--primary" disabled={busy}>{busy ? 'Saving…' : 'Set new password'}</button>
        </footer>
      </form>
    </div>,
    document.body,
  );
}
