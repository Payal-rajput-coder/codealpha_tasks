import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import { CreditCard, Plus, ChevronRight, AlertCircle } from 'lucide-react';
import api from '../../utils/api';
import { format } from 'date-fns';

const MyPasses = () => {
  const [tab, setTab] = useState('active');

  const { data, isLoading } = useQuery(
    ['passes', tab],
    () => api.get(`/passes?status=${tab === 'all' ? '' : tab}`).then(r => r.data),
    { staleTime: 30000 }
  );

  const statusColor = { active: '#27ae60', expired: '#8fa3b1', cancelled: '#e74c3c', pending_approval: '#ffb300', suspended: '#e74c3c' };
  const passTypeLabel = { daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly', quarterly: 'Quarterly', yearly: 'Annual' };

  return (
    <div className="container" style={{ paddingTop: 32, paddingBottom: 48 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 26, marginBottom: 4 }}>My Passes</h1>
          <p style={{ color: '#5a6a78', fontSize: 14 }}>Manage your bus passes and concession cards</p>
        </div>
        <Link to="/passes/buy" className="btn btn-primary" style={{ gap: 8 }}><Plus size={16} /> Buy New Pass</Link>
      </div>

      <div className="tabs">
        {['active', 'expired', 'pending_approval', 'all'].map(t => (
          <button key={t} className={`tab${tab === t ? ' active' : ''}`} onClick={() => setTab(t)}>
            {t === 'pending_approval' ? 'Pending' : t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="loading-overlay"><div className="spinner" /></div>
      ) : data?.passes?.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 0', background: '#fff', borderRadius: 14, boxShadow: '0 2px 8px rgba(13,27,42,0.06)' }}>
          <CreditCard size={48} style={{ margin: '0 auto 16px', color: '#dce3ea' }} />
          <h3 style={{ marginBottom: 8 }}>No {tab === 'all' ? '' : tab} passes</h3>
          <p style={{ color: '#8fa3b1', marginBottom: 20 }}>Get a pass for unlimited rides on your regular route.</p>
          <Link to="/passes/buy" className="btn btn-primary">Get a Pass</Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 20 }}>
          {data?.passes?.map(pass => {
            const daysLeft = Math.max(0, Math.ceil((new Date(pass.endDate) - new Date()) / 86400000));
            const isExpiringSoon = daysLeft <= 5 && pass.status === 'active';
            const color = statusColor[pass.status] || '#8fa3b1';

            return (
              <Link key={pass._id} to={`/passes/${pass._id}`} style={{ textDecoration: 'none' }}>
                <div style={{ background: 'linear-gradient(135deg, #0d1b2a, #16213e)', borderRadius: 16, padding: 24, color: '#fff', position: 'relative', overflow: 'hidden', cursor: 'pointer', border: isExpiringSoon ? '2px solid #ffb300' : '2px solid transparent', transition: 'all 0.2s' }}
                  onMouseOver={e => e.currentTarget.style.transform = 'translateY(-3px)'}
                  onMouseOut={e => e.currentTarget.style.transform = 'none'}
                >
                  {/* Background glow */}
                  <div style={{ position: 'absolute', top: -30, right: -30, width: 140, height: 140, borderRadius: '50%', background: 'rgba(0,212,170,0.06)' }} />

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 16 }}>
                    <span style={{ background: color + '25', color, border: `1px solid ${color}50`, borderRadius: 20, padding: '3px 10px', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                      {passTypeLabel[pass.passType]} Pass
                    </span>
                    {pass.status === 'active' && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#00d4aa', animation: 'pulse 2s infinite' }} />
                        <span style={{ fontSize: 12, color: '#00d4aa' }}>Active</span>
                      </div>
                    )}
                    {isExpiringSoon && <AlertCircle size={16} color="#ffb300" />}
                  </div>

                  <div style={{ fontSize: 17, fontWeight: 600, color: '#00d4aa', marginBottom: 4 }}>
                    {pass.route?.name || pass.route?.routeNumber}
                  </div>
                  <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)', marginBottom: 20 }}>
                    {pass.route?.origin?.name} → {pass.route?.destination?.name}
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase' }}>Valid Until</div>
                      <div style={{ fontSize: 14, fontWeight: 600, marginTop: 2 }}>
                        {format(new Date(pass.endDate), 'MMM d, yyyy')}
                      </div>
                    </div>
                    {pass.status === 'active' && (
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: 30, fontWeight: 700, fontFamily: 'Space Grotesk, sans-serif', color: daysLeft <= 5 ? '#ffb300' : '#fff' }}>
                          {daysLeft}
                        </div>
                        <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)' }}>days left</div>
                      </div>
                    )}
                  </div>

                  {pass.status === 'active' && (
                    <div style={{ marginTop: 14 }}>
                      <div style={{ height: 4, background: 'rgba(255,255,255,0.1)', borderRadius: 2, overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${Math.min(100, (daysLeft / (pass.passType === 'monthly' ? 30 : pass.passType === 'weekly' ? 7 : 365)) * 100)}%`, background: daysLeft <= 5 ? '#ffb300' : 'linear-gradient(90deg, #00d4aa, #0094ff)', borderRadius: 2, transition: 'width 0.6s' }} />
                      </div>
                    </div>
                  )}

                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.25)', marginTop: 12, fontFamily: 'Space Grotesk, monospace' }}>{pass.passId}</div>

                  {isExpiringSoon && (
                    <div style={{ marginTop: 14, background: 'rgba(255,179,0,0.12)', border: '1px solid rgba(255,179,0,0.3)', borderRadius: 8, padding: '8px 12px', fontSize: 12, color: '#ffb300' }}>
                      ⚠️ Expiring soon — consider renewing
                    </div>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyPasses;
