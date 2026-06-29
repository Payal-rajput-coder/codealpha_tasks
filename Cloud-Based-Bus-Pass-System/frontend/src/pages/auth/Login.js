import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Eye, EyeOff, Bus, Mail, Lock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const schema = yup.object({
  email: yup.string().email('Enter a valid email').required('Email is required'),
  password: yup.string().required('Password is required'),
});

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const user = await login(data.email, data.password);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`);
      navigate(user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      // error toast handled by api interceptor
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
      {/* Left panel */}
      <div style={{ background: 'linear-gradient(145deg, #0d1b2a 0%, #0f3460 60%, #16213e 100%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 48, position: 'relative', overflow: 'hidden' }}>
        {/* Decorative circles */}
        <div style={{ position: 'absolute', top: -80, right: -80, width: 300, height: 300, borderRadius: '50%', background: 'rgba(0,212,170,0.07)', border: '1px solid rgba(0,212,170,0.15)' }} />
        <div style={{ position: 'absolute', bottom: -60, left: -60, width: 240, height: 240, borderRadius: '50%', background: 'rgba(0,148,255,0.06)', border: '1px solid rgba(0,148,255,0.12)' }} />

        <div style={{ position: 'relative', textAlign: 'center', maxWidth: 380 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, marginBottom: 40 }}>
            <div style={{ width: 52, height: 52, borderRadius: 14, background: 'rgba(0,212,170,0.15)', border: '1px solid rgba(0,212,170,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Bus size={26} color="#00d4aa" />
            </div>
            <span style={{ fontSize: 26, fontWeight: 700, color: '#fff', fontFamily: 'Space Grotesk, sans-serif' }}>BusPass Cloud</span>
          </div>

          <h2 style={{ color: '#fff', fontSize: 28, marginBottom: 16 }}>Travel smarter, not harder.</h2>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 15, lineHeight: 1.7 }}>
            Your digital bus passes and tickets, always available — secured by encrypted QR codes and cloud storage.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 40 }}>
            {['Encrypted QR code tickets', 'Real-time seat availability', 'Instant booking confirmation'].map((item) => (
              <div key={item} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 20, height: 20, borderRadius: '50%', background: 'rgba(0,212,170,0.2)', border: '1px solid #00d4aa', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#00d4aa' }} />
                </div>
                <span style={{ color: 'rgba(255,255,255,0.65)', fontSize: 14 }}>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 48, background: '#f0f4f8' }}>
        <div style={{ width: '100%', maxWidth: 400 }}>
          <h1 style={{ fontSize: 28, marginBottom: 6 }}>Sign in</h1>
          <p style={{ color: '#5a6a78', marginBottom: 32 }}>
            Don't have an account? <Link to="/register" style={{ color: '#00d4aa', textDecoration: 'none', fontWeight: 500 }}>Create one</Link>
          </p>

          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="form-group">
              <label className="form-label">Email address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#8fa3b1' }} />
                <input
                  {...register('email')}
                  type="email"
                  className={`form-control${errors.email ? ' error' : ''}`}
                  style={{ paddingLeft: 40 }}
                  placeholder="you@example.com"
                  autoComplete="email"
                />
              </div>
              {errors.email && <p className="form-error">{errors.email.message}</p>}
            </div>

            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label className="form-label">Password</label>
                <Link to="/forgot-password" style={{ fontSize: 13, color: '#00d4aa', textDecoration: 'none' }}>Forgot password?</Link>
              </div>
              <div style={{ position: 'relative' }}>
                <Lock size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#8fa3b1' }} />
                <input
                  {...register('password')}
                  type={showPass ? 'text' : 'password'}
                  className={`form-control${errors.password ? ' error' : ''}`}
                  style={{ paddingLeft: 40, paddingRight: 44 }}
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
                <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#8fa3b1', padding: 0 }}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="form-error">{errors.password.message}</p>}
            </div>

            <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading} style={{ marginTop: 8 }}>
              {loading ? <><div className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> Signing in...</> : 'Sign In'}
            </button>
          </form>

          <div style={{ marginTop: 24, padding: 16, background: '#fff', borderRadius: 10, border: '1px solid #dce3ea', fontSize: 13, color: '#5a6a78' }}>
            <strong>Demo credentials:</strong><br />
            User: user@demo.com / Demo@1234<br />
            Admin: admin@demo.com / Admin@1234
          </div>
        </div>
      </div>

      {/* Mobile: stack vertically */}
      <style>{`@media(max-width:768px){div[style*="gridTemplateColumns"]{grid-template-columns:1fr!important}div[style*="0d1b2a"]{display:none!important}}`}</style>
    </div>
  );
};

export default Login;
