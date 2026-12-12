import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { IoMailOutline } from 'react-icons/io5';
import { useAuth } from '../../../context/AuthContext';
import AuthShell, { Field, PasswordField, SubmitButton, AuthAlert, AuthSwitch } from './AuthShell';

const HOME = { personal: '/personal/dashboard', business: '/business/dashboard', admin: '/admin/dashboard', staff: '/admin/dashboard' };

const Login = () => {
  const navigate = useNavigate();
  const { login, error } = useAuth();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const next = new URLSearchParams(window.location.search).get('next');

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const result = await login(formData.email, formData.password);
    setLoading(false);
    if (!result.success) return;
    // Came from a "Start your project" / "Choose plan" button: go straight to the dashboard's Services tab
    const t = result.user.userType;
    if (next === 'services' && (t === 'personal' || t === 'business')) navigate(`/${t}/dashboard?tab=service-packages`);
    else navigate(HOME[t] || '/home');
  };

  return (
    <AuthShell
      brand={{
        eyebrow: 'Customer portal',
        title: <>Welcome back to <em>WebPoint</em></>,
        text: 'Sign in to manage your systems, free trials, renewals and projects — all from one dashboard.',
        points: ['Track trials, renewals and plan upgrades', 'Message our team and follow project progress', 'Secure access for personal & business accounts'],
      }}
      badge="Welcome back"
      title="Sign in to your account"
      subtitle="Enter your email and password to continue."
    >
      <form onSubmit={handleSubmit} className="wpa-form">
        <Field label="Email address" icon={<IoMailOutline />}>
          <input type="email" name="email" value={formData.email} onChange={handleChange} required placeholder="you@example.com" autoComplete="email" />
        </Field>

        <PasswordField
          label="Password" name="password" value={formData.password} onChange={handleChange}
          placeholder="Enter your password" autoComplete="current-password"
          aside={<Link to="/forgot-password">Forgot password?</Link>}
        />

        <AuthAlert>{error}</AuthAlert>

        <SubmitButton loading={loading}>Sign in</SubmitButton>

        <div className="wpa-divider">New to WebPoint?</div>
        <AuthSwitch text="Don't have an account?" to={next === 'services' ? '/register?next=services' : '/register'} link="Create one free" />
      </form>
    </AuthShell>
  );
};

export default Login;
