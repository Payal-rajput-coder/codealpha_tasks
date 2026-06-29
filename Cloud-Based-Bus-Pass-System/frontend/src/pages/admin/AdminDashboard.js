import React from 'react';
import { useQuery } from 'react-query';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';
import { Users, Bus, Ticket, CreditCard, TrendingUp, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import api from '../../utils/api';
import { format } from 'date-fns';

const StatCard = ({ icon: Icon, label, value, sub, color, trend }) => (
  <div className="stat-card" style={{ borderLeft: `4px solid ${color}` }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
      <div>
        <div className="stat-label">{label}</div>
        <div className="stat-value" style={{ marginTop: 6 }}>{value ?? '—'}</div>
        {sub && <div style={{ fontSize: 13, color: '#8fa3b1', marginTop: 4 }}>{sub}</div>}
        {trend && <div className="stat-change">↑ {trend}</div>}
      </div>
      <div style={{ width: 44, height: 44, borderRadius: 12, background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Icon size={20} color={color} />
      </div>
    </div>
  </div>
);

const COLORS = ['#00d4aa', '#0094ff', '#ffb300', '#e74c3c', '#9b59b6'];

const AdminDashboard = () => {
  const { data, isLoading } = useQuery('admin-dashboard', () =>
    api.get('/admin/dashboard').then(r => r.data), { refetchInterval: 60000 }
  );

  const s = data?.stats;
  const charts = data?.charts;

  if (isLoading) return (
    <div className="loading-overlay" style={{ minHeight: '60vh' }}>
      <div className="spinner" />
    </div>
  );

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 26, marginBottom: 4 }}>Admin Dashboard</h1>
        <p style={{ color: '#5a6a78', fontSize: 14 }}>
          Last updated: {format(new Date(), 'MMM d, yyyy HH:mm')}
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid-4" style={{ marginBottom: 28 }}>
        <StatCard
          icon={Users} label="Total Users" color="#00d4aa"
          value={s?.users.total.toLocaleString()}
          sub={`${s?.users.active} active`}
        />
        <StatCard
          icon={Ticket} label="Total Bookings" color="#0094ff"
          value={s?.bookings.total.toLocaleString()}
          sub={`${s?.bookings.today} today`}
          trend="vs last week"
        />
        <StatCard
          icon={CreditCard} label="Total Revenue" color="#ffb300"
          value={`₹${(s?.revenue.total / 1000).toFixed(1)}K`}
          sub={`₹${(s?.revenue.month / 1000).toFixed(1)}K this month`}
        />
        <StatCard
          icon={Bus} label="Active Buses" color="#9b59b6"
          value={s?.buses.active}
          sub={`of ${s?.buses.total} total`}
        />
      </div>

      {/* Pending Approvals Banner */}
      {s?.passes?.pendingApprovals > 0 && (
        <div style={{ background: '#fff3cd', border: '1px solid #ffc107', borderRadius: 10, padding: '14px 20px', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 12 }}>
          <AlertCircle size={18} color="#856404" />
          <span style={{ fontSize: 14, color: '#856404', fontWeight: 500 }}>
            {s.passes.pendingApprovals} pass{s.passes.pendingApprovals > 1 ? 'es' : ''} waiting for approval
          </span>
          <a href="/admin/passes" style={{ marginLeft: 'auto', fontSize: 13, color: '#856404', fontWeight: 600, textDecoration: 'underline' }}>Review now →</a>
        </div>
      )}

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 24, marginBottom: 24 }}>
        {/* Revenue trend */}
        <div className="card card-body">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h3 style={{ fontSize: 16 }}>Revenue — Last 7 Days</h3>
            <span className="badge badge-success" style={{ gap: 4 }}><TrendingUp size={11} /> Live</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={charts?.revenueByDay || []} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f4f8" />
              <XAxis dataKey="_id" tick={{ fontSize: 12, fill: '#8fa3b1' }} tickFormatter={v => format(new Date(v), 'MMM d')} />
              <YAxis tick={{ fontSize: 12, fill: '#8fa3b1' }} tickFormatter={v => `₹${(v/1000).toFixed(0)}K`} />
              <Tooltip formatter={v => [`₹${v.toLocaleString()}`, 'Revenue']} labelFormatter={v => format(new Date(v), 'MMM d, yyyy')} contentStyle={{ borderRadius: 8, fontSize: 13 }} />
              <Line type="monotone" dataKey="revenue" stroke="#00d4aa" strokeWidth={2.5} dot={{ fill: '#00d4aa', r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Bookings by route */}
        <div className="card card-body">
          <h3 style={{ fontSize: 16, marginBottom: 20 }}>Top Routes by Bookings</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={charts?.bookingsByRoute || []} dataKey="count" nameKey="routeNumber" cx="50%" cy="50%" outerRadius={80} label={({ routeNumber, percent }) => `${routeNumber} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                {(charts?.bookingsByRoute || []).map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(v, n, props) => [v, props.payload.routeName || n]} contentStyle={{ borderRadius: 8, fontSize: 13 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Booking trend */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        <div className="card card-body">
          <h3 style={{ fontSize: 16, marginBottom: 20 }}>Daily Bookings — Last 7 Days</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={charts?.revenueByDay || []} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f4f8" />
              <XAxis dataKey="_id" tick={{ fontSize: 12, fill: '#8fa3b1' }} tickFormatter={v => format(new Date(v), 'MMM d')} />
              <YAxis tick={{ fontSize: 12, fill: '#8fa3b1' }} />
              <Tooltip contentStyle={{ borderRadius: 8, fontSize: 13 }} />
              <Bar dataKey="count" fill="#0094ff" radius={[4, 4, 0, 0]} name="Bookings" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Quick Stats */}
        <div className="card card-body">
          <h3 style={{ fontSize: 16, marginBottom: 20 }}>System Overview</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {[
              { label: 'Active Routes', value: s?.routes.active, total: s?.routes.total, color: '#00d4aa' },
              { label: 'Active Passes', value: s?.passes.active, total: s?.passes.active + (s?.passes.pendingApprovals || 0), color: '#0094ff' },
              { label: 'User Activation Rate', value: s?.users.active, total: s?.users.total, color: '#ffb300' },
            ].map(({ label, value, total, color }) => {
              const pct = total > 0 ? Math.round((value / total) * 100) : 0;
              return (
                <div key={label}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span style={{ fontSize: 14, color: '#5a6a78' }}>{label}</span>
                    <span style={{ fontSize: 14, fontWeight: 600 }}>{value} <span style={{ color: '#8fa3b1', fontWeight: 400 }}>/ {total}</span></span>
                  </div>
                  <div className="progress">
                    <div className="progress-bar" style={{ width: `${pct}%`, background: color }} />
                  </div>
                </div>
              );
            })}

            <div style={{ marginTop: 8, padding: '14px 16px', background: '#f8fbff', borderRadius: 8, display: 'flex', gap: 16 }}>
              <div style={{ textAlign: 'center', flex: 1 }}>
                <div style={{ fontSize: 22, fontWeight: 700, color: '#00d4aa' }}>{s?.bookings.today}</div>
                <div style={{ fontSize: 12, color: '#8fa3b1' }}>Bookings Today</div>
              </div>
              <div style={{ width: 1, background: '#dce3ea' }} />
              <div style={{ textAlign: 'center', flex: 1 }}>
                <div style={{ fontSize: 22, fontWeight: 700, color: '#0094ff' }}>{s?.passes.active}</div>
                <div style={{ fontSize: 12, color: '#8fa3b1' }}>Active Passes</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
