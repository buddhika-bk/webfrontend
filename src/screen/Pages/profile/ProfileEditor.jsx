import React, { useMemo, useRef, useState } from 'react';
import {
  IoBriefcaseOutline as FiBriefcase, IoPersonOutline as FiUser, IoCallOutline as FiPhone, IoGlobeOutline as FiGlobe, IoLocationOutline as FiMapPin, IoKeypadOutline as FiHash, IoPeopleOutline as FiUsers, IoMailOutline as FiMail, IoCalendarOutline as FiCalendar, IoCheckmark as FiCheck, IoNotificationsOutline as FiBell, IoSaveOutline as FiSave, IoArrowUndoOutline as FiRotateCcw, IoShieldCheckmarkOutline as FiShield, IoCameraOutline, IoTrashOutline,
} from 'react-icons/io5';
import { useAuth } from '../../../context/AuthContext';
import { userAPI, assetUrl } from '../../services/api';
import './ProfileEditor.css';

const get = (obj, path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), obj);
const set = (obj, path, val) => {
  const keys = path.split('.');
  const out = { ...obj };
  let cur = out;
  keys.slice(0, -1).forEach((k) => { cur[k] = { ...(cur[k] || {}) }; cur = cur[k]; });
  cur[keys[keys.length - 1]] = val;
  return out;
};

const INDUSTRIES = ['Retail / shop', 'Restaurant / café', 'Salon / spa', 'Education / training', 'Pharmacy', 'Hardware', 'Grocery / supermarket', 'Services', 'Manufacturing', 'Technology', 'Other'];

const BUSINESS = {
  root: 'businessDetails',
  sections: [
    { title: 'Company', sub: 'How your business appears on invoices and in your systems', icon: <FiBriefcase />, fields: [
      { path: 'companyName', label: 'Company name', icon: <FiBriefcase />, required: true, placeholder: 'Your Company (Pvt) Ltd', wide: true },
      { path: 'industry', label: 'Industry', icon: <FiBriefcase />, type: 'select', options: INDUSTRIES },
      { path: 'numberOfEmployees', label: 'Number of staff', icon: <FiUsers />, type: 'number', placeholder: '5' },
      { path: 'companyRegistrationNumber', label: 'Business registration no.', icon: <FiHash />, placeholder: 'PV 00000' },
      { path: 'taxId', label: 'VAT / Tax ID', icon: <FiHash />, placeholder: 'Optional' },
    ] },
    { title: 'Contact', sub: 'Who we talk to about your account and trials', icon: <FiUser />, fields: [
      { path: 'contactPerson', label: 'Contact person', icon: <FiUser />, required: true, placeholder: 'Full name' },
      { path: 'businessPhone', label: 'Business phone', icon: <FiPhone />, type: 'tel', placeholder: '07X XXX XXXX' },
      { path: 'website', label: 'Website', icon: <FiGlobe />, type: 'url', placeholder: 'https://', wide: true },
    ] },
    { title: 'Address', sub: 'Your main business location', icon: <FiMapPin />, fields: [
      { path: 'businessAddress.street', label: 'Street address', icon: <FiMapPin />, placeholder: 'No. 12, Main Street', wide: true },
      { path: 'businessAddress.city', label: 'City', icon: <FiMapPin />, placeholder: 'Colombo' },
      { path: 'businessAddress.state', label: 'Province', icon: <FiMapPin />, placeholder: 'Western' },
      { path: 'businessAddress.zipCode', label: 'Postal code', icon: <FiHash />, placeholder: '00100' },
      { path: 'businessAddress.country', label: 'Country', icon: <FiGlobe />, placeholder: 'Sri Lanka' },
    ] },
  ],
  completeness: ['companyName', 'contactPerson', 'businessPhone', 'industry', 'businessAddress.city', 'businessAddress.street', 'companyRegistrationNumber', 'website'],
  name: (d) => d.companyName || 'Your business',
};

const PERSONAL = {
  root: 'personalDetails',
  sections: [
    { title: 'About you', sub: 'Your name and contact number', icon: <FiUser />, fields: [
      { path: 'firstName', label: 'First name', icon: <FiUser />, required: true, placeholder: 'First name' },
      { path: 'lastName', label: 'Last name', icon: <FiUser />, required: true, placeholder: 'Last name' },
      { path: 'phoneNumber', label: 'Mobile number', icon: <FiPhone />, type: 'tel', placeholder: '07X XXX XXXX' },
      { path: 'dateOfBirth', label: 'Date of birth', icon: <FiCalendar />, type: 'date' },
    ] },
    { title: 'Address', sub: 'Where you are based', icon: <FiMapPin />, fields: [
      { path: 'address.street', label: 'Street address', icon: <FiMapPin />, placeholder: 'No. 12, Main Street', wide: true },
      { path: 'address.city', label: 'City', icon: <FiMapPin />, placeholder: 'Colombo' },
      { path: 'address.state', label: 'Province', icon: <FiMapPin />, placeholder: 'Western' },
      { path: 'address.zipCode', label: 'Postal code', icon: <FiHash />, placeholder: '00100' },
      { path: 'address.country', label: 'Country', icon: <FiGlobe />, placeholder: 'Sri Lanka' },
    ] },
  ],
  completeness: ['firstName', 'lastName', 'phoneNumber', 'address.city', 'address.street', 'dateOfBirth'],
  name: (d) => `${d.firstName || ''} ${d.lastName || ''}`.trim() || 'Your profile',
};

const initial = (user, cfg) => {
  const d = JSON.parse(JSON.stringify(user?.[cfg.root] || {}));
  if (d.dateOfBirth) d.dateOfBirth = String(d.dateOfBirth).slice(0, 10);
  return d;
};

export default function ProfileEditor({ kind = 'business' }) {
  const cfg = kind === 'personal' ? PERSONAL : BUSINESS;
  const { user, updateProfile } = useAuth();
  const [data, setData] = useState(() => initial(user, cfg));
  const [prefs, setPrefs] = useState(() => ({
    email: user?.profile?.preferences?.notifications?.email !== false,
    sms: !!user?.profile?.preferences?.notifications?.sms,
  }));
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);

  const original = useMemo(() => JSON.stringify(initial(user, cfg)), [user, cfg]);
  const dirty = JSON.stringify(data) !== original
    || prefs.email !== (user?.profile?.preferences?.notifications?.email !== false)
    || prefs.sms !== !!user?.profile?.preferences?.notifications?.sms;

  const filled = cfg.completeness.filter((p) => String(get(data, p) ?? '').trim()).length;
  const score = Math.round((filled / cfg.completeness.length) * 100);
  const missing = cfg.completeness.filter((p) => !String(get(data, p) ?? '').trim())
    .map((p) => cfg.sections.flatMap((s) => s.fields).find((f) => f.path === p)?.label).filter(Boolean);

  const onChange = (path, value) => setData((d) => set(d, path, value));

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true); setMsg(null);
    const payload = { ...data };
    if (payload.numberOfEmployees === '') delete payload.numberOfEmployees;
    if (payload.dateOfBirth === '') delete payload.dateOfBirth;
    const r = await updateProfile({
      [cfg.root]: payload,
      profile: { ...(user?.profile || {}), preferences: { ...(user?.profile?.preferences || {}), notifications: prefs } },
    });
    setMsg(r.success ? { ok: true, text: 'Profile saved.' } : { ok: false, text: r.error || 'Could not save your profile.' });
    setSaving(false);
    if (r.success) setTimeout(() => setMsg(null), 3500);
  };

  const reset = () => { setData(initial(user, cfg)); setMsg(null); };
  const since = user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) : null;
  const R = 34, C = 2 * Math.PI * R;

  return (
    <form className="pe" onSubmit={submit}>
      {/* hero */}
      <section className="pe-hero">
        <PhotoPicker user={user} kind={kind} initial={cfg.name(data).charAt(0).toUpperCase()} />
        <div className="pe-hero-text">
          <span className="pe-eyebrow">{kind === 'personal' ? 'Personal account' : 'Business account'}</span>
          <h2>{cfg.name(data)}</h2>
          <p><FiMail /> {user?.email}{since && <> · Member since {since}</>}</p>
        </div>
        <div className="pe-score" title={`${score}% complete`}>
          <svg viewBox="0 0 80 80" aria-hidden="true">
            <circle cx="40" cy="40" r={R} className="pe-score-bg" />
            <circle cx="40" cy="40" r={R} className="pe-score-fg" style={{ strokeDasharray: `${(score / 100) * C} ${C}` }} />
          </svg>
          <b>{score}%</b>
          <span>complete</span>
        </div>
      </section>

      <div className="pe-grid">
        <div className="pe-main">
          {cfg.sections.map((s) => (
            <section key={s.title} className="pe-card">
              <header>
                <span className="pe-card-icon">{s.icon}</span>
                <div><h3>{s.title}</h3><p>{s.sub}</p></div>
              </header>
              <div className="pe-fields">
                {s.fields.map((f) => {
                  const v = get(data, f.path) ?? '';
                  return (
                    <label key={f.path} className={`pe-field ${f.wide ? 'is-wide' : ''}`}>
                      <span>{f.label}{f.required && <em>*</em>}</span>
                      <div className="pe-input">
                        <i>{f.icon}</i>
                        {f.type === 'select' ? (
                          <select value={v} onChange={(e) => onChange(f.path, e.target.value)}>
                            <option value="">Select…</option>
                            {[...new Set([...(v && !f.options.includes(v) ? [v] : []), ...f.options])].map((o) => <option key={o} value={o}>{o}</option>)}
                          </select>
                        ) : (
                          <input
                            type={f.type || 'text'}
                            value={v}
                            required={f.required}
                            placeholder={f.placeholder}
                            min={f.type === 'number' ? 1 : undefined}
                            onChange={(e) => onChange(f.path, e.target.value)}
                          />
                        )}
                      </div>
                    </label>
                  );
                })}
              </div>
            </section>
          ))}

          <section className="pe-card">
            <header>
              <span className="pe-card-icon"><FiBell /></span>
              <div><h3>Notifications</h3><p>How we reach you about trials, renewals and updates</p></div>
            </header>
            <div className="pe-toggles">
              {[
                { k: 'email', label: 'Email updates', sub: 'Trial start, renewal reminders and plan changes' },
                { k: 'sms', label: 'SMS alerts', sub: 'Short reminders before a trial or renewal ends' },
              ].map((t) => (
                <label key={t.k} className="pe-toggle">
                  <div><b>{t.label}</b><span>{t.sub}</span></div>
                  <input type="checkbox" checked={prefs[t.k]} onChange={(e) => setPrefs((p) => ({ ...p, [t.k]: e.target.checked }))} />
                  <i aria-hidden="true" />
                </label>
              ))}
            </div>
          </section>
        </div>

        <aside className="pe-side">
          <section className="pe-card">
            <h3>Profile checklist</h3>
            <p className="pe-muted">A complete profile lets us set up your systems faster.</p>
            <ul className="pe-check">
              {cfg.completeness.map((p) => {
                const f = cfg.sections.flatMap((s) => s.fields).find((x) => x.path === p);
                const ok = !!String(get(data, p) ?? '').trim();
                return <li key={p} className={ok ? 'is-ok' : ''}><i>{ok ? <FiCheck /> : null}</i>{f?.label}</li>;
              })}
            </ul>
            {missing.length === 0 && <p className="pe-done">All set — your profile is complete.</p>}
          </section>
          <section className="pe-card">
            <h3>Account</h3>
            <dl className="pe-dl">
              <dt>Email</dt><dd>{user?.email}</dd>
              <dt>Account type</dt><dd style={{ textTransform: 'capitalize' }}>{user?.userType}</dd>
              <dt>Status</dt><dd><span className="pe-ok-dot" /> {user?.isActive === false ? 'Inactive' : 'Active'}</dd>
            </dl>
            <button type="button" className="pe-btn pe-btn--ghost" onClick={() => window.dispatchEvent(new CustomEvent('wp:tab', { detail: 'reset-password' }))}>
              <FiShield /> Change password
            </button>
          </section>
        </aside>
      </div>

      {/* sticky save bar */}
      <div className={`pe-bar ${dirty || msg ? 'is-shown' : ''}`}>
        <span className={msg ? (msg.ok ? 'pe-ok' : 'pe-err') : ''}>{msg ? msg.text : 'You have unsaved changes'}</span>
        <div>
          <button type="button" className="pe-btn pe-btn--ghost" onClick={reset} disabled={!dirty || saving}><FiRotateCcw /> Discard</button>
          <button type="submit" className="pe-btn pe-btn--primary" disabled={!dirty || saving}><FiSave /> {saving ? 'Saving…' : 'Save changes'}</button>
        </div>
      </div>
    </form>
  );
}

/* Profile photo (personal) or company logo (business): upload, replace, remove */
const MAX_MB = 2;
const OK_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
function PhotoPicker({ user, kind, initial }) {
  const { applyUser } = useAuth();
  const input = useRef(null);
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [drag, setDrag] = useState(false);
  const word = kind === 'business' ? 'logo' : 'photo';
  const current = preview || (user?.profile?.avatar ? assetUrl(user.profile.avatar) : null);

  const upload = async (file) => {
    setErr('');
    if (!file) return;
    if (!OK_TYPES.includes(file.type)) { setErr('Use a PNG, JPG or WebP image.'); return; }
    if (file.size > MAX_MB * 1024 * 1024) { setErr(`The image must be under ${MAX_MB} MB.`); return; }
    const local = URL.createObjectURL(file);
    setPreview(local); setBusy(true);
    try {
      const fd = new FormData(); fd.append('avatar', file);
      const res = await userAPI.uploadAvatar(fd);
      applyUser(res.data.user);
    } catch (e) {
      setErr(e.response?.data?.message || `Could not upload your ${word}.`);
    } finally {
      setPreview(null); URL.revokeObjectURL(local); setBusy(false);
      if (input.current) input.current.value = '';
    }
  };
  const remove = async () => {
    setErr(''); setBusy(true);
    try { const res = await userAPI.removeAvatar(); applyUser(res.data.user); } catch (e) { setErr(e.response?.data?.message || `Could not remove your ${word}.`); }
    setBusy(false);
  };

  return (
    <div className="pe-photo">
      <button type="button" className={`pe-avatar pe-avatar--btn ${current ? 'has-img' : ''} ${drag ? 'is-drag' : ''} ${busy ? 'is-busy' : ''}`}
        onClick={() => input.current?.click()} disabled={busy}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); upload(e.dataTransfer.files?.[0]); }}
        aria-label={current ? `Change ${word}` : `Upload ${word}`} title={current ? `Change ${word}` : `Upload ${word}`}>
        {current ? <img src={current} alt="" className={kind === 'business' ? 'is-logo' : ''} /> : initial}
        <span className="pe-photo-cam">{busy ? <i className="pe-photo-spin" /> : <IoCameraOutline />}</span>
      </button>
      <input ref={input} type="file" accept={OK_TYPES.join(',')} hidden onChange={(e) => upload(e.target.files?.[0])} />
      <div className="pe-photo-actions">
        <button type="button" onClick={() => input.current?.click()} disabled={busy}>{current ? 'Change' : `Add ${word}`}</button>
        {user?.profile?.avatar && <button type="button" className="is-danger" onClick={remove} disabled={busy} aria-label={`Remove ${word}`}><IoTrashOutline /></button>}
      </div>
      {err && <span className="pe-photo-err" role="alert">{err}</span>}
    </div>
  );
}
