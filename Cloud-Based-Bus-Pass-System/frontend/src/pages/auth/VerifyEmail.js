import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../utils/api';
import { CheckCircle, XCircle, Bus } from 'lucide-react';

const VerifyEmail = () => {
  const { token } = useParams();
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    api.get(`/auth/verify-email/${token}`)
      .then(() => setStatus('success'))
      .catch(() => setStatus('error'));
  }, [token]);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f0f4f8', padding: 24 }}>
      <div style={{ textAlign: 'center', background: '#fff', borderRadius: 20, padding: 48, maxWidth: 400, boxShadow: '0 8px 40px rgba(13,27,42,0.12)' }}>
        {status === 'loading' && <div className="spinner" style={{ margin: '0 auto 20px' }} />}
        {status === 'success' && (
          <>
            <CheckCircle size={56} color="#00d4aa" style={{ margin: '0 auto 20px' }} />
            <h2 style={{ marginBottom: 12 }}>Email Verified!</h2>
            <p style={{ color: '#5a6a78', marginBottom: 24 }}>Your email has been verified. You can now access all features.</p>
            <Link to="/dashboard" className="btn btn-primary btn-full">Go to Dashboard</Link>
          </>
        )}
        {status === 'error' && (
          <>
            <XCircle size={56} color="#e74c3c" style={{ margin: '0 auto 20px' }} />
            <h2 style={{ marginBottom: 12 }}>Verification Failed</h2>
            <p style={{ color: '#5a6a78', marginBottom: 24 }}>The link may have expired or already been used.</p>
            <Link to="/login" className="btn btn-primary btn-full">Back to Login</Link>
          </>
        )}
      </div>
    </div>
  );
};
export default VerifyEmail;
