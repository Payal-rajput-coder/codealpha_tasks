import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import { Ticket, Search, Filter, ChevronRight } from 'lucide-react';
import api from '../../utils/api';
import { format } from 'date-fns';

const STATUS_OPTIONS = ['all', 'confirmed', 'pending', 'cancelled', 'completed'];

const MyBookings = () => {
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery(
    ['bookings', status, page],
    () => api.get(`/bookings?${status !== 'all' ? `status=${status}&` : ''}page=${page}&limit=10`).then(r => r.data)
  );

  const statusBadge = (s) => ({ confirmed: 'badge-success', pending: 'badge-warning', cancelled: 'badge-danger', completed: 'badge-info' }[s] || 'badge-gray');

  return (
    <div className="container" style={{ paddingTop: 32, paddingBottom: 48 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 26, marginBottom: 4 }}>My Bookings</h1>
          <p style={{ color: '#5a6a78', fontSize: 14 }}>View and manage all your bus ticket bookings</p>
        </div>
        <Link to="/search" className="btn btn-primary" style={{ gap: 8 }}>+ Book New Trip</Link>
      </div>

      {/* Tabs */}
      <div className="tabs">
        {STATUS_OPTIONS.map(s => (
          <button key={s} className={`tab${status === s ? ' active' : ''}`} onClick={() => { setStatus(s); setPage(1); }}>
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="loading-overlay"><div className="spinner" /></div>
      ) : data?.bookings?.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 0', background: '#fff', borderRadius: 14, boxShadow: '0 2px 8px rgba(13,27,42,0.06)' }}>
          <Ticket size={48} style={{ margin: '0 auto 16px', color: '#dce3ea' }} />
          <h3 style={{ marginBottom: 8 }}>No bookings found</h3>
          <p style={{ color: '#8fa3b1', marginBottom: 20 }}>You haven't made any {status !== 'all' ? status : ''} bookings yet.</p>
          <Link to="/search" className="btn btn-primary">Find a Bus</Link>
        </div>
      ) : (
        <>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Route</th>
                  <th>Date</th>
                  <th>Passengers</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {data?.bookings?.map(b => (
                  <tr key={b._id}>
                    <td><span style={{ fontFamily: 'Space Grotesk, monospace', fontSize: 13, fontWeight: 600 }}>{b.bookingId}</span></td>
                    <td>
                      <div style={{ fontSize: 14, fontWeight: 500 }}>{b.route?.origin?.name} → {b.route?.destination?.name}</div>
                      <div style={{ fontSize: 12, color: '#8fa3b1' }}>{b.route?.routeNumber}</div>
                    </td>
                    <td style={{ fontSize: 13, color: '#5a6a78' }}>{b.schedule?.date ? format(new Date(b.schedule.date), 'MMM d, yyyy') : '—'}<br />{b.schedule?.departureTime}</td>
                    <td style={{ fontSize: 14 }}>{b.totalPassengers}</td>
                    <td style={{ fontSize: 14, fontWeight: 600 }}>₹{b.totalAmount?.toFixed(0)}</td>
                    <td><span className={`badge ${statusBadge(b.status)}`}>{b.status}</span></td>
                    <td><Link to={`/bookings/${b._id}`} style={{ display: 'flex', alignItems: 'center', color: '#00d4aa', textDecoration: 'none', fontSize: 13 }}>View <ChevronRight size={14} /></Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {data?.pages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 20 }}>
              {Array.from({ length: data.pages }, (_, i) => i + 1).map(p => (
                <button key={p} onClick={() => setPage(p)} className={`btn btn-sm ${page === p ? 'btn-primary' : 'btn-outline'}`}>{p}</button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};
export default MyBookings;
