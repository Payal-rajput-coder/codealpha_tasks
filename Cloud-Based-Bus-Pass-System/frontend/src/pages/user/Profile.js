import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation } from 'react-query';
import { User, Mail, Phone, Lock, CheckCircle, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [tab, setTab] = useState('profile');

  const { register, handleSubmit } = useForm({ defaultValues: { name: user?.name, phone: user?.phone } });
  const { register: regPass, handleSubmit: handlePass, reset: resetPass } = useForm();

  const profileMutation = useMutation(
    (data) => api.put('/auth/update-profile', data),
    { onSuccess: ({ data }) => { updateUser(data.user); toast.success('Profile updated!'); } }
  );

  const passwordMutation = useMutation(
    (data) => api.put('/auth/change-password', data),
    { onSuccess: () => { toast.success('Password changed!'); resetPass(); } }
  );

  return (
    <div className="container" style={{ paddingTop: 32, paddingBottom: 48, maxWidth: 640 }}>
      <h1 style={{ fontSize: 26, marginBottom: 28 }}>My Profile</h1>

      {/* Avatar card */}
      <div className="card card-body" style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 24 }}>
        <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'linear-gradient(135deg,#00d4aa,#0094ff)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, fontWeight: 700, color: '#fff', flexShrink: 0 }}>
          {user?.name?.[0]?.toUpperCase()}
        </div>
        <div>
          <div style={{ fontSize: 20, fontWeight: 600 }}>{user?.name}</div>
          <div style={{ fontSize: 14, color: '#8fa3b1' }}>{user?.email}</div>
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            {user?.isEmailVerified ? (
              <span className="badge badge-success" style={{ gap: 4 }}><CheckCircle size={11} /> Email Verified</span>
            ) : (
              <span className="badge badge-warning" style={{ gap: 4 }}><AlertCircle size={11} /> Email Unverified</span>
            )}
            <span className="badge badge-info" style={{ textTransform: 'capitalize' }}>{user?.role}</span>
          </div>
        </div>
      </div>

      <div className="tabs">
        {['profile', 'security'].map(t => (
          <button key={t} className={`tab${tab === t ? ' active' : ''}`} onClick={() => setTab(t)}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {tab === 'profile' && (
        <div className="card card-body">
          <h3 style={{ fontSize: 16, marginBottom: 20 }}>Personal Information</h3>
          <form onSubmit={handleSubmit(d => profileMutation.mutate(d))}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <div style={{ position: 'relative' }}>
                <User size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#8fa3b1' }} />
                <input {...register('name')} className="form-control" style={{ paddingLeft: 38 }} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#8fa3b1' }} />
                <input value={user?.email} disabled className="form-control" style={{ paddingLeft: 38, background: '#f8fbff', cursor: 'not-allowed' }} />
              </div>
              <p style={{ fontSize: 12, color: '#8fa3b1', marginTop: 4 }}>Email cannot be changed. Contact support if needed.</p>
            </div>
            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <div style={{ position: 'relative' }}>
                <Phone size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#8fa3b1' }} />
                <input {...register('phone')} className="form-control" style={{ paddingLeft: 38 }} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Concession Category</label>
              <input value={user?.concessionCategory === 'none' ? 'None (Full fare)' : user?.concessionCategory} disabled className="form-control" style={{ background: '#f8fbff', cursor: 'not-allowed', textTransform: 'capitalize' }} />
              <p style={{ fontSize: 12, color: '#8fa3b1', marginTop: 4 }}>Contact admin to change concession category.</p>
            </div>
            <button type="submit" className="btn btn-primary" disabled={profileMutation.isLoading}>
              {profileMutation.isLoading ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      )}

      {tab === 'security' && (
        <div className="card card-body">
          <h3 style={{ fontSize: 16, marginBottom: 20 }}>Change Password</h3>
          <form onSubmit={handlePass(d => passwordMutation.mutate(d))}>
            {[['currentPassword', 'Current Password', 'Enter current password'], ['newPassword', 'New Password', 'Min. 8 characters'], ['confirmNewPassword', 'Confirm New Password', 'Repeat new password']].map(([name, label, ph]) => (
              <div key={name} className="form-group">
                <label className="form-label">{label}</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#8fa3b1' }} />
                  <input {...regPass(name, { required: true })} type="password" className="form-control" style={{ paddingLeft: 38 }} placeholder={ph} />
                </div>
              </div>
            ))}
            <button type="submit" className="btn btn-primary" disabled={passwordMutation.isLoading}>
              {passwordMutation.isLoading ? 'Changing...' : 'Change Password'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
export default Profile;
