import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  IoCameraOutline, IoTrashOutline, IoPersonOutline, IoCallOutline, IoLogoWhatsapp, IoCalendarOutline, IoLocationOutline,
  IoBriefcaseOutline, IoSparklesOutline, IoHeartOutline, IoLinkOutline, IoLockClosedOutline, IoMailOutline, IoShieldCheckmarkOutline,
  IoCheckmarkCircle, IoClose, IoEyeOutline, IoEyeOffOutline, IoLogoLinkedin, IoLogoGithub, IoGlobeOutline, IoSaveOutline, IoArrowUndoOutline,
} from 'react-icons/io5';
import { useAuth } from '../../../context/AuthContext';
import { userAPI, assetUrl } from '../../services/api';
import './StaffProfile.css';

const OK_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const day = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '');
const errText = (e, fb) => e?.response?.data?.message || fb;
const initials = (n = '?') => n.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

// What the form edits, read from the signed-in user
const fromUser = (u) => {
  const s = u?.staffDetails || {};
  return {
    fullName: s.fullName || '', phone: s.phone || '', whatsapp: s.whatsapp || '', jobTitle: s.jobTitle || '',
    dateOfBirth: day(s.dateOfBirth), joinedOn: day(s.joinedOn), city: s.city || '', address: s.address || '',
    bio: s.bio || '', skills: s.skills || [],
    emergencyContact: { name: s.emergencyContact?.name || '', phone: s.emergencyContact?.phone || '', relation: s.emergencyContact?.relation || '' },
    links: { linkedin: s.links?.linkedin || '', github: s.links?.github || '', portfolio: s.links?.portfolio || '' },
  };
};

function Field({ label, icon, children, wide, hint }) {
  return (
    <label className={`sp-field${wide ? ' sp-field--wide' : ''}`}>
      <span className="sp-label">{label}</span>
      <span className="sp-input">{icon}{children}</span>
      {hint && <small className="sp-hint">{hint}</small>}
    </label>
  );
}

function Section({ icon, title, sub, children }) {
  return (
    <section className="sp-card">
      <header className="sp-card-head"><span className="sp-card-icon">{icon}</span><div><h3>{title}</h3>{sub && <p>{sub}</p>}</div></header>
      <div className="sp-grid">{children}</div>
    </section>
  );
}

/** Profile photo with click/drag to upload and remove */
function Photo({ user, name, color }) {
  const { applyUser } = useAuth();
  const input = useRef(null);
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [drag, setDrag] = useState(false);
  const current = preview || (user?.profile?.avatar ? assetUrl(user.profile.avatar) : null);

  const upload = async (file) => {
    setErr('');
    if (!file) return;
    if (!OK_TYPES.includes(file.type)) { setErr('Use a PNG, JPG or WebP image.'); return; }
    if (file.size > 2 * 1024 * 1024) { setErr('The image must be 2 MB or smaller.'); return; }
    const local = URL.createObjectURL(file);
    setPreview(local); setBusy(true);
    try {
      const fd = new FormData(); fd.append('avatar', file);
      applyUser((await userAPI.uploadAvatar(fd)).data.user);
    } catch (e) { setErr(errText(e, 'Could not upload your photo.')); }
    setPreview(null); URL.revokeObjectURL(local); setBusy(false);
    if (input.current) input.current.value = '';
  };
  const remove = async () => {
    if (!window.confirm('Remove your profile photo?')) return;
    setErr(''); setBusy(true);
    try { applyUser((await userAPI.removeAvatar()).data.user); } catch (e) { setErr(errText(e, 'Could not remove your photo.')); }
    setBusy(false);
  };

  return (
    <div className="sp-photo">
      <button type="button" className={`sp-avatar${current ? ' has-img' : ''}${drag ? ' is-drag' : ''}${busy ? ' is-busy' : ''}`} style={{ '--ac': color }}
        onClick={() => input.current?.click()} disabled={busy} aria-label="Change profile photo"
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); upload(e.dataTransfer.files?.[0]); }}>
        {current ? <img src={current} alt={name} /> : <span>{initials(name)}</span>}
        <i className="sp-avatar-cam"><IoCameraOutline /></i>
      </button>
      <input ref={input} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => upload(e.target.files?.[0])} />
      <div className="sp-photo-actions">
        <button type="button" className="sp-ghost" disabled={busy} onClick={() => input.current?.click()}><IoCameraOutline /> {user?.profile?.avatar ? 'Change photo' : 'Upload photo'}</button>
        {user?.profile?.avatar && <button type="button" className="sp-ghost sp-danger" disabled={busy} onClick={remove}><IoTrashOutline /> Remove</button>}
      </div>
      <small className={err ? 'sp-err' : 'sp-hint'}>{err || 'PNG, JPG or WebP, up to 2 MB. Drag & drop works too.'}</small>
    </div>
  );
}

function PasswordCard() {
  const { updatePassword } = useAuth();
  const [f, setF] = useState({ cur: '', nw: '', again: '' });
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const strength = useMemo(() => {
    const p = f.nw; let s = 0;
    if (p.length >= 8) s++; if (p.length >= 12) s++; if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s++; if (/\d/.test(p)) s++; if (/[^A-Za-z0-9]/.test(p)) s++;
    return Math.min(4, s);
  }, [f.nw]);
  const submit = async (e) => {
    e.preventDefault(); setMsg(null);
    if (f.nw.length < 8) return setMsg({ bad: true, text: 'The new password must be at least 8 characters.' });
    if (f.nw !== f.again) return setMsg({ bad: true, text: 'The new passwords do not match.' });
    setBusy(true);
    const r = await updatePassword(f.cur, f.nw);
    setBusy(false);
    if (r.success) { setF({ cur: '', nw: '', again: '' }); setMsg({ text: 'Password changed ✓' }); } else setMsg({ bad: true, text: r.error });
  };
  const type = show ? 'text' : 'password';
  return (
    <form className="sp-card" onSubmit={submit}>
      <header className="sp-card-head"><span className="sp-card-icon"><IoLockClosedOutline /></span><div><h3>Password</h3><p>Use at least 8 characters. A longer password with numbers and symbols is safer.</p></div></header>
      <div className="sp-grid">
        <Field label="Current password" icon={<IoLockClosedOutline />}><input type={type} autoComplete="current-password" value={f.cur} onChange={(e) => setF({ ...f, cur: e.target.value })} required /></Field>
        <span className="sp-spacer" />
        <Field label="New password" icon={<IoLockClosedOutline />}>
          <input type={type} autoComplete="new-password" value={f.nw} onChange={(e) => setF({ ...f, nw: e.target.value })} required />
          <button type="button" className="sp-eye" onClick={() => setShow(!show)} aria-label={show ? 'Hide passwords' : 'Show passwords'}>{show ? <IoEyeOffOutline /> : <IoEyeOutline />}</button>
        </Field>
        <Field label="Repeat new password" icon={<IoLockClosedOutline />}><input type={type} autoComplete="new-password" value={f.again} onChange={(e) => setF({ ...f, again: e.target.value })} required /></Field>
        {f.nw && <div className="sp-strength sp-field--wide" data-s={strength}><i /><i /><i /><i /><span>{['Too weak', 'Weak', 'Okay', 'Good', 'Strong'][strength]}</span></div>}
      </div>
      <div className="sp-card-foot">
        {msg && <span className={`sp-msg${msg.bad ? ' is-bad' : ''}`} role="status">{msg.text}</span>}
        <button type="submit" className="sp-primary" disabled={busy || !f.cur || !f.nw}>{busy ? 'Saving…' : 'Change password'}</button>
      </div>
    </form>
  );
}

/** "My Profile" for admins and staff: photo, personal details, about, emergency contact, links and password */
export default function StaffProfile({ access }) {
  const { user, applyUser } = useAuth();
  const isAdmin = user?.userType === 'admin';
  const [form, setForm] = useState(() => fromUser(user));
  const [skill, setSkill] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const saved = useMemo(() => JSON.stringify(fromUser(user)), [user]);
  const dirty = JSON.stringify(form) !== saved;

  useEffect(() => { if (!dirty) setForm(fromUser(user)); }, [user]); // eslint-disable-line react-hooks/exhaustive-deps
  // Warn before leaving the page with unsaved changes
  useEffect(() => {
    if (!dirty) return undefined;
    const h = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const setIn = (k, sub, v) => setForm((f) => ({ ...f, [k]: { ...f[k], [sub]: v } }));
  const addSkill = () => {
    const parts = skill.split(',').map((s) => s.trim()).filter(Boolean);
    if (!parts.length) return;
    setForm((f) => ({ ...f, skills: [...new Set([...f.skills, ...parts])].slice(0, 15) }));
    setSkill('');
  };

  const name = form.fullName || user?.email?.split('@')[0] || 'You';
  const roleName = isAdmin ? 'Administrator' : access?.role?.name || 'Staff';
  const color = isAdmin ? '#ff375f' : access?.role?.color || '#5e5ce6';
  const checks = [user?.profile?.avatar, form.fullName, form.phone, form.bio, form.skills.length, form.city, form.emergencyContact.name && form.emergencyContact.phone, form.dateOfBirth];
  const pct = Math.round((checks.filter(Boolean).length / checks.length) * 100);

  const save = async (e) => {
    e?.preventDefault();
    setMsg(null); setBusy(true);
    const { jobTitle, ...rest } = form;
    try {
      const res = await userAPI.updateProfile({ staffDetails: isAdmin ? form : rest });
      applyUser(res.data.user);
      setForm(fromUser(res.data.user)); // show the cleaned values (e.g. links with https://)
      setMsg({ text: 'Profile saved ✓' });
    } catch (err) { setMsg({ bad: true, text: errText(err, 'Could not save your profile.') }); }
    setBusy(false);
  };

  return (
    <div className="sp">
      <section className="sp-hero" style={{ '--ac': color }}>
        <Photo user={user} name={name} color={color} />
        <div className="sp-hero-main">
          <h2>{name}</h2>
          <p className="sp-hero-title">{form.jobTitle || roleName}</p>
          <div className="sp-chips">
            <span className="sp-chip" style={{ '--c': color }}><IoShieldCheckmarkOutline /> {roleName}</span>
            <span className="sp-chip"><IoMailOutline /> {user?.email}</span>
            {user?.createdAt && <span className="sp-chip"><IoCalendarOutline /> Member since {new Date(user.createdAt).toLocaleDateString([], { month: 'short', year: 'numeric' })}</span>}
          </div>
          {form.bio && <p className="sp-hero-bio">{form.bio}</p>}
        </div>
        <div className="sp-meter" title="Profile completeness">
          <svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15.5" /><circle cx="18" cy="18" r="15.5" style={{ strokeDasharray: `${pct * 0.974} 100` }} /></svg>
          <b>{pct}%</b><small>complete</small>
        </div>
      </section>

      <form className="sp-form" onSubmit={save}>
        <Section icon={<IoPersonOutline />} title="Personal details" sub="How the team sees and reaches you">
          <Field label="Full name" icon={<IoPersonOutline />}><input value={form.fullName} maxLength={80} required onChange={(e) => set('fullName', e.target.value)} placeholder="Your full name" /></Field>
          <Field label="Email" icon={<IoMailOutline />} hint="Ask an admin to change your sign-in email."><input value={user?.email || ''} disabled /></Field>
          <Field label="Phone" icon={<IoCallOutline />}><input type="tel" value={form.phone} maxLength={20} onChange={(e) => set('phone', e.target.value)} placeholder="07X XXX XXXX" /></Field>
          <Field label="WhatsApp" icon={<IoLogoWhatsapp />}><input type="tel" value={form.whatsapp} maxLength={20} onChange={(e) => set('whatsapp', e.target.value)} placeholder="Same as phone?" /></Field>
          <Field label="Date of birth" icon={<IoCalendarOutline />}><input type="date" value={form.dateOfBirth} max={day(new Date())} onChange={(e) => set('dateOfBirth', e.target.value)} /></Field>
          <Field label="City" icon={<IoLocationOutline />}><input value={form.city} maxLength={60} onChange={(e) => set('city', e.target.value)} placeholder="Colombo" /></Field>
          <Field label="Address" icon={<IoLocationOutline />} wide><input value={form.address} maxLength={200} onChange={(e) => set('address', e.target.value)} placeholder="No. 12, Main Street" /></Field>
        </Section>

        <Section icon={<IoBriefcaseOutline />} title="Work" sub="Your role in the WebPoint team">
          <Field label="Job title" icon={<IoBriefcaseOutline />} hint={isAdmin ? '' : 'Set by an admin in Staff & Roles.'}>
            <input value={form.jobTitle} maxLength={60} disabled={!isAdmin} onChange={(e) => set('jobTitle', e.target.value)} placeholder="e.g. Founder / CEO" />
          </Field>
          <Field label="Access role" icon={<IoShieldCheckmarkOutline />}><input value={roleName} disabled /></Field>
          <Field label="Joined WebPoint on" icon={<IoCalendarOutline />}><input type="date" value={form.joinedOn} max={day(new Date())} onChange={(e) => set('joinedOn', e.target.value)} /></Field>
        </Section>

        <Section icon={<IoSparklesOutline />} title="About you" sub="A short intro and what you're good at">
          <label className="sp-field sp-field--wide">
            <span className="sp-label">Bio <em>{form.bio.length}/500</em></span>
            <textarea rows={3} maxLength={500} value={form.bio} onChange={(e) => set('bio', e.target.value)} placeholder="e.g. Full-stack developer who loves building POS systems and fast websites." />
          </label>
          <div className="sp-field sp-field--wide">
            <span className="sp-label">Skills <em>{form.skills.length}/15</em></span>
            <div className="sp-skills">
              {form.skills.map((s) => <span key={s}>{s}<button type="button" onClick={() => set('skills', form.skills.filter((x) => x !== s))} aria-label={`Remove ${s}`}><IoClose /></button></span>)}
              <input value={skill} maxLength={40} disabled={form.skills.length >= 15} onChange={(e) => setSkill(e.target.value)} onBlur={addSkill}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addSkill(); } else if (e.key === 'Backspace' && !skill && form.skills.length) set('skills', form.skills.slice(0, -1)); }}
                placeholder={form.skills.length ? 'Add another…' : 'React, Figma, Sales… (press Enter)'} aria-label="Add a skill" />
            </div>
          </div>
        </Section>

        <Section icon={<IoHeartOutline />} title="Emergency contact" sub="Private — only admins can see this, in case of an emergency at work">
          <Field label="Name" icon={<IoPersonOutline />}><input value={form.emergencyContact.name} maxLength={80} onChange={(e) => setIn('emergencyContact', 'name', e.target.value)} placeholder="Full name" /></Field>
          <Field label="Relationship" icon={<IoHeartOutline />}><input value={form.emergencyContact.relation} maxLength={40} onChange={(e) => setIn('emergencyContact', 'relation', e.target.value)} placeholder="e.g. Mother" /></Field>
          <Field label="Phone" icon={<IoCallOutline />}><input type="tel" value={form.emergencyContact.phone} maxLength={30} onChange={(e) => setIn('emergencyContact', 'phone', e.target.value)} placeholder="07X XXX XXXX" /></Field>
        </Section>

        <Section icon={<IoLinkOutline />} title="Links" sub="Optional — your professional profiles">
          <Field label="LinkedIn" icon={<IoLogoLinkedin />}><input value={form.links.linkedin} maxLength={200} onChange={(e) => setIn('links', 'linkedin', e.target.value)} placeholder="linkedin.com/in/you" /></Field>
          <Field label="GitHub" icon={<IoLogoGithub />}><input value={form.links.github} maxLength={200} onChange={(e) => setIn('links', 'github', e.target.value)} placeholder="github.com/you" /></Field>
          <Field label="Portfolio / website" icon={<IoGlobeOutline />} wide><input value={form.links.portfolio} maxLength={200} onChange={(e) => setIn('links', 'portfolio', e.target.value)} placeholder="https://" /></Field>
        </Section>

        <div className={`sp-savebar${dirty || msg ? ' is-on' : ''}`}>
          {msg ? <span className={`sp-msg${msg.bad ? ' is-bad' : ''}`} role="status">{!msg.bad && <IoCheckmarkCircle />} {msg.text}</span> : <span className="sp-msg is-muted">You have unsaved changes</span>}
          {dirty && <button type="button" className="sp-ghost" disabled={busy} onClick={() => { setForm(fromUser(user)); setMsg(null); }}><IoArrowUndoOutline /> Discard</button>}
          <button type="submit" className="sp-primary" disabled={busy || !dirty}><IoSaveOutline /> {busy ? 'Saving…' : 'Save profile'}</button>
        </div>
      </form>

      <PasswordCard />
    </div>
  );
}
