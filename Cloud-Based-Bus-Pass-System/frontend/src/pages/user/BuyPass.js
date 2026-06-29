import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from 'react-query';
import { ArrowLeft, Check } from 'lucide-react';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const PASS_TYPES = [
  { key: 'daily', label: 'Daily', days: 1, icon: '📅' },
  { key: 'weekly', label: 'Weekly', days: 7, icon: '📆' },
  { key: 'monthly', label: 'Monthly', days: 30, icon: '🗓️', popular: true },
  { key: 'quarterly', label: 'Quarterly', days: 90, icon: '📊' },
  { key: 'yearly', label: 'Annual', days: 365, icon: '🎫' },
];

const BuyPass = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [selectedRoute, setSelectedRoute] = useState('');
  const [selectedType, setSelectedType] = useState('monthly');
  const [concession, setConcession] = useState(user?.concessionCategory || 'none');
  const [loading, setLoading] = useState(false);

  const { data: routes } = useQuery('routes', () => api.get('/routes').then(r => r.data));

  const route = routes?.routes?.find(r => r._id === selectedRoute);
  const passTypeConfig = route?.passTypes?.find(pt => pt.type === selectedType);
  const price = passTypeConfig?.price || 0;

  const handleBuy = async () => {
    if (!selectedRoute) { toast.error('Please select a route'); return; }
    setLoading(true);
    try {
      const { data: passData } = await api.post('/passes', { routeId: selectedRoute, passType: selectedType, concessionCategory: concession });
      const pass = passData.pass;

      if (pass.status === 'pending_approval') {
        toast.success('Pass submitted for admin approval.');
        navigate('/passes');
        return;
      }

      const { data: orderData } = await api.post('/payments/razorpay/create-order', {
        amount: pass.amount, referenceType: 'pass', referenceId: pass._id,
      });

      const options = {
        key: orderData.key,
        amount: orderData.order.amount,
        currency: 'INR',
        name: 'BusPass Cloud',
        description: `${selectedType} pass — ${route?.name}`,
        order_id: orderData.order.id,
        prefill: { name: user.name, email: user.email, contact: user.phone },
        theme: { color: '#00d4aa' },
        handler: async (response) => {
          await api.post('/payments/razorpay/verify', {
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          });
          await api.put(`/passes/${pass._id}/activate`, {
            paymentId: response.razorpay_payment_id,
            paymentOrderId: response.razorpay_order_id,
          });
          toast.success('Pass activated! Check your email for the QR code.');
          navigate(`/passes/${pass._id}`);
        },
        modal: { ondismiss: () => toast.error('Payment cancelled') },
      };

      if (window.Razorpay) { new window.Razorpay(options).open(); }
    } catch {} finally { setLoading(false); }
  };

  return (
    <div className="container" style={{ paddingTop: 32, paddingBottom: 48, maxWidth: 760 }}>
      <button onClick={() => navigate(-1)} className="btn btn-ghost btn-sm" style={{ marginBottom: 20, gap: 6 }}><ArrowLeft size={16} /> Back</button>
      <h1 style={{ fontSize: 26, marginBottom: 4 }}>Buy a Bus Pass</h1>
      <p style={{ color: '#5a6a78', marginBottom: 32 }}>Get unlimited rides on your regular route</p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 24 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Route selection */}
          <div className="card card-body">
            <h3 style={{ fontSize: 16, marginBottom: 16 }}>1. Select Route</h3>
            <select value={selectedRoute} onChange={e => setSelectedRoute(e.target.value)} className="form-control">
              <option value="">Choose a route...</option>
              {routes?.routes?.map(r => (
                <option key={r._id} value={r._id}>{r.routeNumber} — {r.origin.name} → {r.destination.name}</option>
              ))}
            </select>
          </div>

          {/* Pass type */}
          <div className="card card-body">
            <h3 style={{ fontSize: 16, marginBottom: 16 }}>2. Select Pass Type</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
              {PASS_TYPES.map(({ key, label, days, icon, popular }) => {
                const cfg = route?.passTypes?.find(pt => pt.type === key);
                return (
                  <div key={key} onClick={() => setSelectedType(key)}
                    style={{ border: `2px solid ${selectedType === key ? '#00d4aa' : '#dce3ea'}`, borderRadius: 12, padding: '16px 12px', textAlign: 'center', cursor: 'pointer', background: selectedType === key ? 'rgba(0,212,170,0.05)' : '#fff', position: 'relative', transition: 'all 0.15s' }}
                  >
                    {popular && <div style={{ position: 'absolute', top: -10, left: '50%', transform: 'translateX(-50%)', background: 'linear-gradient(135deg, #00d4aa, #0094ff)', color: '#fff', fontSize: 10, fontWeight: 700, padding: '2px 10px', borderRadius: 10 }}>POPULAR</div>}
                    <div style={{ fontSize: 24, marginBottom: 6 }}>{icon}</div>
                    <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 2 }}>{label}</div>
                    <div style={{ fontSize: 12, color: '#8fa3b1' }}>{days} day{days > 1 ? 's' : ''}</div>
                    {cfg && <div style={{ fontSize: 16, fontWeight: 700, color: '#00d4aa', marginTop: 8 }}>₹{cfg.price}</div>}
                    {!cfg && route && <div style={{ fontSize: 12, color: '#dce3ea', marginTop: 8 }}>N/A</div>}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Concession */}
          <div className="card card-body">
            <h3 style={{ fontSize: 16, marginBottom: 16 }}>3. Concession Category</h3>
            <select value={concession} onChange={e => setConcession(e.target.value)} className="form-control">
              <option value="none">None (Full fare)</option>
              <option value="student">Student (50% discount)</option>
              <option value="senior">Senior Citizen (50% discount)</option>
              <option value="disabled">Person with Disability (75% discount)</option>
              <option value="employee">Government Employee (25% discount)</option>
            </select>
            {concession !== 'none' && (
              <p style={{ fontSize: 13, color: '#8fa3b1', marginTop: 10 }}>⚠️ Concession passes require document verification and admin approval before activation.</p>
            )}
          </div>
        </div>

        {/* Summary */}
        <div style={{ position: 'sticky', top: 90, height: 'fit-content' }}>
          <div className="card card-body">
            <h3 style={{ fontSize: 16, marginBottom: 20 }}>Summary</h3>
            {route ? (
              <>
                <div style={{ background: '#f8fbff', borderRadius: 10, padding: 14, marginBottom: 16 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#0d1b2a' }}>{route.name}</div>
                  <div style={{ fontSize: 12, color: '#8fa3b1', marginTop: 2 }}>{route.origin.name} → {route.destination.name}</div>
                </div>
                {[
                  ['Pass Type', PASS_TYPES.find(p => p.key === selectedType)?.label],
                  ['Duration', `${PASS_TYPES.find(p => p.key === selectedType)?.days} days`],
                  ['Concession', concession === 'none' ? 'None' : concession],
                ].map(([k, v]) => (
                  <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f0f4f8', fontSize: 14 }}>
                    <span style={{ color: '#8fa3b1' }}>{k}</span>
                    <span style={{ fontWeight: 500 }}>{v}</span>
                  </div>
                ))}
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', fontSize: 18, fontWeight: 700, marginTop: 4 }}>
                  <span>Total</span>
                  <span style={{ color: '#00d4aa' }}>₹{price}</span>
                </div>
                <button onClick={handleBuy} disabled={loading || !price} className="btn btn-primary btn-full btn-lg" style={{ marginTop: 8 }}>
                  {loading ? 'Processing...' : concession !== 'none' ? 'Submit for Approval' : `Pay ₹${price}`}
                </button>
              </>
            ) : (
              <p style={{ color: '#8fa3b1', fontSize: 14, textAlign: 'center', padding: '20px 0' }}>Select a route to see pricing</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
export default BuyPass;
