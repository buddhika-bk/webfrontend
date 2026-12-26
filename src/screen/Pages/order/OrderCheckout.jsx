import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  FiArrowLeft,
  FiArrowRight,
  FiBriefcase,
  FiCheck,
  FiCheckCircle,
  FiClock,
  FiGift,
  FiLock,
  FiShield,
  FiUser,
} from 'react-icons/fi';
import { GlassBackdrop } from '../../../components/glass/Glass';
import { useAuth } from '../../../context/AuthContext';
import { ordersAPI, getDashboardRoute } from '../../services/api';
import SystemLogo from '../../../components/SystemLogo';
import './OrderCheckout.css';
import UsdHint from '../../../components/UsdHint';

const STEPS = ['System & plan', 'Your details', 'Review'];
const INDUSTRIES = ['Retail store', 'Supermarket', 'Restaurant / café', 'Bar & grill', 'Salon / beauty', 'Pharmacy', 'Hardware', 'Education / institute', 'Manufacturing', 'Services', 'Other'];
const lkr = (n) => `LKR ${Number(n).toLocaleString('en-LK')}`;

export default function OrderCheckout() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, login, register } = useAuth();

  const [catalog, setCatalog] = useState(null);
  const [trialDays, setTrialDays] = useState(14);
  const [loadError, setLoadError] = useState('');
  const [step, setStep] = useState(0);
  const [productKey, setProductKey] = useState(params.get('product') || '');
  const [planName, setPlanName] = useState(params.get('plan') || '');
  const [billing, setBilling] = useState(params.get('billing') === 'annual' ? 'annual' : 'monthly');

  const [authMode, setAuthMode] = useState('register'); // register | login
  const [account, setAccount] = useState({ name: '', email: '', phone: '', password: '' });
  const [signin, setSignin] = useState({ email: '', password: '' });
  const [biz, setBiz] = useState({
    companyName: '',
    industry: '',
    businessPhone: '',
    registrationNumber: '',
    website: '',
    outlets: 1,
    staffCount: '',
    street: '',
    city: '',
  });
  const [notes, setNotes] = useState('');
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(null);

  // load the product catalog from the backend (prices are always set server-side)
  useEffect(() => {
    ordersAPI
      .catalog()
      .then((r) => {
        setCatalog(r.data.products);
        setTrialDays(r.data.trialDays || 14);
      })
      .catch(() => setLoadError('We could not load our systems right now. Please refresh, or contact us on WhatsApp.'));
  }, []);

  // prefill from the signed-in account
  useEffect(() => {
    if (!user) return;
    const bd = user.businessDetails || {};
    const pd = user.personalDetails || {};
    setAccount((a) => ({
      ...a,
      name: a.name || bd.contactPerson || [pd.firstName, pd.lastName].filter(Boolean).join(' '),
      email: user.email,
      phone: a.phone || bd.businessPhone || pd.phoneNumber || '',
    }));
    setBiz((b) => ({
      ...b,
      companyName: b.companyName || bd.companyName || '',
      industry: b.industry || bd.industry || '',
      businessPhone: b.businessPhone || bd.businessPhone || '',
      registrationNumber: b.registrationNumber || bd.companyRegistrationNumber || '',
      website: b.website || bd.website || '',
      staffCount: b.staffCount || bd.numberOfEmployees || '',
      street: b.street || bd.businessAddress?.street || '',
      city: b.city || bd.businessAddress?.city || '',
    }));
  }, [user]);

  const product = useMemo(() => catalog?.find((p) => p.key === productKey) || null, [catalog, productKey]);
  const plan = useMemo(() => product?.plans.find((p) => p.name === planName) || null, [product, planName]);
  const hasAnnual = product?.plans.some((p) => p.annual);
  const price = plan ? (billing === 'annual' ? plan.annual : plan.monthly) : null;

  // keep plan / billing valid when the product changes
  useEffect(() => {
    if (!product) return;
    if (!product.plans.some((p) => p.name === planName)) {
      setPlanName((product.plans.find((p) => p.featured) || product.plans[0]).name);
    }
    if (!product.plans.some((p) => p.annual) && billing === 'annual') setBilling('monthly');
  }, [product]); // eslint-disable-line react-hooks/exhaustive-deps

  const go = (n) => {
    setError('');
    setStep(n);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const setB = (k) => (e) => setBiz((b) => ({ ...b, [k]: e.target.value }));
  const setA = (k) => (e) => setAccount((a) => ({ ...a, [k]: e.target.value }));

  async function handleSignin(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const r = await login(signin.email.trim(), signin.password);
    setBusy(false);
    if (!r.success) setError(r.error);
  }

  async function handleDetails(e) {
    e.preventDefault();
    setError('');
    if (!biz.companyName.trim()) return setError('Please enter your business name.');
    if (!account.name.trim() || !account.phone.trim()) return setError('Please enter your name and phone number.');

    if (!isAuthenticated) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(account.email.trim())) return setError('Please enter a valid email address.');
      if (account.password.length < 6) return setError('Your password needs at least 6 characters.');
      setBusy(true);
      const r = await register({
        email: account.email.trim(),
        password: account.password,
        userType: 'business',
        businessDetails: {
          companyName: biz.companyName.trim(),
          contactPerson: account.name.trim(),
          businessPhone: biz.businessPhone.trim() || account.phone.trim(),
          industry: biz.industry,
          companyRegistrationNumber: biz.registrationNumber.trim(),
          website: biz.website.trim(),
          numberOfEmployees: Number(biz.staffCount) || undefined,
          businessAddress: { street: biz.street.trim(), city: biz.city.trim(), country: 'Sri Lanka' },
        },
      });
      setBusy(false);
      if (!r.success) {
        return setError(
          /exists/i.test(r.error) ? 'An account with this email already exists. Please sign in instead.' : r.error
        );
      }
    }
    go(2);
  }

  async function submitOrder() {
    if (!agree) return setError('Please confirm the trial terms to continue.');
    setBusy(true);
    setError('');
    try {
      const r = await ordersAPI.create({
        product: product.key,
        plan: plan.name,
        billingCycle: billing,
        contact: { name: account.name.trim(), phone: account.phone.trim() },
        business: {
          companyName: biz.companyName.trim(),
          industry: biz.industry,
          businessPhone: biz.businessPhone.trim(),
          registrationNumber: biz.registrationNumber.trim(),
          website: biz.website.trim(),
          outlets: Number(biz.outlets) || 1,
          staffCount: Number(biz.staffCount) || undefined,
          address: { street: biz.street.trim(), city: biz.city.trim(), country: 'Sri Lanka' },
        },
        notes: notes.trim(),
      });
      setDone(r.data.order);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err.response?.data?.message || 'Could not place your order. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  // ── success ──
  if (done) {
    return (
      <div className="wp oc">
        <GlassBackdrop />
        <div className="oc-wrap">
          <div className="wp-glass wp-glass--lg oc-success">
            <span className="oc-success-icon">
              <FiCheckCircle />
            </span>
            <span className="wp-eyebrow">
              <i />
              Order {done.orderNo}
            </span>
            <h1>Your {trialDays}-day free trial is on its way.</h1>
            <p className="wp-lead">
              Thanks, {done.contact.name.split(' ')[0]}! We received your order for <b>{done.product.name}</b> ·{' '}
              {done.plan.name}. Our team is setting up your trial and will send your sign-in details to{' '}
              <b>{done.contact.email}</b>. You can follow every step in your dashboard.
            </p>
            <ol className="oc-next">
              <li>
                <b>Order received</b>
                <span>Just now</span>
              </li>
              <li>
                <b>Trial set up by WebPoint</b>
                <span>Usually within one business day</span>
              </li>
              <li>
                <b>{trialDays} days free</b>
                <span>No payment until you choose to continue</span>
              </li>
            </ol>
            <div className="wp-hero-actions" style={{ justifyContent: 'center' }}>
              <button className="wp-btn wp-btn--primary" onClick={() => navigate(`${getDashboardRoute()}?tab=orders`)}>
                Go to my dashboard <FiArrowRight />
              </button>
              <Link className="wp-btn" to="/service">
                Explore more systems
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="wp oc">
      <GlassBackdrop />
      <div className="oc-wrap">
        <header className="oc-head">
          <span className="wp-eyebrow">
            <i />
            {trialDays}-day free trial · no payment today
          </span>
          <h1 className="wp-h2">
            Start your <span className="wp-grad">free trial</span>
          </h1>
          <ol className="oc-steps" aria-label="Checkout steps">
            {STEPS.map((s, i) => (
              <li key={s} className={i === step ? 'is-current' : i < step ? 'is-done' : ''}>
                <span>{i < step ? <FiCheck /> : i + 1}</span>
                {s}
              </li>
            ))}
          </ol>
        </header>

        {loadError && <p className="oc-error">{loadError}</p>}

        <div className="oc-grid">
          <main className="wp-glass wp-glass--lg oc-card">
            {/* STEP 1 — system & plan */}
            {step === 0 && (
              <section>
                <h2>Choose your system</h2>
                {!catalog && !loadError && <p className="oc-muted">Loading systems…</p>}
                <div className="oc-products">
                  {catalog?.map((p) => (
                    <button
                      key={p.key}
                      type="button"
                      className={`oc-product ${p.key === productKey ? 'is-on' : ''}`}
                      style={{ '--acc': p.accent }}
                      onClick={() => setProductKey(p.key)}
                      aria-pressed={p.key === productKey}
                    >
                      <SystemLogo id={p.key} size={38} />
                      <b>{p.name}</b>
                      <small>{p.tagline}</small>
                    </button>
                  ))}
                </div>

                {product && (
                  <>
                    <div className="oc-row">
                      <h2>Choose a plan</h2>
                      {hasAnnual && (
                        <div className="oc-switch" role="group" aria-label="Billing period">
                          {['monthly', 'annual'].map((b) => (
                            <button key={b} type="button" aria-pressed={billing === b} onClick={() => setBilling(b)}>
                              {b === 'monthly' ? 'Monthly' : 'Annual'}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="oc-plans">
                      {product.plans.map((p) => {
                        const amount = billing === 'annual' ? p.annual : p.monthly;
                        return (
                          <button
                            key={p.name}
                            type="button"
                            className={`oc-plan ${p.name === planName ? 'is-on' : ''}`}
                            onClick={() => setPlanName(p.name)}
                            aria-pressed={p.name === planName}
                            disabled={!amount}
                          >
                            {p.featured && product.plans.length > 1 && <em>Popular</em>}
                            <b>{p.name}</b>
                            <strong>{amount ? lkr(amount) : '—'}</strong>
                            <small>{amount ? <>per {billing === 'annual' ? 'year' : 'month'} after the trial<UsdHint inline lkr={amount} /></> : 'Monthly only'}</small>
                            <span>{p.summary}</span>
                          </button>
                        );
                      })}
                    </div>
                    <p className="oc-muted">
                      Want the full feature list?{' '}
                      <Link to={product.path}>See the {product.name} page</Link>.
                    </p>
                  </>
                )}

                <div className="oc-actions">
                  <span />
                  <button className="wp-btn wp-btn--primary" disabled={!plan || !price} onClick={() => go(1)}>
                    Continue <FiArrowRight />
                  </button>
                </div>
              </section>
            )}

            {/* STEP 2 — account + business details */}
            {step === 1 && (
              <section>
                {!isAuthenticated && (
                  <div className="oc-tabs" role="group" aria-label="Account">
                    <button type="button" aria-pressed={authMode === 'register'} onClick={() => setAuthMode('register')}>
                      New customer
                    </button>
                    <button type="button" aria-pressed={authMode === 'login'} onClick={() => setAuthMode('login')}>
                      I have an account
                    </button>
                  </div>
                )}

                {!isAuthenticated && authMode === 'login' ? (
                  <form onSubmit={handleSignin} className="oc-form">
                    <h2>
                      <FiLock /> Sign in to continue
                    </h2>
                    <div className="oc-fields">
                      <Field label="Email">
                        <input className="wp-input" type="email" autoComplete="email" required value={signin.email} onChange={(e) => setSignin((s) => ({ ...s, email: e.target.value }))} />
                      </Field>
                      <Field label="Password">
                        <input className="wp-input" type="password" autoComplete="current-password" required value={signin.password} onChange={(e) => setSignin((s) => ({ ...s, password: e.target.value }))} />
                      </Field>
                    </div>
                    {error && <p className="oc-error">{error}</p>}
                    <div className="oc-actions">
                      <button type="button" className="wp-btn" onClick={() => go(0)}>
                        <FiArrowLeft /> Back
                      </button>
                      <button className="wp-btn wp-btn--primary" disabled={busy}>
                        {busy ? 'Signing in…' : 'Sign in'} <FiArrowRight />
                      </button>
                    </div>
                    <p className="oc-muted">
                      <Link to="/forgot-password">Forgot your password?</Link>
                    </p>
                  </form>
                ) : (
                  <form onSubmit={handleDetails} className="oc-form">
                    <h2>
                      <FiUser /> {isAuthenticated ? 'Your contact details' : 'Create your account'}
                    </h2>
                    {isAuthenticated && <p className="oc-muted">Signed in as {user.email}</p>}
                    <div className="oc-fields">
                      <Field label="Your name *">
                        <input className="wp-input" autoComplete="name" required value={account.name} onChange={setA('name')} />
                      </Field>
                      <Field label="Mobile number *">
                        <input className="wp-input" type="tel" autoComplete="tel" placeholder="07X XXX XXXX" required value={account.phone} onChange={setA('phone')} />
                      </Field>
                      {!isAuthenticated && (
                        <>
                          <Field label="Email *">
                            <input className="wp-input" type="email" autoComplete="email" required value={account.email} onChange={setA('email')} />
                          </Field>
                          <Field label="Password *" hint="At least 6 characters — you’ll use this to sign in to your dashboard.">
                            <input className="wp-input" type="password" autoComplete="new-password" minLength={6} required value={account.password} onChange={setA('password')} />
                          </Field>
                        </>
                      )}
                    </div>

                    <h2>
                      <FiBriefcase /> Your business
                    </h2>
                    <div className="oc-fields">
                      <Field label="Business name *" wide>
                        <input className="wp-input" autoComplete="organization" required value={biz.companyName} onChange={setB('companyName')} />
                      </Field>
                      <Field label="Industry">
                        <select className="wp-input" value={biz.industry} onChange={setB('industry')}>
                          <option value="">Select…</option>
                          {INDUSTRIES.map((x) => (
                            <option key={x}>{x}</option>
                          ))}
                        </select>
                      </Field>
                      <Field label="Business phone">
                        <input className="wp-input" type="tel" value={biz.businessPhone} onChange={setB('businessPhone')} />
                      </Field>
                      <Field label="Outlets / branches">
                        <input className="wp-input" type="number" min="1" value={biz.outlets} onChange={setB('outlets')} />
                      </Field>
                      <Field label="Staff who will use it">
                        <input className="wp-input" type="number" min="1" value={biz.staffCount} onChange={setB('staffCount')} />
                      </Field>
                      <Field label="Street address">
                        <input className="wp-input" autoComplete="street-address" value={biz.street} onChange={setB('street')} />
                      </Field>
                      <Field label="City">
                        <input className="wp-input" autoComplete="address-level2" value={biz.city} onChange={setB('city')} />
                      </Field>
                      <Field label="Business registration no.">
                        <input className="wp-input" value={biz.registrationNumber} onChange={setB('registrationNumber')} />
                      </Field>
                      <Field label="Website">
                        <input className="wp-input" type="url" placeholder="https://" value={biz.website} onChange={setB('website')} />
                      </Field>
                    </div>
                    {error && <p className="oc-error">{error}</p>}
                    <div className="oc-actions">
                      <button type="button" className="wp-btn" onClick={() => go(0)}>
                        <FiArrowLeft /> Back
                      </button>
                      <button className="wp-btn wp-btn--primary" disabled={busy}>
                        {busy ? 'Creating account…' : 'Continue'} <FiArrowRight />
                      </button>
                    </div>
                  </form>
                )}
              </section>
            )}

            {/* STEP 3 — review */}
            {step === 2 && product && plan && (
              <section>
                <h2>Review your order</h2>
                <dl className="oc-review">
                  <div>
                    <dt>System</dt>
                    <dd>
                      {product.name} · {plan.name}
                    </dd>
                  </div>
                  <div>
                    <dt>After the trial</dt>
                    <dd>
                      {lkr(price)} / {billing === 'annual' ? 'year' : 'month'}
                      <UsdHint inline lkr={price} />
                    </dd>
                  </div>
                  <div>
                    <dt>Business</dt>
                    <dd>
                      {biz.companyName}
                      {biz.industry && ` · ${biz.industry}`}
                      {biz.city && ` · ${biz.city}`}
                    </dd>
                  </div>
                  <div>
                    <dt>Contact</dt>
                    <dd>
                      {account.name} · {account.phone} · {user?.email || account.email}
                    </dd>
                  </div>
                </dl>
                <Field label="Anything we should know? (optional)" wide>
                  <textarea className="wp-input" rows="3" maxLength={1000} placeholder="Best time to call, devices you use, data to import…" value={notes} onChange={(e) => setNotes(e.target.value)} />
                </Field>
                <label className="oc-agree">
                  <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
                  <span>
                    I understand the {trialDays}-day trial is free, starts when WebPoint activates my access, and that I’ll
                    only pay if I choose to continue.
                  </span>
                </label>
                {error && <p className="oc-error">{error}</p>}
                <div className="oc-actions">
                  <button type="button" className="wp-btn" onClick={() => go(1)}>
                    <FiArrowLeft /> Back
                  </button>
                  <button className="wp-btn wp-btn--primary" disabled={busy} onClick={submitOrder}>
                    {busy ? 'Placing order…' : `Start my ${trialDays}-day free trial`} <FiArrowRight />
                  </button>
                </div>
              </section>
            )}
          </main>

          {/* summary */}
          <aside className="wp-glass oc-summary">
            <h3>Order summary</h3>
            {product ? (
              <>
                <div className="oc-sum-product" style={{ '--acc': product.accent }}>
                  <SystemLogo id={product.key} size={42} />
                  <div>
                    <b>{product.name}</b>
                    <small>{plan ? `${plan.name} plan` : 'Choose a plan'}</small>
                  </div>
                </div>
                <div className="oc-sum-line">
                  <span>Today</span>
                  <b className="oc-free">LKR 0</b>
                </div>
                <div className="oc-sum-line">
                  <span>Free trial</span>
                  <b>{trialDays} days</b>
                </div>
                {price && (
                  <div className="oc-sum-line">
                    <span>Then</span>
                    <b>
                      {lkr(price)} / {billing === 'annual' ? 'yr' : 'mo'}
                    </b>
                  </div>
                )}
                {price && (
                  <div className="oc-sum-line">
                    <span>In US dollars</span>
                    <b><UsdHint lkr={price} per={billing === 'annual' ? 'yr' : 'mo'} style={{ display: 'inline', margin: 0, fontSize: 'inherit', opacity: 1 }} /></b>
                  </div>
                )}
              </>
            ) : (
              <p className="oc-muted">Pick a system to see your summary.</p>
            )}
            <ul className="oc-perks">
              <li>
                <FiGift /> {trialDays} days free, full features of your plan
              </li>
              <li>
                <FiClock /> Set up by our team, usually within a day
              </li>
              <li>
                <FiShield /> No card needed — pay only if you continue
              </li>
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
