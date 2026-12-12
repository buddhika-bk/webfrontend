import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { IoMailOutline, IoPeopleOutline } from 'react-icons/io5';
import { useAuth } from '../../../context/AuthContext';
import AuthShell, { Field, PasswordField, SubmitButton, AuthAlert } from '../auth/AuthShell';

// Sign-in for company staff (Project Managers, Supervisors, Developers, Designers…).
// The server only accepts staff accounts here; admins use /admin/login.
const StaffLogin = () => {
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
    const result = await login(formData.email, formData.password, 'staff');
    setLoading(false);
    if (!result.success) return;
    if (result.user.userType === 'staff') return navigate('/admin/dashboard');
    logout();
    setLocalError('This sign-in is for WebPoint staff only.');
  };

  return (
    <AuthShell
      brand={{
        eyebrow: 'Team workspace',
        title: <>Your projects, <em>one workspace</em></>,
        text: 'Sign in to see the work your role covers: customer projects, trials, invoices, agreements and conversations.',
        points: ['Access set by your role', 'Track project progress and deliveries', 'Reply to customers in one inbox'],
      }}
      badge={<><IoPeopleOutline style={{ verticalAlign: '-2px', marginRight: 6 }} />Staff</>}
      title="Staff sign in"
      subtitle="Use the work email and password your admin gave you."
    >
      <form onSubmit={handleSubmit} className="wpa-form">
        <Field label="Work email" icon={<IoMailOutline />}>
          <input type="email" name="email" value={formData.email} onChange={handleChange} required placeholder="name@webpoint.lk" autoComplete="username" />
        </Field>

        <PasswordField
          label="Password" name="password" value={formData.password} onChange={handleChange}
          placeholder="Enter your password" autoComplete="current-password"
          aside={<Link to="/forgot-password">Forgot password?</Link>}
        />

        <AuthAlert>{localError || error}</AuthAlert>

        <SubmitButton loading={loading}>Sign in</SubmitButton>
        <p className="wpa-switch">Not on the team? <Link to="/login">Customer sign in</Link></p>
      </form>
    </AuthShell>
  );
};

export default StaffLogin;
