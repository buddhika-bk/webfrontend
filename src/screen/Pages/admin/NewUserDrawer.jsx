import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  IoPersonAddOutline, IoClose, IoPersonOutline, IoBusinessOutline, IoMailOutline, IoCallOutline, IoKeyOutline,
  IoSparklesOutline, IoEyeOutline, IoEyeOffOutline, IoLocationOutline, IoStorefrontOutline,
} from 'react-icons/io5';
import { userAPI } from '../../services/api';
import './StaffPanel.css';

const genPassword = () => {
  const c = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  const arr = new Uint32Array(12);
  crypto.getRandomValues(arr);
  const base = [...arr].map((n) => c[n % c.length]).join('');
  return `${base.slice(0, 6)}#${base.slice(6, 11)}`;
};

function Field({ label, icon, children }) {
  return (
    <label className="sf-field">
      <span>{label}</span>
      <div className="sf-input">{icon && <i>{icon}</i>}{children}</div>
    </label>
  );
}

/** Admin-only: create a personal or business customer account. Staff are added in Staff & Roles. */
export default function NewUserDrawer({ onClose, onCreated }) {
  const [type, setType] = useState('business');
  const [f, setF] = useState({
    email: '', password: genPassword(), phone: '', city: '', country: 'Sri Lanka',
    firstName: '', lastName: '', companyName: '', contactPerson: '', industry: '', isActive: true,
  });
  const [show, setShow] = useState(true);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const set = (k) => (e) => { setErr(''); setF((x) => ({ ...x, [k]: e.target.value })); };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr('');
    const payload = { userType: type, email: f.email, password: f.password, isActive: f.isActive };
    if (type === 'personal') {
      payload.personalDetails = { firstName: f.firstName, lastName: f.lastName, phoneNumber: f.phone, address: { city: f.city, country: f.country } };
    } else {
      payload.businessDetails = { companyName: f.companyName, contactPerson: f.contactPerson, businessPhone: f.phone, industry: f.industry, businessAddress: { city: f.city, country: f.country } };
    }
    try {
      const r = await userAPI.createUser(payload);
      onCreated(r.data.user, f.password);
    } catch (ex) {
      setErr(ex.response?.data?.message || 'Could not create the user.');
      setBusy(false);
    }
  };

  return createPortal(
    <div className="au-portal" onClick={onClose}>
      <form className="au-drawer sf-drawer" onClick={(e) => e.stopPropagation()} onSubmit={submit} role="dialog" aria-label="Create user">
        <header className="sf-drawer-head">
          <span className="au-tile" style={{ '--tile': type === 'business' ? '#5e5ce6' : '#0a84ff' }}><IoPersonAddOutline /></span>
          <div>
            <h3>New user</h3>
            <p>Create a customer account. No email is sent — share the sign-in details yourself.</p>
          </div>
          <button type="button" className="au-icon-btn" onClick={onClose} aria-label="Close"><IoClose /></button>
        </header>

        <div className="sf-block">
          <h4>Account type</h4>
          <div className="sf-role-pick">
            <button type="button" className={type === 'business' ? 'is-on' : ''} style={{ '--rc': '#5e5ce6' }} onClick={() => setType('business')}>
              <i /><b><IoBusinessOutline style={{ verticalAlign: '-2px' }} /> Business</b><span>Company or organisation</span>
            </button>
            <button type="button" className={type === 'personal' ? 'is-on' : ''} style={{ '--rc': '#0a84ff' }} onClick={() => setType('personal')}>
              <i /><b><IoPersonOutline style={{ verticalAlign: '-2px' }} /> Personal</b><span>Individual customer</span>
            </button>
          </div>
        </div>

        <div className="sf-grid">
          {type === 'business' ? (
            <>
              <Field label="Company name" icon={<IoStorefrontOutline />}><input value={f.companyName} onChange={set('companyName')} required placeholder="Glass Café (Pvt) Ltd" /></Field>
              <Field label="Contact person" icon={<IoPersonOutline />}><input value={f.contactPerson} onChange={set('contactPerson')} required placeholder="Nimal Perera" /></Field>
            </>
          ) : (
            <>
              <Field label="First name" icon={<IoPersonOutline />}><input value={f.firstName} onChange={set('firstName')} required placeholder="Nimal" /></Field>
              <Field label="Last name"><input value={f.lastName} onChange={set('lastName')} required placeholder="Perera" /></Field>
            </>
          )}
          <Field label="Email" icon={<IoMailOutline />}><input type="email" value={f.email} onChange={set('email')} required placeholder="name@company.lk" /></Field>
          <Field label="Phone" icon={<IoCallOutline />}><input value={f.phone} onChange={set('phone')} placeholder="07X XXX XXXX" /></Field>
          {type === 'business' && <Field label="Industry"><input value={f.industry} onChange={set('industry')} placeholder="e.g. Restaurant / café" /></Field>}
          <Field label="City" icon={<IoLocationOutline />}><input value={f.city} onChange={set('city')} placeholder="Colombo" /></Field>
        </div>

        <div className="sf-block">
          <h4>Password</h4>
          <div className="sf-pass">
            <div className="sf-input"><i><IoKeyOutline /></i>
              <input type={show ? 'text' : 'password'} value={f.password} onChange={set('password')} minLength={8} required autoComplete="new-password" />
              <button type="button" className="sf-eye" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? <IoEyeOffOutline /> : <IoEyeOutline />}</button>
            </div>
            <button type="button" className="ord-btn" onClick={() => { setShow(true); setF((x) => ({ ...x, password: genPassword() })); }}><IoSparklesOutline /> Generate</button>
          </div>
          <small className="sf-hint">The customer signs in at <b>/login</b> and can change it from “Forgot password”.</small>
          <label className="nu-check">
            <input type="checkbox" checked={f.isActive} onChange={(e) => setF((x) => ({ ...x, isActive: e.target.checked }))} />
            Account can sign in now
          </label>
        </div>

        {err && <div className="sf-err">{err}</div>}

        <footer className="au-drawer-foot">
          <button type="submit" className="ord-btn ord-btn--primary" disabled={busy}>{busy ? 'Creating…' : <><IoPersonAddOutline /> Create user</>}</button>
        </footer>
      </form>
    </div>,
    document.body,
  );
}
