import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { IoCheckmarkCircle } from 'react-icons/io5';
import { userAPI } from '../../services/api';
import AuthShell, { PasswordField, SubmitButton, AuthAlert, AuthSwitch } from './AuthShell';

const BRAND = {
  eyebrow: 'Account recovery',
  title: <>Set a new <em>strong password</em></>,
  text: 'Choose a password you have not used before to keep your account safe.',
  points: ['Use at least 6 characters', 'Mix letters, numbers & symbols', "Don't reuse old passwords"],
};

const ResetPassword = () => {
  const { token } = useParams();
  const [formData, setFormData] = useState({ password: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => { setError(''); setFormData({ ...formData, [e.target.name]: e.target.value }); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password.length < 6) return setError('Password must be at least 6 characters.');
    if (formData.password !== formData.confirmPassword) return setError('Passwords do not match.');
    setLoading(true);
    try {
      await userAPI.resetPassword(token, formData.password);
      setSubmitted(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <AuthShell brand={BRAND}>
        <div className="wpa-success">
          <span className="wpa-tile" style={{ '--tile': '#30d158' }}><IoCheckmarkCircle /></span>
          <h2>Password updated</h2>
          <p>You can now sign in with your new password.</p>
          <Link to="/login" className="wpa-submit">Go to sign in</Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell brand={BRAND} badge="New password" title="Choose a new password" subtitle="Enter and confirm your new password below.">
      <form onSubmit={handleSubmit} className="wpa-form">
        <PasswordField label="New password" name="password" value={formData.password} onChange={handleChange} placeholder="Min 6 characters" autoComplete="new-password" meter />
        <PasswordField label="Confirm password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} placeholder="Repeat password" autoComplete="new-password" />
        <AuthAlert>{error}</AuthAlert>
        <SubmitButton loading={loading}>Update password</SubmitButton>
        <AuthSwitch text="Remembered it?" to="/login" link="Back to sign in" />
      </form>
    </AuthShell>
  );
};

export default ResetPassword;
