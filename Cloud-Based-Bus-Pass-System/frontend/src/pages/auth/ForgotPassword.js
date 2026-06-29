import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { Mail, ArrowLeft } from 'lucide-react';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
    } catch {} finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f0f4f8', padding: 24 }}>
      <div style={{ width: '100%', maxWidth: 400, background: '#fff', borderRadius: 20, boxShadow: '0 8px 40px rgba(13,27,42,0.12)', padding: 48 }}>
        {sent ? (
          <div style={{ textAlign: 'center' }}>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(0,212,170,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
              <Mail size={28} color="#00d4aa" />
            </div>
            <h2 style={{ marginBottom: 12 }}>Check your inbox</h2>
            <p style={{ color: '#5a6a78', lineHeight: 1.6 }}>We've sent a password reset link to <strong>{email}</strong>. Check your spam folder if you don't see it.</p>
            <Link to="/login" className="btn btn-primary btn-full" style={{ marginTop: 24 }}>Back to Sign In</Link>
          </div>
        ) : (
          <>
            <Link to="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#8fa3b1', fontSize: 13, textDecoration: 'none', marginBottom: 24 }}><ArrowLeft size={15} /> Back to login</Link>
            <h1 style={{ fontSize: 26, marginBottom: 8 }}>Forgot password?</h1>
            <p style={{ color: '#5a6a78', marginBottom: 28 }}>Enter your email and we'll send you a reset link.</p>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Email address</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#8fa3b1' }} />
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="form-control" style={{ paddingLeft: 40 }} placeholder="you@example.com" required />
                </div>
              </div>
              <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}>
                {loading ? 'Sending...' : 'Send Reset Link'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
export default ForgotPassword;
