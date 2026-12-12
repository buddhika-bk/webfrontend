import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  IoMailOutline, IoPersonOutline, IoCallOutline, IoBusinessOutline, IoStorefrontOutline, IoPeopleOutline,
} from 'react-icons/io5';
import { useAuth } from '../../../context/AuthContext';
import AuthShell, { Field, PasswordField, SubmitButton, AuthAlert, AuthSwitch } from './AuthShell';

const INDUSTRIES = ['Retail / shop', 'Restaurant / café', 'Salon / spa', 'Education / training', 'Pharmacy', 'Hardware',
  'Grocery / supermarket', 'Services', 'Manufacturing', 'Technology', 'Other'];

const Register = () => {
  const navigate = useNavigate();
  const { register, error } = useAuth();
  const [userType, setUserType] = useState('personal');
  const [loading, setLoading] = useState(false);
  const toServices = new URLSearchParams(window.location.search).get('next') === 'services';
  const [localError, setLocalError] = useState('');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    personalDetails: { firstName: '', lastName: '', phoneNumber: '' },
    businessDetails: { companyName: '', contactPerson: '', businessPhone: '', industry: '' },
  });

  const handleChange = (e, section = null) => {
    const { name, value } = e.target;
    setLocalError('');
    if (section) setFormData((prev) => ({ ...prev, [section]: { ...prev[section], [name]: value } }));
    else setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password.length < 6) return setLocalError('Password must be at least 6 characters.');
    if (formData.password !== formData.confirmPassword) return setLocalError('Passwords do not match.');

    setLoading(true);
    const result = await register({
      email: formData.email,
      password: formData.password,
      userType,
      ...(userType === 'personal'
        ? { personalDetails: formData.personalDetails }
        : { businessDetails: formData.businessDetails }),
    });
    setLoading(false);
    if (result.success) navigate(`/${userType === 'personal' ? 'personal' : 'business'}/dashboard${toServices ? '?tab=service-packages' : ''}`);
  };

  const p = formData.personalDetails;
  const b = formData.businessDetails;

  return (
    <AuthShell
      wide
      brand={{
        eyebrow: 'Free account',
        title: <>Start your <em>14-day free trial</em> today</>,
        text: 'Create an account to try Mint POS, RestoMaster, SalonFlow, Webpoint One or Webpoint LMS — no card needed.',
        points: ['Personal or business accounts', 'Full dashboard access from day one', 'Upgrade, change or cancel plans anytime'],
      }}
      badge="Create account"
      title="Join WebPoint Lanka"
      subtitle="It takes less than a minute."
    >
      <div className={`wpa-seg ${userType === 'business' ? 'is-business' : ''}`} role="tablist" aria-label="Account type">
        <span className="wpa-seg-pill" aria-hidden="true" />
        <button type="button" role="tab" aria-selected={userType === 'personal'} className={userType === 'personal' ? 'on' : ''} onClick={() => setUserType('personal')}>
          <IoPersonOutline /> Personal
        </button>
        <button type="button" role="tab" aria-selected={userType === 'business'} className={userType === 'business' ? 'on' : ''} onClick={() => setUserType('business')}>
          <IoBusinessOutline /> Business
        </button>
      </div>

      <form onSubmit={handleSubmit} className="wpa-form">
        <Field label="Email address" icon={<IoMailOutline />}>
          <input type="email" name="email" value={formData.email} onChange={handleChange} required placeholder="you@example.com" autoComplete="email" />
        </Field>

        {userType === 'personal' ? (
          <div className="wpa-fields-anim" key="personal">
            <div className="wpa-row">
              <Field label="First name" icon={<IoPersonOutline />}>
                <input type="text" name="firstName" value={p.firstName} onChange={(e) => handleChange(e, 'personalDetails')} required placeholder="Kasun" autoComplete="given-name" />
              </Field>
              <Field label="Last name" icon={<IoPersonOutline />}>
                <input type="text" name="lastName" value={p.lastName} onChange={(e) => handleChange(e, 'personalDetails')} required placeholder="Perera" autoComplete="family-name" />
              </Field>
            </div>
            <Field label="Mobile number" icon={<IoCallOutline />}>
              <input type="tel" name="phoneNumber" value={p.phoneNumber} onChange={(e) => handleChange(e, 'personalDetails')} placeholder="07X XXX XXXX" autoComplete="tel" />
            </Field>
          </div>
        ) : (
          <div className="wpa-fields-anim" key="business">
            <div className="wpa-row">
              <Field label="Company name" icon={<IoBusinessOutline />}>
                <input type="text" name="companyName" value={b.companyName} onChange={(e) => handleChange(e, 'businessDetails')} required placeholder="Your Company (Pvt) Ltd" autoComplete="organization" />
              </Field>
              <Field label="Contact person" icon={<IoPeopleOutline />}>
                <input type="text" name="contactPerson" value={b.contactPerson} onChange={(e) => handleChange(e, 'businessDetails')} required placeholder="Full name" autoComplete="name" />
              </Field>
            </div>
            <div className="wpa-row">
              <Field label="Business phone" icon={<IoCallOutline />}>
                <input type="tel" name="businessPhone" value={b.businessPhone} onChange={(e) => handleChange(e, 'businessDetails')} placeholder="07X XXX XXXX" autoComplete="tel" />
              </Field>
              <Field label="Industry" icon={<IoStorefrontOutline />}>
                <select name="industry" value={b.industry} onChange={(e) => handleChange(e, 'businessDetails')}>
                  <option value="">Select industry</option>
                  {INDUSTRIES.map((i) => <option key={i} value={i}>{i}</option>)}
                </select>
              </Field>
            </div>
          </div>
        )}

        <div className="wpa-row">
          <PasswordField label="Password" name="password" value={formData.password} onChange={handleChange} placeholder="Min 6 characters" autoComplete="new-password" meter />
          <PasswordField label="Confirm password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} placeholder="Repeat password" autoComplete="new-password" />
        </div>

        <AuthAlert>{localError || error}</AuthAlert>

        <SubmitButton loading={loading}>Create account</SubmitButton>
        <AuthSwitch text="Already have an account?" to={toServices ? '/login?next=services' : '/login'} link="Sign in" />
      </form>
    </AuthShell>
  );
};

export default Register;
