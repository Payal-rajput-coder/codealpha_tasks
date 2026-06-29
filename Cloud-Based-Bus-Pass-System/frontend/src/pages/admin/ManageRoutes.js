import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { Plus, Edit2, Trash2, X, Check, MapPin } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const emptyRoute = {
  routeNumber: '', name: '', description: '',
  origin: { name: '', code: '' },
  destination: { name: '', code: '' },
  totalDistance: '', estimatedDuration: '',
  fare: { baseFare: '', perKmRate: '' },
  passTypes: [
    { type: 'daily', price: '', validDays: 1 },
    { type: 'weekly', price: '', validDays: 7 },
    { type: 'monthly', price: '', validDays: 30 },
  ],
};

const ManageRoutes = () => {
  const qc = useQueryClient();
  const [modal, setModal] = useState(null); // null | 'add' | 'edit'
  const [form, setForm] = useState(emptyRoute);
  const [editId, setEditId] = useState(null);

  const { data, isLoading } = useQuery('admin-routes', () =>
    api.get('/routes').then(r => r.data)
  );

  const saveMutation = useMutation(
    (payload) => editId
      ? api.put(`/routes/${editId}`, payload)
      : api.post('/routes', payload),
    {
      onSuccess: () => {
        toast.success(editId ? 'Route updated!' : 'Route created!');
        qc.invalidateQueries('admin-routes');
        setModal(null);
        setForm(emptyRoute);
        setEditId(null);
      },
    }
  );

  const deleteMutation = useMutation(
    (id) => api.delete(`/routes/${id}`),
    {
      onSuccess: () => { toast.success('Route deactivated.'); qc.invalidateQueries('admin-routes'); },
    }
  );

  const openEdit = (route) => {
    setForm({
      routeNumber: route.routeNumber,
      name: route.name,
      description: route.description || '',
      origin: route.origin,
      destination: route.destination,
      totalDistance: route.totalDistance,
      estimatedDuration: route.estimatedDuration,
      fare: route.fare,
      passTypes: route.passTypes?.length ? route.passTypes : emptyRoute.passTypes,
    });
    setEditId(route._id);
    setModal('edit');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    saveMutation.mutate(form);
  };

  const setField = (path, value) => {
    setForm(prev => {
      const next = JSON.parse(JSON.stringify(prev));
      const parts = path.split('.');
      let obj = next;
      for (let i = 0; i < parts.length - 1; i++) obj = obj[parts[i]];
      obj[parts[parts.length - 1]] = value;
      return next;
    });
  };

  const Field = ({ label, path, type = 'text', placeholder }) => (
    <div className="form-group">
      <label className="form-label">{label}</label>
      <input
        type={type}
        value={path.split('.').reduce((o, k) => o?.[k] ?? '', form)}
        onChange={e => setField(path, type === 'number' ? parseFloat(e.target.value) || '' : e.target.value)}
        className="form-control"
        placeholder={placeholder}
      />
    </div>
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, marginBottom: 4 }}>Manage Routes</h1>
          <p style={{ color: '#5a6a78', fontSize: 14 }}>{data?.total || 0} routes configured</p>
        </div>
        <button onClick={() => { setForm(emptyRoute); setEditId(null); setModal('add'); }} className="btn btn-primary" style={{ gap: 8 }}>
          <Plus size={16} /> Add Route
        </button>
      </div>

      <div className="card">
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Route No.</th>
                <th>Name</th>
                <th>Origin → Destination</th>
                <th>Distance</th>
                <th>Base Fare</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: 40 }}><div className="spinner" style={{ margin: '0 auto' }} /></td></tr>
              ) : data?.routes?.map(route => (
                <tr key={route._id}>
                  <td><span style={{ fontFamily: 'Space Grotesk, monospace', fontWeight: 700, color: '#00d4aa' }}>{route.routeNumber}</span></td>
                  <td style={{ fontSize: 14, fontWeight: 500 }}>{route.name}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
                      <MapPin size={12} color="#8fa3b1" />
                      <span>{route.origin?.name}</span>
                      <span style={{ color: '#dce3ea' }}>→</span>
                      <span>{route.destination?.name}</span>
                    </div>
                  </td>
                  <td style={{ fontSize: 13, color: '#5a6a78' }}>{route.totalDistance} km</td>
                  <td style={{ fontSize: 14, fontWeight: 600 }}>₹{route.fare?.baseFare}</td>
                  <td>
                    <span className={`badge ${route.isActive ? 'badge-success' : 'badge-danger'}`}>
                      {route.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button onClick={() => openEdit(route)} className="btn btn-ghost btn-sm" style={{ gap: 4 }}>
                        <Edit2 size={13} /> Edit
                      </button>
                      <button onClick={() => { if (window.confirm('Deactivate this route?')) deleteMutation.mutate(route._id); }} className="btn btn-danger btn-sm" style={{ gap: 4 }}>
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!isLoading && !data?.routes?.length && (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: 40, color: '#8fa3b1' }}>No routes yet. Add your first route.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {modal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', zIndex: 300, overflowY: 'auto', padding: '40px 16px' }}>
          <div style={{ background: '#fff', borderRadius: 16, width: '100%', maxWidth: 680, boxShadow: '0 20px 60px rgba(0,0,0,0.25)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 28px', borderBottom: '1px solid #f0f4f8' }}>
              <h2 style={{ fontSize: 20 }}>{modal === 'add' ? 'Add New Route' : 'Edit Route'}</h2>
              <button onClick={() => setModal(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#8fa3b1' }}><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} style={{ padding: 28 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 20px' }}>
                <Field label="Route Number" path="routeNumber" placeholder="e.g. BUS-01" />
                <Field label="Route Name" path="name" placeholder="e.g. City Express" />
                <Field label="Origin Name" path="origin.name" placeholder="e.g. Central Bus Stand" />
                <Field label="Origin Code" path="origin.code" placeholder="e.g. CBS" />
                <Field label="Destination Name" path="destination.name" placeholder="e.g. Airport Terminal" />
                <Field label="Destination Code" path="destination.code" placeholder="e.g. APT" />
                <Field label="Total Distance (km)" path="totalDistance" type="number" placeholder="e.g. 45" />
                <Field label="Estimated Duration (min)" path="estimatedDuration" type="number" placeholder="e.g. 90" />
                <Field label="Base Fare (₹)" path="fare.baseFare" type="number" placeholder="e.g. 50" />
                <Field label="Per Km Rate (₹)" path="fare.perKmRate" type="number" placeholder="e.g. 1.5" />
              </div>

              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Description</label>
                <textarea value={form.description} onChange={e => setField('description', e.target.value)} className="form-control" rows={2} placeholder="Optional route description" style={{ resize: 'none' }} />
              </div>

              <div style={{ marginTop: 8 }}>
                <label className="form-label">Pass Prices</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
                  {form.passTypes.map((pt, i) => (
                    <div key={pt.type} style={{ background: '#f8fbff', borderRadius: 10, padding: 14 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, textTransform: 'capitalize', marginBottom: 8 }}>{pt.type} Pass</div>
                      <input
                        type="number"
                        value={pt.price}
                        onChange={e => {
                          const arr = [...form.passTypes];
                          arr[i] = { ...arr[i], price: parseFloat(e.target.value) || '' };
                          setForm(prev => ({ ...prev, passTypes: arr }));
                        }}
                        className="form-control"
                        placeholder="₹ Price"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
                <button type="button" onClick={() => setModal(null)} className="btn btn-outline" style={{ flex: 1 }}>Cancel</button>
                <button type="submit" disabled={saveMutation.isLoading} className="btn btn-primary" style={{ flex: 1, gap: 6 }}>
                  <Check size={15} /> {saveMutation.isLoading ? 'Saving...' : modal === 'add' ? 'Create Route' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageRoutes;
