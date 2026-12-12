import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { FiArrowLeft, FiArrowRight, FiBriefcase, FiCheck, FiFileText, FiHeadphones, FiLock, FiMessageCircle, FiPhone, FiUser } from 'react-icons/fi';
import { GlassBackdrop } from '../../../components/glass/Glass';
import { useAuth } from '../../../context/AuthContext';
import { serviceOrdersAPI } from '../../services/api';
import { SERVICES, chosenPlan, forgetPlan } from '../../../data/serviceCatalog';
import { useUsdLkr, dual, rateLine } from '../../../data/fx';
import './OrderCheckout.css';

const STEPS = ['Service & plan', 'Your details', 'Review & order'];
const PHONE_RX = /^[+\d][\d\s()-]{6,}$/;
const EMAIL_RX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Order one of our services. Signed-in customers go straight through; new customers
// create their account here. Submitting creates the order + invoice and opens the invoice.
export default function ServiceCheckout() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, login, register } = useAuth();
  const remembered = useMemo(() => chosenPlan(), []);

  const startService = SERVICES.find((s) => s.id === (params.get('service') || remembered?.service)) || SERVICES[0];
  const [serviceId, setServiceId] = useState(startService.id);
  const [planName, setPlanName] = useState(params.get('plan') || remembered?.plan || startService.packages[1]?.name);
  const service = SERVICES.find((s) => s.id === serviceId);
  const plan = service.packages.find((p) => p.name === planName) || null;
  const fx = useUsdLkr();
  const price = plan ? dual(plan.amount, plan.currency, fx.rate) : null;

  const [step, setStep] = useState(0);
  const [authMode, setAuthMode] = useState('register');
  const [kind, setKind] = useState('business');
  const [acc, setAcc] = useState({ first: '', last: '', company: '', phone: '', email: '', password: '' });
  const [signin, setSignin] = useState({ email: '', password: '' });
  const [notes, setNotes] = useState('');
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const isCustomer = isAuthenticated && ['personal', 'business'].includes(user?.userType);
  const isTeam = isAuthenticated && !isCustomer;

  // keep the plan valid when the service changes
  useEffect(() => {
    if (!service.packages.some((p) => p.name === planName)) setPlanName(service.packages[1]?.name || service.packages[0].name);
  }, [serviceId]); // eslint-disable-line react-hooks/exhaustive-deps

  // prefill from the signed-in account
  useEffect(() => {
    if (!isCustomer) return;
    const bd = user.businessDetails || {}; const pd = user.personalDetails || {};
    const [f, ...l] = (bd.contactPerson || '').split(' ');
    setKind(user.userType);
    setAcc((a) => ({
      ...a,
      first: a.first || pd.firstName || f || '',
      last: a.last || pd.lastName || l.join(' '),
      company: a.company || bd.companyName || '',
      phone: a.phone || bd.businessPhone || pd.phoneNumber || '',
      email: user.email,
    }));
  }, [isCustomer, user]);

  const go = (n) => { setError(''); setStep(n); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const set = (k) => (e) => setAcc((a) => ({ ...a, [k]: e.target.value }));
  const fullName = `${acc.first} ${acc.last}`.trim();

  async function handleSignin(e) {
    e.preventDefault();
    setBusy(true); setError('');
    const r = await login(signin.email.trim(), signin.password);
    setBusy(false);
    if (!r.success) setError(r.error);
    else if (!['personal', 'business'].includes(r.user?.userType)) setError('Please sign in with a customer account to place an order.');
  }

  async function handleDetails(e) {
    e.preventDefault();
    setError('');
    if (!acc.first.trim() || !acc.last.trim()) return setError('Please enter your first and last name.');
    if (kind === 'business' && !acc.company.trim()) return setError('Please enter your business name.');
    if (!PHONE_RX.test(acc.phone.trim())) return setError('Please enter a phone number our agent can call you on.');
    if (!isAuthenticated) {
      if (!EMAIL_RX.test(acc.email.trim())) return setError('Please enter a valid email address.');
      if (acc.password.length < 6) return setError('Your password needs at least 6 characters.');
      setBusy(true);
      const r = await register({
        email: acc.email.trim(),
        password: acc.password,
        userType: kind,
        ...(kind === 'business'
          ? { businessDetails: { companyName: acc.company.trim(), contactPerson: fullName, businessPhone: acc.phone.trim() } }
          : { personalDetails: { firstName: acc.first.trim(), lastName: acc.last.trim(), phoneNumber: acc.phone.trim() } }),
      });
      setBusy(false);
      if (!r.success) return setError(/exists/i.test(r.error) ? 'An account with this email already exists. Choose "I have an account" to sign in.' : r.error);
    }
    go(2);
  }

  async function submitOrder() {
    if (!agree) return setError('Please confirm so we can contact you about this order.');
    setBusy(true); setError('');
    try {
      const r = await serviceOrdersAPI.create({
        service: service.id,
        plan: plan.name,
        contact: { name: fullName, phone: acc.phone.trim(), company: kind === 'business' ? acc.company.trim() : '' },
        notes: notes.trim(),
      });
      forgetPlan();
      navigate(`/invoice/${r.data.order._id}?new=1`);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not place your order. Please try again.');
      setBusy(false);
    }
  }

  return (
    <div className="wp oc">
      <GlassBackdrop />
      <div className="oc-wrap">
        <header className="oc-head">
          <span className="wp-eyebrow"><i />No payment today · an agent confirms everything with you</span>
          <h1 className="wp-h2">Order your <span className="wp-grad">{service.title}</span></h1>
          <ol className="oc-steps" aria-label="Checkout steps">
            {STEPS.map((s, i) => (
              <li key={s} className={i === step ? 'is-current' : i < step ? 'is-done' : ''}>
                <span>{i < step ? <FiCheck /> : i + 1}</span>{s}
              </li>
            ))}
          </ol>
        </header>

        <div className="oc-grid">
          <main className="wp-glass wp-glass--lg oc-card">
            {/* 1 — service & plan */}
            {step === 0 && (
              <section>
                <h2>Choose a service</h2>
                <div className="oc-products">
                  {SERVICES.map((s) => (
                    <button key={s.id} type="button" className={`oc-product ${s.id === serviceId ? 'is-on' : ''}`} style={{ '--acc': s.color }}
                      onClick={() => setServiceId(s.id)} aria-pressed={s.id === serviceId}>
                      <i /><b>{s.title}</b><small>{s.tagline}</small>
                    </button>
                  ))}
                </div>
                <h2>Choose a plan</h2>
                <div className="oc-plans">
                  {service.packages.map((p, i) => (
                    <button key={p.name} type="button" className={`oc-plan ${p.name === planName ? 'is-on' : ''}`} onClick={() => setPlanName(p.name)} aria-pressed={p.name === planName}>
                      {i === 1 && <em>Popular</em>}
                      <b>{p.name}</b>
                      <strong>{dual(p.amount, p.currency, fx.rate).main}</strong>
                      <small>{dual(p.amount, p.currency, fx.rate).alt} · upwards</small>
                      <ul className="sc-feats">{p.features.map((f) => <li key={f}><FiCheck /> {f}</li>)}</ul>
                    </button>
                  ))}
                </div>
                <p className="oc-muted">Want the details? <Link to="/service">See all services</Link>.</p>
                <div className="oc-actions">
                  <span />
                  <button className="wp-btn wp-btn--primary" disabled={!plan} onClick={() => go(1)}>Continue <FiArrowRight /></button>
                </div>
              </section>
            )}

            {/* 2 — account / details */}
            {step === 1 && (
              <section>
                {isTeam ? (
                  <>
                    <h2><FiLock /> Customer account needed</h2>
                    <p className="oc-muted">You're signed in as a WebPoint team member. Sign out and use a customer account to place an order.</p>
                    <div className="oc-actions"><button type="button" className="wp-btn" onClick={() => go(0)}><FiArrowLeft /> Back</button><span /></div>
                  </>
                ) : (
                  <>
                    {!isAuthenticated && (
                      <div className="oc-tabs" role="group" aria-label="Account">
                        <button type="button" aria-pressed={authMode === 'register'} onClick={() => { setAuthMode('register'); setError(''); }}>New customer</button>
                        <button type="button" aria-pressed={authMode === 'login'} onClick={() => { setAuthMode('login'); setError(''); }}>I have an account</button>
                      </div>
                    )}
                    {!isAuthenticated && authMode === 'login' ? (
                      <form onSubmit={handleSignin} className="oc-form">
                        <h2><FiLock /> Sign in to continue</h2>
                        <div className="oc-fields">
                          <Field label="Email"><input className="wp-input" type="email" autoComplete="email" required value={signin.email} onChange={(e) => setSignin((s) => ({ ...s, email: e.target.value }))} /></Field>
                          <Field label="Password"><input className="wp-input" type="password" autoComplete="current-password" required value={signin.password} onChange={(e) => setSignin((s) => ({ ...s, password: e.target.value }))} /></Field>
                        </div>
                        {error && <p className="oc-error">{error}</p>}
                        <div className="oc-actions">
                          <button type="button" className="wp-btn" onClick={() => go(0)}><FiArrowLeft /> Back</button>
                          <button className="wp-btn wp-btn--primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'} <FiArrowRight /></button>
                        </div>
                        <p className="oc-muted"><Link to="/forgot-password">Forgot your password?</Link></p>
                      </form>
                    ) : (
                      <form onSubmit={handleDetails} className="oc-form">
                        <h2><FiUser /> {isAuthenticated ? 'Your contact details' : 'Create your account'}</h2>
                        {isAuthenticated
                          ? <p className="oc-muted" style={{ marginBottom: 14 }}>Signed in as {user.email}</p>
                          : (
                            <div className="oc-switch sc-kind" role="group" aria-label="Account type">
                              <button type="button" aria-pressed={kind === 'business'} onClick={() => setKind('business')}><FiBriefcase /> Business</button>
                              <button type="button" aria-pressed={kind === 'personal'} onClick={() => setKind('personal')}><FiUser /> Individual</button>
                            </div>
                          )}
                        <div className="oc-fields">
                          <Field label="First name *"><input className="wp-input" autoComplete="given-name" required value={acc.first} onChange={set('first')} /></Field>
                          <Field label="Last name *"><input className="wp-input" autoComplete="family-name" required value={acc.last} onChange={set('last')} /></Field>
                          {kind === 'business' && (
                            <Field label="Business name *" wide><input className="wp-input" autoComplete="organization" required value={acc.company} onChange={set('company')} /></Field>
                          )}
                          <Field label="Mobile number *" hint="Our agent will call you on this number."><input className="wp-input" type="tel" autoComplete="tel" placeholder="07X XXX XXXX" required value={acc.phone} onChange={set('phone')} /></Field>
                          {!isAuthenticated && (
                            <>
                              <Field label="Email *"><input className="wp-input" type="email" autoComplete="email" required value={acc.email} onChange={set('email')} /></Field>
                              <Field label="Password *" hint="At least 6 characters — you'll use it to sign in to your dashboard." wide>
                                <input className="wp-input" type="password" autoComplete="new-password" minLength={6} required value={acc.password} onChange={set('password')} />
                              </Field>
                            </>
                          )}
                        </div>
                        {error && <p className="oc-error">{error}</p>}
                        <div className="oc-actions">
                          <button type="button" className="wp-btn" onClick={() => go(0)}><FiArrowLeft /> Back</button>
                          <button className="wp-btn wp-btn--primary" disabled={busy}>{busy ? 'Creating account…' : 'Continue'} <FiArrowRight /></button>
                        </div>
                      </form>
                    )}
                  </>
                )}
              </section>
            )}

            {/* 3 — review */}
            {step === 2 && plan && (
              <section>
                <h2>Review your order</h2>
                <dl className="oc-review">
                  <div><dt>Service</dt><dd>{service.title} · {plan.name}</dd></div>
                  <div><dt>Starting price</dt><dd>{price.main} ({price.alt}) — final quote confirmed by our agent</dd></div>
                  <div><dt>Includes</dt><dd>{plan.features.join(' · ')}</dd></div>
                  {kind === 'business' && acc.company && <div><dt>Business</dt><dd>{acc.company}</dd></div>}
                  <div><dt>Contact</dt><dd>{fullName} · {acc.phone} · {user?.email || acc.email}</dd></div>
                </dl>
                <Field label="Tell us about your project (optional)" wide>
                  <textarea className="wp-input" rows="3" maxLength={1500} placeholder="What you need, deadline, examples you like, best time to call…" value={notes} onChange={(e) => setNotes(e.target.value)} />
                </Field>
                <label className="oc-agree">
                  <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
                  <span>I'd like a WebPoint agent to contact me about this order. Nothing is charged today — I'll get an invoice and confirm the final quote with the agent.</span>
                </label>
                {error && <p className="oc-error">{error}</p>}
                <div className="oc-actions">
                  <button type="button" className="wp-btn" onClick={() => go(1)}><FiArrowLeft /> Back</button>
                  <button className="wp-btn wp-btn--primary" disabled={busy} onClick={submitOrder}>{busy ? 'Placing order…' : 'Submit order'} <FiArrowRight /></button>
                </div>
              </section>
            )}
          </main>

          <aside className="wp-glass oc-summary">
            <h3>Order summary</h3>
            <div className="oc-sum-product" style={{ '--acc': service.color }}>
              <i /><div><b>{service.title}</b><small>{plan ? `${plan.name} plan` : 'Choose a plan'}</small></div>
            </div>
            <div className="oc-sum-line"><span>Starting price</span><b>{price?.main || '—'}</b></div>
            {price && <div className="oc-sum-line"><span>In {plan.currency === 'LKR' ? 'USD' : 'LKR'}</span><b>{price.alt}</b></div>}
            <div className="oc-sum-line"><span>Due today</span><b className="oc-free">{plan?.currency === 'LKR' ? 'LKR 0' : '$0'}</b></div>
            <p className="oc-muted" style={{ margin: 0 }}>{rateLine(fx)}</p>
            <ul className="oc-perks">
              <li><FiFileText /> You get an invoice as soon as you submit</li>
              <li><FiHeadphones /> An agent contacts you to confirm the details</li>
              <li><FiMessageCircle /> Chat with us any time from your dashboard</li>
              <li><FiPhone /> Questions? Call <a href="tel:+94707312180">070-7312180</a></li>
            </ul>
          </aside>
        </div>
      </div>
    </div>
  );
}

function Field({ label, hint, wide, children }) {
  return (
    <label className={`wp-field oc-field ${wide ? 'is-wide' : ''}`}>
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}
