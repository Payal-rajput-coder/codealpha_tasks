import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { Plus, Edit2, X, Check, Calendar, AlertTriangle } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const emptySchedule = {
  route: '', bus: '', departureTime: '', arrivalTime: '',
  date: format(new Date(), 'yyyy-MM-dd'), status: 'scheduled',
};

const ManageSchedules = () => {
  const qc = useQueryClient();
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(emptySchedule);
  const [editId, setEditId] = useState(null);
  const [filterDate, setFilterDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  const { data, isLoading } = useQuery(
    ['admin-schedules', filterDate],
    () => api.get(`/schedules?date=${filterDate}`).then(r => r.data)
  );
  const { data: routes } = useQuery('routes-list', () => api.get('/routes').then(r => r.data));
  const { data: buses } = useQuery('buses-list', () => api.get('/buses').then(r => r.data));

  const saveMutation = useMutation(
    (payload) => editId ? api.put(`/schedules/${editId}`, payload) : api.post('/schedules', payload),
    {
      onSuccess: () => {
        toast.success(editId ? 'Schedule updated!' : 'Schedule created!');
        qc.invalidateQueries('admin-schedules');
        setModal(null); setForm(emptySchedule); setEditId(null);
      },
    }
  );

  const updateStatusMutation = useMutation(
    ({ id, status, delayReason, delay }) => api.put(`/schedules/${id}`, { status, delayReason, delay }),
    { onSuccess: () => { toast.success('Schedule status updated.'); qc.invalidateQueries('admin-schedules'); } }
  );

  const openEdit = (s) => {
    setForm({
      route: s.route?._id || '', bus: s.bus?._id || '',
      departureTime: s.departureTime, arrivalTime: s.arrivalTime,
      date: format(new Date(s.date), 'yyyy-MM-dd'), status: s.status,
    });
    setEditId(s._id);
    setModal('edit');
  };

  const statusColors = {
    scheduled: 'badge-info', boarding: 'badge-warning', departed: 'badge-success',
    arrived: 'badge-success', cancelled: 'badge-danger', delayed: 'badge-warning',
  };

  const occupancyColor = (avail, total) => {
    if (!total) return '#8fa3b1';
    const pct = avail / total;
    if (pct > 0.5) return '#27ae60';
    if (pct > 0.2) return '#ffb300';
    return '#e74c3c';
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, marginBottom: 4 }}>Manage Schedules</h1>
          <p style={{ color: '#5a6a78', fontSize: 14 }}>{data?.count || 0} schedules on selected date</p>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <input
            type="date" value={filterDate}
            onChange={e => setFilterDate(e.target.value)}
            className="form-control" style={{ width: 180 }}
          />
          <button onClick={() => { setForm(emptySchedule); setEditId(null); setModal('add'); }} className="btn btn-primary" style={{ gap: 8 }}>
            <Plus size={16} /> Add Schedule
          </button>
        </div>
      </div>

      <div className="card">
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Route</th>
                <th>Bus</th>
                <th>Departure</th>
                <th>Arrival</th>
                <th>Availability</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: 40 }}><div className="spinner" style={{ margin: '0 auto' }} /></td></tr>
              ) : data?.schedules?.map(schedule => {
                const totalSeats = schedule.bus?.totalSeats || 40;
                const occColor = occupancyColor(schedule.availableSeats, totalSeats);
                return (
                  <tr key={schedule._id}>
                    <td>
                      <div style={{ fontSize: 14, fontWeight: 600, color: '#00d4aa' }}>{schedule.route?.routeNumber}</div>
                      <div style={{ fontSize: 12, color: '#8fa3b1' }}>{schedule.route?.origin?.name} → {schedule.route?.destination?.name}</div>
                    </td>
                    <td>
                      <div style={{ fontSize: 13, fontWeight: 500 }}>{schedule.bus?.busNumber}</div>
                      <div style={{ fontSize: 12, color: '#8fa3b1' }}>{schedule.bus?.type}</div>
                    </td>
                    <td style={{ fontSize: 16, fontWeight: 700, fontFamily: 'Space Grotesk, sans-serif' }}>{schedule.departureTime}</td>
                    <td style={{ fontSize: 16, fontWeight: 700, fontFamily: 'Space Grotesk, sans-serif' }}>{schedule.arrivalTime}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ flex: 1, height: 6, background: '#f0f4f8', borderRadius: 3, overflow: 'hidden', minWidth: 60 }}>
                          <div style={{ height: '100%', width: `${(schedule.availableSeats / totalSeats) * 100}%`, background: occColor, borderRadius: 3 }} />
                        </div>
                        <span style={{ fontSize: 12, fontWeight: 600, color: occColor, minWidth: 50 }}>
                          {schedule.availableSeats}/{totalSeats}
                        </span>
                      </div>
                    </td>
                    <td>
                      <select
                        value={schedule.status}
                        onChange={e => updateStatusMutation.mutate({ id: schedule._id, status: e.target.value })}
                        style={{ padding: '4px 10px', borderRadius: 20, border: '1.5px solid #dce3ea', fontSize: 12, fontWeight: 600, cursor: 'pointer', background: '#f8fbff', color: '#0d1b2a' }}
                      >
                        {['scheduled', 'boarding', 'departed', 'arrived', 'cancelled', 'delayed'].map(s => (
                          <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <button onClick={() => openEdit(schedule)} className="btn btn-ghost btn-sm" style={{ gap: 4 }}>
                        <Edit2 size={13} /> Edit
                      </button>
                    </td>
                  </tr>
                );
              })}
              {!isLoading && !data?.schedules?.length && (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: 40, color: '#8fa3b1' }}>No schedules for this date.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 300, padding: 24 }}>
          <div style={{ background: '#fff', borderRadius: 16, width: '100%', maxWidth: 520, boxShadow: '0 20px 60px rgba(0,0,0,0.25)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 28px', borderBottom: '1px solid #f0f4f8' }}>
              <h2 style={{ fontSize: 20 }}>{modal === 'add' ? 'Add Schedule' : 'Edit Schedule'}</h2>
              <button onClick={() => setModal(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#8fa3b1' }}><X size={20} /></button>
            </div>
            <div style={{ padding: 28 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 20px' }}>
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label className="form-label">Route</label>
                  <select value={form.route} onChange={e => setForm(p => ({ ...p, route: e.target.value }))} className="form-control">
                    <option value="">Select route...</option>
                    {routes?.routes?.map(r => <option key={r._id} value={r._id}>{r.routeNumber} — {r.name}</option>)}
                  </select>
                </div>
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label className="form-label">Bus</label>
                  <select value={form.bus} onChange={e => setForm(p => ({ ...p, bus: e.target.value }))} className="form-control">
                    <option value="">Select bus...</option>
                    {buses?.buses?.filter(b => b.status === 'active').map(b => <option key={b._id} value={b._id}>{b.busNumber} ({b.type}, {b.totalSeats} seats)</option>)}
                  </select>
                </div>
                {[['departureTime', 'Departure Time', 'time'], ['arrivalTime', 'Arrival Time', 'time'], ['date', 'Date', 'date']].map(([field, label, type]) => (
                  <div key={field} className="form-group">
                    <label className="form-label">{label}</label>
                    <input type={type} value={form[field]} onChange={e => setForm(p => ({ ...p, [field]: e.target.value }))} className="form-control" />
                  </div>
                ))}
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value }))} className="form-control">
                    {['scheduled', 'boarding', 'departed', 'arrived', 'cancelled', 'delayed'].map(s => (
                      <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                <button onClick={() => setModal(null)} className="btn btn-outline" style={{ flex: 1 }}>Cancel</button>
                <button onClick={() => saveMutation.mutate(form)} disabled={saveMutation.isLoading} className="btn btn-primary" style={{ flex: 1, gap: 6 }}>
                  <Check size={15} /> {saveMutation.isLoading ? 'Saving...' : modal === 'add' ? 'Create' : 'Update'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageSchedules;
