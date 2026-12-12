import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { IoMailOutline, IoShieldCheckmarkOutline } from 'react-icons/io5';
import { useAuth } from '../../../context/AuthContext';
import AuthShell, { Field, PasswordField, SubmitButton, AuthAlert } from '../auth/AuthShell';

const AdminLogin = () => {
  const navigate = useNavigate();
  const { login, logout, error } = useAuth();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState('');

  const handleChange = (e) => { setLocalError(''); setFormData({ ...formData, [e.target.name]: e.target.value }); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setLocalError('');
    const result = await login(formData.email, formData.password, 'admin');
    setLoading(false);
    if (!result.success) return;
    if (result.user.userType === 'admin') return navigate('/admin/dashboard');
    logout(); // the server already refuses non-admins; this is a safety net
    setLocalError('This sign-in is for administrators only.');
  };

  return (
    <AuthShell
      brand={{
        eyebrow: 'Admin console',
        title: <>Run WebPoint from <em>one control room</em></>,
        text: 'Orders, free trials, renewals, customers, projects and messages — everything your team needs in one place.',
        points: ['Start trials and activate subscriptions', 'Approve plan changes and track renewals', 'Manage users, projects and conversations'],
      }}
      badge={<><IoShieldCheckmarkOutline style={{ verticalAlign: '-2px', marginRight: 6 }} />Administrators only</>}
      title="Admin sign in"
      subtitle="Use your WebPoint administrator account to continue."
    >
      <form onSubmit={handleSubmit} className="wpa-form">
        <Field label="Admin email" icon={<IoMailOutline />}>
          <input type="email" name="email" value={formData.email} onChange={handleChange} required placeholder="admin@webpoint.lk" autoComplete="username" />
        </Field>

        <PasswordField
          label="Password" name="password" value={formData.password} onChange={handleChange}
          placeholder="Enter your password" autoComplete="current-password"
          aside={<Link to="/forgot-password">Forgot password?</Link>}
        />

        <AuthAlert>{localError || error}</AuthAlert>

        <SubmitButton loading={loading}>Sign in to admin</SubmitButton>
        <p className="wpa-switch">WebPoint staff? <Link to="/staff/login">Staff sign in</Link> · <Link to="/login">Customer sign in</Link></p>
      </form>
    </AuthShell>
  );
};

export default AdminLogin;
