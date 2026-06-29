import React, { useState } from 'react';
import { useQuery } from 'react-query';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, AreaChart, Area, Legend
} from 'recharts';
import { TrendingUp, TrendingDown, Users, Ticket, CreditCard } from 'lucide-react';
import api from '../../utils/api';
import { format } from 'date-fns';

const PERIODS = [
  { label: '7 Days', value: '7' },
  { label: '30 Days', value: '30' },
  { label: '90 Days', value: '90' },
];

const Analytics = () => {
  const [period, setPeriod] = useState('30');

  const { data, isLoading } = useQuery(
    ['analytics', period],
    () => api.get(`/analytics?period=${period}`).then(r => r.data)
  );

  const analytics = data?.analytics;

  const totalRevenue = analytics?.revenueTrend?.reduce((s, d) => s + d.revenue, 0) || 0;
  const totalBookings = analytics?.bookingTrend?.reduce((s, d) => s + d.count, 0) || 0;
  const totalUsers = analytics?.userGrowth?.reduce((s, d) => s + d.count, 0) || 0;

  const fmtDate = (v) => {
    try { return format(new Date(v), 'MMM d'); } catch { return v; }
  };

  const KPI = ({ icon: Icon, label, value, color, sub }) => (
    <div className="card card-body" style={{ borderTop: `3px solid ${color}` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
        <div>
          <div style={{ fontSize: 12, color: '#8fa3b1', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>{label}</div>
          <div style={{ fontSize: 30, fontWeight: 700, fontFamily: 'Space Grotesk, sans-serif', color: '#0d1b2a' }}>{value}</div>
          {sub && <div style={{ fontSize: 12, color: '#8fa3b1', marginTop: 4 }}>{sub}</div>}
        </div>
        <div style={{ width: 44, height: 44, borderRadius: 12, background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={20} color={color} />
        </div>
      </div>
    </div>
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 24, marginBottom: 4 }}>Analytics & Reports</h1>
          <p style={{ color: '#5a6a78', fontSize: 14 }}>Performance overview for the last {period} days</p>
        </div>
        <div style={{ display: 'flex', gap: 6, background: '#f0f4f8', borderRadius: 10, padding: 4 }}>
          {PERIODS.map(({ label, value }) => (
            <button
              key={value}
              onClick={() => setPeriod(value)}
              style={{
                padding: '7px 16px', borderRadius: 8, border: 'none', fontSize: 13, fontWeight: 500, cursor: 'pointer',
                background: period === value ? '#fff' : 'transparent',
                color: period === value ? '#0d1b2a' : '#8fa3b1',
                boxShadow: period === value ? '0 1px 4px rgba(0,0,0,0.1)' : 'none',
                transition: 'all 0.15s',
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="loading-overlay" style={{ minHeight: 300 }}><div className="spinner" /></div>
      ) : (
        <>
          {/* KPI Row */}
          <div className="grid-3" style={{ marginBottom: 28 }}>
            <KPI icon={CreditCard} label="Total Revenue" color="#00d4aa"
              value={`₹${(totalRevenue / 1000).toFixed(1)}K`}
              sub={`avg ₹${Math.round(totalRevenue / Math.max(1, parseInt(period)))/1} per day`}
            />
            <KPI icon={Ticket} label="Total Bookings" color="#0094ff"
              value={totalBookings.toLocaleString()}
              sub={`${Math.round(totalBookings / parseInt(period))} avg per day`}
            />
            <KPI icon={Users} label="New Users" color="#ffb300"
              value={totalUsers.toLocaleString()}
              sub={`in the last ${period} days`}
            />
          </div>

          {/* Revenue Area Chart */}
          <div className="card card-body" style={{ marginBottom: 24 }}>
            <h3 style={{ fontSize: 16, marginBottom: 20 }}>Revenue Trend</h3>
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={analytics?.revenueTrend || []} margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00d4aa" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#00d4aa" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f4f8" />
                <XAxis dataKey="_id" tick={{ fontSize: 11, fill: '#8fa3b1' }} tickFormatter={fmtDate} />
                <YAxis tick={{ fontSize: 11, fill: '#8fa3b1' }} tickFormatter={v => `₹${(v / 1000).toFixed(0)}K`} />
                <Tooltip
                  formatter={v => [`₹${v.toLocaleString()}`, 'Revenue']}
                  labelFormatter={fmtDate}
                  contentStyle={{ borderRadius: 8, fontSize: 13, border: '1px solid #f0f4f8' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#00d4aa" strokeWidth={2.5} fill="url(#revenueGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 24 }}>
            {/* Bookings Bar Chart */}
            <div className="card card-body">
              <h3 style={{ fontSize: 16, marginBottom: 20 }}>Daily Bookings</h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={analytics?.bookingTrend || []} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f4f8" />
                  <XAxis dataKey="_id" tick={{ fontSize: 11, fill: '#8fa3b1' }} tickFormatter={fmtDate} />
                  <YAxis tick={{ fontSize: 11, fill: '#8fa3b1' }} />
                  <Tooltip labelFormatter={fmtDate} contentStyle={{ borderRadius: 8, fontSize: 13 }} />
                  <Bar dataKey="count" fill="#0094ff" radius={[4, 4, 0, 0]} name="Bookings" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* User Growth */}
            <div className="card card-body">
              <h3 style={{ fontSize: 16, marginBottom: 20 }}>New User Registrations</h3>
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={analytics?.userGrowth || []} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="userGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ffb300" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#ffb300" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f4f8" />
                  <XAxis dataKey="_id" tick={{ fontSize: 11, fill: '#8fa3b1' }} tickFormatter={fmtDate} />
                  <YAxis tick={{ fontSize: 11, fill: '#8fa3b1' }} />
                  <Tooltip labelFormatter={fmtDate} contentStyle={{ borderRadius: 8, fontSize: 13 }} />
                  <Area type="monotone" dataKey="count" stroke="#ffb300" strokeWidth={2.5} fill="url(#userGrad)" name="New Users" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Popular Routes Table */}
          <div className="card card-body">
            <h3 style={{ fontSize: 16, marginBottom: 20 }}>Top Performing Routes</h3>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Route</th>
                    <th>Origin → Destination</th>
                    <th>Total Bookings</th>
                    <th>Revenue</th>
                    <th>Occupancy</th>
                  </tr>
                </thead>
                <tbody>
                  {analytics?.popularRoutes?.map((r, i) => (
                    <tr key={r._id}>
                      <td style={{ fontWeight: 700, color: i < 3 ? '#00d4aa' : '#8fa3b1', fontFamily: 'Space Grotesk, sans-serif' }}>
                        {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}
                      </td>
                      <td>
                        <span style={{ fontWeight: 700, color: '#00d4aa', fontFamily: 'Space Grotesk, monospace' }}>{r.route?.routeNumber}</span>
                        <div style={{ fontSize: 12, color: '#8fa3b1', marginTop: 2 }}>{r.route?.name}</div>
                      </td>
                      <td style={{ fontSize: 13 }}>
                        {r.route?.origin?.name} <span style={{ color: '#dce3ea' }}>→</span> {r.route?.destination?.name}
                      </td>
                      <td style={{ fontSize: 14, fontWeight: 600 }}>{r.count?.toLocaleString()}</td>
                      <td style={{ fontSize: 14, fontWeight: 600, color: '#00d4aa' }}>₹{(r.revenue / 1000).toFixed(1)}K</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div style={{ flex: 1, height: 6, background: '#f0f4f8', borderRadius: 3, minWidth: 80 }}>
                            <div style={{
                              height: '100%',
                              width: `${Math.min(100, (r.count / (analytics.popularRoutes[0]?.count || 1)) * 100)}%`,
                              background: 'linear-gradient(90deg,#00d4aa,#0094ff)', borderRadius: 3,
                            }} />
                          </div>
                          <span style={{ fontSize: 12, color: '#5a6a78', minWidth: 36 }}>
                            {Math.round((r.count / (analytics.popularRoutes[0]?.count || 1)) * 100)}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {!analytics?.popularRoutes?.length && (
                    <tr><td colSpan={6} style={{ textAlign: 'center', padding: 32, color: '#8fa3b1' }}>No route data yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Analytics;
