import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Eye, EyeOff, User, Mail, Phone, Lock, Bus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const schema = yup.object({
  name: yup.string().min(2, 'Name must be at least 2 characters').required('Name is required'),
  email: yup.string().email('Enter a valid email').required('Email is required'),
  phone: yup.string().matches(/^[+]?[0-9]{10,15}$/, 'Enter a valid phone number').required('Phone is required'),
  password: yup.string().min(8, 'Password must be at least 8 characters').matches(/[A-Z]/, 'Must contain an uppercase letter').matches(/[0-9]/, 'Must contain a number').required('Password is required'),
  confirmPassword: yup.string().oneOf([yup.ref('password')], 'Passwords must match').required('Please confirm password'),
  concessionCategory: yup.string(),
});

const Register = () => {
  const { register: authRegister } = useAuth();
  const navigate = useNavigate();
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors }, watch } = useForm({
    resolver: yupResolver(schema),
    defaultValues: { concessionCategory: 'none' },
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const { confirmPassword, ...userData } = data;
      await authRegister(userData);
      toast.success('Account created! Please verify your email.');
      navigate('/dashboard');
    } catch {
    } finally {
      setLoading(false);
    }
  };

  const FieldIcon = ({ icon: Icon }) => (
    <Icon size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#8fa3b1' }} />
  );

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f0f4f8', padding: 24 }}>
      <div style={{ width: '100%', maxWidth: 520, background: '#fff', borderRadius: 20, boxShadow: '0 8px 40px rgba(13,27,42,0.12)', padding: 48 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <Bus size={24} color="#00d4aa" />
            <span style={{ fontSize: 20, fontWeight: 700, fontFamily: 'Space Grotesk, sans-serif', color: '#0d1b2a' }}>BusPass Cloud</span>
          </div>
          <h1 style={{ fontSize: 26, marginBottom: 6 }}>Create your account</h1>
          <p style={{ color: '#5a6a78', fontSize: 14 }}>
            Already have an account? <Link to="/login" style={{ color: '#00d4aa', textDecoration: 'none', fontWeight: 500 }}>Sign in</Link>
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Full Name</label>
              <div style={{ position: 'relative' }}>
                <FieldIcon icon={User} />
                <input {...register('name')} className={`form-control${errors.name ? ' error' : ''}`} style={{ paddingLeft: 40 }} placeholder="Rahul Sharma" />
              </div>
              {errors.name && <p className="form-error">{errors.name.message}</p>}
            </div>

            <div className="form-group">
              <label className="form-label">Email</label>
              <div style={{ position: 'relative' }}>
                <FieldIcon icon={Mail} />
                <input {...register('email')} type="email" className={`form-control${errors.email ? ' error' : ''}`} style={{ paddingLeft: 40 }} placeholder="you@example.com" />
              </div>
              {errors.email && <p className="form-error">{errors.email.message}</p>}
            </div>

            <div className="form-group">
              <label className="form-label">Phone</label>
              <div style={{ position: 'relative' }}>
                <FieldIcon icon={Phone} />
                <input {...register('phone')} className={`form-control${errors.phone ? ' error' : ''}`} style={{ paddingLeft: 40 }} placeholder="+91 9876543210" />
              </div>
              {errors.phone && <p className="form-error">{errors.phone.message}</p>}
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <FieldIcon icon={Lock} />
                <input {...register('password')} type={showPass ? 'text' : 'password'} className={`form-control${errors.password ? ' error' : ''}`} style={{ paddingLeft: 40, paddingRight: 44 }} placeholder="Min. 8 characters" />
                <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#8fa3b1', padding: 0 }}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="form-error">{errors.password.message}</p>}
            </div>

            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <div style={{ position: 'relative' }}>
                <FieldIcon icon={Lock} />
                <input {...register('confirmPassword')} type="password" className={`form-control${errors.confirmPassword ? ' error' : ''}`} style={{ paddingLeft: 40 }} placeholder="Repeat password" />
              </div>
              {errors.confirmPassword && <p className="form-error">{errors.confirmPassword.message}</p>}
            </div>

            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Concession Category <span style={{ color: '#8fa3b1', fontWeight: 400 }}>(optional)</span></label>
              <select {...register('concessionCategory')} className="form-control">
                <option value="none">None — full fare</option>
                <option value="student">Student</option>
                <option value="senior">Senior Citizen (60+)</option>
                <option value="disabled">Person with Disability</option>
                <option value="employee">Government Employee</option>
              </select>
              <p style={{ fontSize: 12, color: '#8fa3b1', marginTop: 4 }}>Concession passes require document verification by admin.</p>
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading} style={{ marginTop: 8 }}>
            {loading ? <><div className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> Creating account...</> : 'Create Account'}
          </button>

          <p style={{ textAlign: 'center', fontSize: 12, color: '#8fa3b1', marginTop: 16 }}>
            By creating an account you agree to our <a href="#" style={{ color: '#00d4aa' }}>Terms of Service</a> and <a href="#" style={{ color: '#00d4aa' }}>Privacy Policy</a>.
          </p>
        </form>
      </div>
    </div>
  );
};

export default Register;
