import React from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { ArrowLeft, Download, RefreshCw, QrCode } from 'lucide-react';
import api from '../../utils/api';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const PassDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery(['pass', id], () =>
    api.get(`/passes/${id}/download`).then(r => r.data)
  );

  const renewMutation = useMutation(
    () => api.post(`/passes/${id}/renew`),
    { onSuccess: ({ data }) => { toast.success('Renewal initiated'); navigate(`/passes/${data.pass._id}`); } }
  );

  const pass = data?.pass;
  if (isLoading) return <div className="loading-overlay"><div className="spinner" /></div>;
  if (!pass) return <div className="container" style={{ paddingTop: 32 }}><p>Pass not found.</p></div>;

  const daysLeft = Math.max(0, Math.ceil((new Date(pass.endDate) - new Date()) / 86400000));

  return (
    <div className="container" style={{ paddingTop: 32, paddingBottom: 48, maxWidth: 720 }}>
      <Link to="/passes" className="btn btn-ghost btn-sm" style={{ marginBottom: 20, gap: 6 }}><ArrowLeft size={16} /> Back to Passes</Link>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <h1 style={{ fontSize: 24 }}>Pass Details</h1>
        <div style={{ display: 'flex', gap: 10 }}>
          {pass.status === 'active' && (
            <button onClick={() => renewMutation.mutate()} className="btn btn-outline btn-sm" style={{ gap: 6 }}>
              <RefreshCw size={14} /> Renew
            </button>
          )}
        </div>
      </div>

      <div className="pass-card" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 16 }}>
          <span className="pass-type-badge">{pass.passType} pass</span>
          <span style={{ fontSize: 12, color: pass.status === 'active' ? '#00d4aa' : '#8fa3b1', background: 'rgba(255,255,255,0.1)', padding: '3px 10px', borderRadius: 20 }}>
            {pass.status === 'active' ? '● Active' : pass.status}
          </span>
        </div>
        <div className="pass-route">{pass.route?.name}</div>
        <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)' }}>{pass.route?.origin?.name} → {pass.route?.destination?.name}</div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 20 }}>
          <div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase' }}>Valid</div>
            <div style={{ fontWeight: 600, fontSize: 14, marginTop: 2 }}>{format(new Date(pass.startDate), 'MMM d')} — {format(new Date(pass.endDate), 'MMM d, yyyy')}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 36, fontWeight: 700, fontFamily: 'Space Grotesk, sans-serif', color: daysLeft <= 5 ? '#ffb300' : '#00d4aa' }}>{daysLeft}</div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)' }}>days remaining</div>
          </div>
        </div>
        <div className="pass-id" style={{ marginTop: 14 }}>{pass.passId}</div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <div className="card card-body">
          <h3 style={{ fontSize: 15, marginBottom: 16 }}>Pass Info</h3>
          {[
            ['Pass ID', pass.passId],
            ['Type', pass.passType],
            ['Route', pass.route?.routeNumber],
            ['Concession', pass.concessionCategory === 'none' ? 'Full fare' : pass.concessionCategory],
            ['Amount Paid', `₹${pass.amount}`],
            ['Usage Count', `${pass.usageCount} trips`],
          ].map(([k, v]) => (
            <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f0f4f8', fontSize: 14 }}>
              <span style={{ color: '#8fa3b1' }}>{k}</span>
              <span style={{ fontWeight: 500 }}>{v}</span>
            </div>
          ))}
        </div>

        {pass.qrCode && (
          <div className="card card-body" style={{ textAlign: 'center' }}>
            <h3 style={{ fontSize: 15, marginBottom: 16 }}>QR Code</h3>
            <img src={pass.qrCode} alt="Pass QR" style={{ width: 160, height: 160, border: '2px solid #00d4aa', borderRadius: 10, padding: 6 }} />
            <p style={{ fontSize: 12, color: '#8fa3b1', marginTop: 10 }}>Show to conductor</p>
            <a href={pass.qrCode} download={`${pass.passId}.png`} className="btn btn-outline btn-sm" style={{ marginTop: 12, gap: 6, display: 'inline-flex', textDecoration: 'none' }}>
              <Download size={13} /> Download
            </a>
          </div>
        )}
      </div>
    </div>
  );
};
export default PassDetail;
