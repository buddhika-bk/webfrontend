import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { IoMailOutline, IoMailOpenOutline } from 'react-icons/io5';
import { userAPI } from '../../services/api';
import AuthShell, { Field, SubmitButton, AuthAlert, AuthSwitch } from './AuthShell';

const BRAND = {
  eyebrow: 'Account recovery',
  title: <>Let's get you <em>back in</em></>,
  text: "We'll email you a secure link to reset your password.",
  points: ['Secure password reset link', 'Link expires in 1 hour for safety', "Check your spam folder if it doesn't arrive"],
};

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await userAPI.forgotPassword(email);
      setSubmitted(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send reset email');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <AuthShell brand={BRAND}>
        <div className="wpa-success">
          <span className="wpa-tile" style={{ '--tile': '#0a84ff' }}><IoMailOpenOutline /></span>
          <h2>Check your inbox</h2>
          <p>We sent a reset link to <strong>{email}</strong>.<br />Follow the link in the email to set a new password.</p>
          <Link to="/login" className="wpa-submit">Back to sign in</Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell brand={BRAND} badge="Forgot password" title="Reset your password" subtitle="Enter your email and we'll send you a reset link.">
      <form onSubmit={handleSubmit} className="wpa-form">
        <Field label="Email address" icon={<IoMailOutline />}>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" autoComplete="email" />
        </Field>
        <AuthAlert>{error}</AuthAlert>
        <SubmitButton loading={loading}>Send reset link</SubmitButton>
        <AuthSwitch text="Remembered it?" to="/login" link="Back to sign in" />
      </form>
    </AuthShell>
  );
};

export default ForgotPassword;
