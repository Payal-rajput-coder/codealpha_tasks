import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { Search, Download, Eye } from 'lucide-react';
import api from '../../utils/api';
import { format } from 'date-fns';

const ManageBookings = () => {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery(
    ['admin-bookings', status, startDate, endDate, page],
    () => {
      const params = new URLSearchParams({ page, limit: 20 });
      if (status) params.append('status', status);
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);
      return api.get(`/admin/bookings?${params}`).then(r => r.data);
    },
    { keepPreviousData: true }
  );

  const statusBadge = (s) => ({ confirmed: 'badge-success', pending: 'badge-warning', cancelled: 'badge-danger', completed: 'badge-info', no_show: 'badge-gray' }[s] || 'badge-gray');

  const filtered = search
    ? data?.bookings?.filter(b =>
        b.bookingId?.toLowerCase().includes(search.toLowerCase()) ||
        b.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
        b.user?.email?.toLowerCase().includes(search.toLowerCase())
      )
    : data?.bookings;

  const exportCSV = () => {
    if (!data?.bookings?.length) return;
    const rows = [
      ['Booking ID', 'User', 'Email', 'Route', 'Date', 'Passengers', 'Amount', 'Status'],
      ...data.bookings.map(b => [
        b.bookingId, b.user?.name, b.user?.email,
        `${b.route?.origin?.name} → ${b.route?.destination?.name}`,
        b.schedule?.date ? format(new Date(b.schedule.date), 'yyyy-MM-dd') : '',
        b.totalPassengers, b.totalAmount, b.status,
      ]),
    ];
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = `bookings-${format(new Date(), 'yyyy-MM-dd')}.csv`; a.click();
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, marginBottom: 4 }}>Manage Bookings</h1>
          <p style={{ color: '#5a6a78', fontSize: 14 }}>{data?.total?.toLocaleString() || 0} total bookings</p>
        </div>
        <button onClick={exportCSV} className="btn btn-outline" style={{ gap: 8 }}>
          <Download size={15} /> Export CSV
        </button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        <div className="search-box" style={{ flex: 1, minWidth: 220 }}>
          <Search size={15} className="search-icon" />
          <input value={search} onChange={e => setSearch(e.target.value)} className="form-control" style={{ paddingLeft: 38 }} placeholder="Search by ID, user name, email..." />
        </div>
        <select value={status} onChange={e => { setStatus(e.target.value); setPage(1); }} className="form-control" style={{ width: 160 }}>
          <option value="">All Statuses</option>
          {['confirmed', 'pending', 'cancelled', 'completed', 'no_show'].map(s => (
            <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
          ))}
        </select>
        <input type="date" value={startDate} onChange={e => { setStartDate(e.target.value); setPage(1); }} className="form-control" style={{ width: 160 }} placeholder="From date" />
        <input type="date" value={endDate} onChange={e => { setEndDate(e.target.value); setPage(1); }} className="form-control" style={{ width: 160 }} placeholder="To date" />
        {(status || startDate || endDate) && (
          <button onClick={() => { setStatus(''); setStartDate(''); setEndDate(''); setPage(1); }} className="btn btn-ghost btn-sm">Clear filters</button>
        )}
      </div>

      <div className="card">
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Booking ID</th>
                <th>Passenger</th>
                <th>Route</th>
                <th>Travel Date</th>
                <th>Seats</th>
                <th>Amount</th>
                <th>Payment</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={8} style={{ textAlign: 'center', padding: 40 }}><div className="spinner" style={{ margin: '0 auto' }} /></td></tr>
              ) : filtered?.map(b => (
                <tr key={b._id}>
                  <td>
                    <span style={{ fontFamily: 'Space Grotesk, monospace', fontSize: 12, fontWeight: 600, color: '#00d4aa' }}>{b.bookingId}</span>
                  </td>
                  <td>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>{b.user?.name}</div>
                    <div style={{ fontSize: 12, color: '#8fa3b1' }}>{b.user?.email}</div>
                  </td>
                  <td>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{b.route?.routeNumber}</div>
                    <div style={{ fontSize: 12, color: '#8fa3b1' }}>{b.route?.origin?.name} → {b.route?.destination?.name}</div>
                  </td>
                  <td style={{ fontSize: 13, color: '#5a6a78' }}>
                    {b.schedule?.date ? format(new Date(b.schedule.date), 'MMM d, yyyy') : '—'}
                    <br />
                    <span style={{ fontSize: 12 }}>{b.schedule?.departureTime}</span>
                  </td>
                  <td style={{ fontSize: 13 }}>{b.totalPassengers} pax</td>
                  <td style={{ fontSize: 14, fontWeight: 600 }}>₹{b.totalAmount?.toFixed(0)}</td>
                  <td>
                    <span className={`badge ${b.paymentStatus === 'paid' ? 'badge-success' : b.paymentStatus === 'failed' ? 'badge-danger' : 'badge-warning'}`} style={{ textTransform: 'capitalize', fontSize: 11 }}>
                      {b.paymentStatus}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${statusBadge(b.status)}`} style={{ textTransform: 'capitalize', fontSize: 11 }}>
                      {b.status?.replace('_', ' ')}
                    </span>
                  </td>
                </tr>
              ))}
              {!isLoading && !filtered?.length && (
                <tr><td colSpan={8} style={{ textAlign: 'center', padding: 40, color: '#8fa3b1' }}>No bookings found for the selected filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        {data?.pages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8, padding: 16 }}>
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn btn-sm btn-outline">← Prev</button>
            <span style={{ padding: '7px 14px', fontSize: 14, color: '#5a6a78' }}>Page {page} of {data.pages}</span>
            <button onClick={() => setPage(p => Math.min(data.pages, p + 1))} disabled={page === data.pages} className="btn btn-sm btn-outline">Next →</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageBookings;
