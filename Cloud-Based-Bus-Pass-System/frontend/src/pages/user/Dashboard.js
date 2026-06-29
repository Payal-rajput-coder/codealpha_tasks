import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import { Ticket, CreditCard, Clock, ArrowRight, Bus, AlertCircle, CheckCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { format } from 'date-fns';

const StatCard = ({ icon: Icon, label, value, color, to }) => (
  <Link to={to} style={{ textDecoration: 'none' }}>
    <div className="card card-body" style={{ display: 'flex', alignItems: 'center', gap: 16, cursor: 'pointer', borderLeft: `4px solid ${color}`, transition: 'transform 0.2s', ':hover': { transform: 'translateY(-2px)' } }}
      onMouseOver={e => e.currentTarget.style.transform = 'translateY(-2px)'}
      onMouseOut={e => e.currentTarget.style.transform = 'none'}
    >
      <div style={{ width: 48, height: 48, borderRadius: 12, background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Icon size={22} color={color} />
      </div>
      <div>
        <div style={{ fontSize: 26, fontWeight: 700, fontFamily: 'Space Grotesk, sans-serif', color: '#0d1b2a' }}>{value ?? '—'}</div>
        <div style={{ fontSize: 13, color: '#5a6a78' }}>{label}</div>
      </div>
    </div>
  </Link>
);

const Dashboard = () => {
  const { user } = useAuth();

  const { data: bookings } = useQuery('recent-bookings', () =>
    api.get('/bookings?limit=5').then(r => r.data)
  );

  const { data: passes } = useQuery('active-passes', () =>
    api.get('/passes?status=active').then(r => r.data)
  );

  const activePass = passes?.passes?.[0];
  const daysRemaining = activePass
    ? Math.max(0, Math.ceil((new Date(activePass.endDate) - new Date()) / 86400000))
    : null;

  const statusBadge = (status) => {
    const map = {
      confirmed: { className: 'badge badge-success', label: 'Confirmed' },
      pending: { className: 'badge badge-warning', label: 'Pending' },
      cancelled: { className: 'badge badge-danger', label: 'Cancelled' },
      completed: { className: 'badge badge-info', label: 'Completed' },
    };
    return map[status] || { className: 'badge badge-gray', label: status };
  };

  return (
    <div className="container" style={{ paddingTop: 32, paddingBottom: 48 }}>
      {/* Greeting */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, marginBottom: 4 }}>
          Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p style={{ color: '#5a6a78' }}>Here's what's happening with your travel today.</p>
      </div>

      {/* Email verification banner */}
      {!user?.isEmailVerified && (
        <div style={{ background: '#fff3cd', border: '1px solid #ffc107', borderRadius: 10, padding: '14px 20px', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 12 }}>
          <AlertCircle size={18} color="#856404" />
          <span style={{ fontSize: 14, color: '#856404' }}>Please verify your email address to unlock all features.</span>
        </div>
      )}

      {/* Stats */}
      <div className="grid-3" style={{ marginBottom: 32 }}>
        <StatCard icon={Ticket} label="Total Bookings" value={bookings?.total ?? 0} color="#00d4aa" to="/bookings" />
        <StatCard icon={CreditCard} label="Active Passes" value={passes?.passes?.filter(p => p.status === 'active').length ?? 0} color="#0094ff" to="/passes" />
        <StatCard icon={Clock} label="Upcoming Trips" value={bookings?.bookings?.filter(b => b.status === 'confirmed').length ?? 0} color="#ffb300" to="/bookings" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24 }}>
        {/* Recent Bookings */}
        <div className="card">
          <div className="card-header flex-between">
            <h3 style={{ fontSize: 16 }}>Recent Bookings</h3>
            <Link to="/bookings" style={{ fontSize: 13, color: '#00d4aa', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
              View all <ArrowRight size={13} />
            </Link>
          </div>
          <div>
            {bookings?.bookings?.length > 0 ? (
              bookings.bookings.map((b) => {
                const badge = statusBadge(b.status);
                return (
                  <Link key={b._id} to={`/bookings/${b._id}`} style={{ textDecoration: 'none', display: 'block', padding: '16px 24px', borderBottom: '1px solid #f0f4f8', transition: 'background 0.15s' }}
                    onMouseOver={e => e.currentTarget.style.background = '#f8fbff'}
                    onMouseOut={e => e.currentTarget.style.background = ''}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 14, color: '#0d1b2a', marginBottom: 2 }}>
                          {b.route?.origin?.name} → {b.route?.destination?.name}
                        </div>
                        <div style={{ fontSize: 12, color: '#8fa3b1' }}>
                          {b.schedule?.date ? format(new Date(b.schedule.date), 'MMM d, yyyy') : '—'} · {b.totalPassengers} passenger{b.totalPassengers > 1 ? 's' : ''}
                        </div>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                        <span className={badge.className}>{badge.label}</span>
                        <span style={{ fontSize: 13, fontWeight: 600, color: '#0d1b2a' }}>₹{b.totalAmount?.toFixed(0)}</span>
                      </div>
                    </div>
                  </Link>
                );
              })
            ) : (
              <div style={{ padding: 40, textAlign: 'center', color: '#8fa3b1' }}>
                <Bus size={36} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
                <p style={{ fontSize: 14 }}>No bookings yet</p>
                <Link to="/search" className="btn btn-primary btn-sm" style={{ marginTop: 12 }}>Book Your First Ride</Link>
              </div>
            )}
          </div>
        </div>

        {/* Right column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Active Pass Card */}
          {activePass ? (
            <div className="pass-card">
              <div style={{ marginBottom: 12 }}>
                <span className="pass-type-badge">{activePass.passType} pass</span>
              </div>
              <div className="pass-route">{activePass.route?.name}</div>
              <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)', marginTop: 4 }}>
                {activePass.route?.origin?.name} → {activePass.route?.destination?.name}
              </div>

              <div style={{ margin: '20px 0', height: 1, background: 'rgba(255,255,255,0.1)' }} />

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Valid until</div>
                  <div style={{ fontSize: 15, fontWeight: 600, color: '#fff', marginTop: 2 }}>
                    {format(new Date(activePass.endDate), 'MMM d, yyyy')}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 28, fontWeight: 700, fontFamily: 'Space Grotesk, sans-serif', color: daysRemaining <= 3 ? '#ffb300' : '#00d4aa' }}>
                    {daysRemaining}
                  </div>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)' }}>days left</div>
                </div>
              </div>

              <div style={{ marginTop: 16 }}>
                <div className="progress">
                  <div className="progress-bar" style={{ width: `${Math.min(100, (daysRemaining / 30) * 100)}%`, background: daysRemaining <= 3 ? '#ffb300' : undefined }} />
                </div>
              </div>

              <div className="pass-id">{activePass.passId}</div>

              <Link to={`/passes/${activePass._id}`} className="btn btn-outline btn-sm" style={{ marginTop: 16, borderColor: 'rgba(255,255,255,0.3)', color: '#fff', width: '100%', justifyContent: 'center' }}>
                View & Download Pass
              </Link>
            </div>
          ) : (
            <div className="card card-body" style={{ textAlign: 'center' }}>
              <CreditCard size={36} style={{ margin: '0 auto 12px', color: '#dce3ea' }} />
              <h3 style={{ fontSize: 15, marginBottom: 6 }}>No Active Pass</h3>
              <p style={{ fontSize: 13, color: '#8fa3b1', marginBottom: 16 }}>Get a monthly or weekly pass for unlimited rides.</p>
              <Link to="/passes/buy" className="btn btn-primary btn-sm btn-full">Get a Pass</Link>
            </div>
          )}

          {/* Quick Actions */}
          <div className="card card-body">
            <h3 style={{ fontSize: 15, marginBottom: 16 }}>Quick Actions</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[
                { to: '/search', label: '🔍 Find a bus', desc: 'Search routes & book' },
                { to: '/passes/buy', label: '🎟️ Buy a pass', desc: 'Monthly, weekly & more' },
                { to: '/payments', label: '💳 Payment history', desc: 'View transactions' },
                { to: '/profile', label: '👤 My profile', desc: 'Update your details' },
              ].map(({ to, label, desc }) => (
                <Link key={to} to={to} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', borderRadius: 8, textDecoration: 'none', background: '#f8fbff', border: '1px solid #f0f4f8', transition: 'all 0.15s' }}
                  onMouseOver={e => { e.currentTarget.style.borderColor = '#00d4aa'; e.currentTarget.style.background = 'rgba(0,212,170,0.05)'; }}
                  onMouseOut={e => { e.currentTarget.style.borderColor = '#f0f4f8'; e.currentTarget.style.background = '#f8fbff'; }}
                >
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 500, color: '#0d1b2a' }}>{label}</div>
                    <div style={{ fontSize: 11, color: '#8fa3b1' }}>{desc}</div>
                  </div>
                  <ArrowRight size={14} color="#8fa3b1" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
