import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { Plus, Edit2, X, Check, Bus } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const emptyBus = {
  busNumber: '', registrationNumber: '', model: '', manufacturer: '',
  year: new Date().getFullYear(), type: 'AC', totalSeats: 40,
  assignedRoute: '', status: 'active', fuelType: 'diesel',
  amenities: [], driver: { name: '', licenseNumber: '', phone: '' },
  conductor: { name: '', employeeId: '', phone: '' },
};

const BUS_TYPES = ['AC', 'Non-AC', 'Sleeper', 'Semi-Sleeper', 'Express', 'Ordinary'];
const AMENITIES = ['wifi', 'usb_charging', 'ac', 'tv', 'gps', 'cctv', 'wheelchair_ramp'];
const FUEL_TYPES = ['diesel', 'petrol', 'electric', 'cng', 'hybrid'];

const ManageBuses = () => {
  const qc = useQueryClient();
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(emptyBus);
  const [editId, setEditId] = useState(null);

  const { data: busData, isLoading } = useQuery('admin-buses', () =>
    api.get('/buses').then(r => r.data)
  );
  const { data: routeData } = useQuery('routes-list', () =>
    api.get('/routes').then(r => r.data)
  );

  const saveMutation = useMutation(
    (payload) => editId ? api.put(`/buses/${editId}`, payload) : api.post('/buses', payload),
    {
      onSuccess: () => {
        toast.success(editId ? 'Bus updated!' : 'Bus added!');
        qc.invalidateQueries('admin-buses');
        setModal(null); setForm(emptyBus); setEditId(null);
      },
    }
  );

  const openEdit = (bus) => {
    setForm({
      busNumber: bus.busNumber, registrationNumber: bus.registrationNumber,
      model: bus.model, manufacturer: bus.manufacturer || '',
      year: bus.year || new Date().getFullYear(), type: bus.type,
      totalSeats: bus.totalSeats, assignedRoute: bus.assignedRoute?._id || '',
      status: bus.status, fuelType: bus.fuelType || 'diesel',
      amenities: bus.amenities || [],
      driver: bus.driver || { name: '', licenseNumber: '', phone: '' },
      conductor: bus.conductor || { name: '', employeeId: '', phone: '' },
    });
    setEditId(bus._id);
    setModal('edit');
  };

  const toggleAmenity = (a) => {
    setForm(prev => ({
      ...prev,
      amenities: prev.amenities.includes(a)
        ? prev.amenities.filter(x => x !== a)
        : [...prev.amenities, a],
    }));
  };

  const F = ({ label, field, type = 'text', placeholder, options }) => {
    const val = field.includes('.') ? field.split('.').reduce((o, k) => o?.[k] ?? '', form) : form[field];
    const onChange = (v) => {
      if (field.includes('.')) {
        const [parent, child] = field.split('.');
        setForm(prev => ({ ...prev, [parent]: { ...prev[parent], [child]: v } }));
      } else {
        setForm(prev => ({ ...prev, [field]: v }));
      }
    };
    return (
      <div className="form-group">
        <label className="form-label">{label}</label>
        {options ? (
          <select value={val} onChange={e => onChange(e.target.value)} className="form-control">
            {options.map(o => <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>)}
          </select>
        ) : (
          <input type={type} value={val} onChange={e => onChange(type === 'number' ? parseInt(e.target.value) || '' : e.target.value)} className="form-control" placeholder={placeholder} />
        )}
      </div>
    );
  };

  const statusColor = { active: 'badge-success', maintenance: 'badge-warning', inactive: 'badge-gray', retired: 'badge-danger' };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, marginBottom: 4 }}>Manage Buses</h1>
          <p style={{ color: '#5a6a78', fontSize: 14 }}>{busData?.buses?.length || 0} buses in fleet</p>
        </div>
        <button onClick={() => { setForm(emptyBus); setEditId(null); setModal('add'); }} className="btn btn-primary" style={{ gap: 8 }}>
          <Plus size={16} /> Add Bus
        </button>
      </div>

      <div className="card">
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Bus No.</th>
                <th>Model</th>
                <th>Type</th>
                <th>Seats</th>
                <th>Assigned Route</th>
                <th>Driver</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={8} style={{ textAlign: 'center', padding: 40 }}><div className="spinner" style={{ margin: '0 auto' }} /></td></tr>
              ) : busData?.buses?.map(bus => (
                <tr key={bus._id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(0,212,170,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Bus size={15} color="#00d4aa" />
                      </div>
                      <span style={{ fontWeight: 700, fontFamily: 'Space Grotesk, monospace', color: '#0d1b2a' }}>{bus.busNumber}</span>
                    </div>
                  </td>
                  <td>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>{bus.model}</div>
                    <div style={{ fontSize: 12, color: '#8fa3b1' }}>{bus.registrationNumber}</div>
                  </td>
                  <td><span className="badge badge-info" style={{ textTransform: 'capitalize' }}>{bus.type}</span></td>
                  <td style={{ fontSize: 14 }}>{bus.totalSeats}</td>
                  <td style={{ fontSize: 13, color: bus.assignedRoute ? '#0d1b2a' : '#8fa3b1' }}>
                    {bus.assignedRoute?.routeNumber ? `${bus.assignedRoute.routeNumber} — ${bus.assignedRoute.name}` : 'Unassigned'}
                  </td>
                  <td style={{ fontSize: 13, color: '#5a6a78' }}>{bus.driver?.name || '—'}</td>
                  <td><span className={`badge ${statusColor[bus.status] || 'badge-gray'}`} style={{ textTransform: 'capitalize' }}>{bus.status}</span></td>
                  <td>
                    <button onClick={() => openEdit(bus)} className="btn btn-ghost btn-sm" style={{ gap: 4 }}>
                      <Edit2 size={13} /> Edit
                    </button>
                  </td>
                </tr>
              ))}
              {!isLoading && !busData?.buses?.length && (
                <tr><td colSpan={8} style={{ textAlign: 'center', padding: 40, color: '#8fa3b1' }}>No buses yet. Add your first bus.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', zIndex: 300, overflowY: 'auto', padding: '40px 16px' }}>
          <div style={{ background: '#fff', borderRadius: 16, width: '100%', maxWidth: 700, boxShadow: '0 20px 60px rgba(0,0,0,0.25)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 28px', borderBottom: '1px solid #f0f4f8' }}>
              <h2 style={{ fontSize: 20 }}>{modal === 'add' ? 'Add New Bus' : 'Edit Bus'}</h2>
              <button onClick={() => setModal(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#8fa3b1' }}><X size={20} /></button>
            </div>
            <div style={{ padding: 28, maxHeight: '75vh', overflowY: 'auto' }}>
              <p style={{ fontSize: 13, fontWeight: 600, color: '#5a6a78', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 16 }}>Bus Details</p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 20px' }}>
                <F label="Bus Number" field="busNumber" placeholder="e.g. BUS-001" />
                <F label="Registration No." field="registrationNumber" placeholder="e.g. GJ-01-AB-1234" />
                <F label="Model" field="model" placeholder="e.g. Volvo 9400" />
                <F label="Manufacturer" field="manufacturer" placeholder="e.g. Volvo" />
                <F label="Year" field="year" type="number" placeholder="2023" />
                <F label="Total Seats" field="totalSeats" type="number" placeholder="40" />
                <F label="Bus Type" field="type" options={BUS_TYPES.map(t => ({ value: t, label: t }))} />
                <F label="Fuel Type" field="fuelType" options={FUEL_TYPES.map(t => ({ value: t, label: t.charAt(0).toUpperCase() + t.slice(1) }))} />
                <F label="Status" field="status" options={['active', 'maintenance', 'inactive', 'retired'].map(s => ({ value: s, label: s.charAt(0).toUpperCase() + s.slice(1) }))} />
                <div className="form-group">
                  <label className="form-label">Assigned Route</label>
                  <select value={form.assignedRoute} onChange={e => setForm(prev => ({ ...prev, assignedRoute: e.target.value }))} className="form-control">
                    <option value="">None (Unassigned)</option>
                    {routeData?.routes?.map(r => <option key={r._id} value={r._id}>{r.routeNumber} — {r.name}</option>)}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Amenities</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {AMENITIES.map(a => (
                    <button key={a} type="button" onClick={() => toggleAmenity(a)}
                      style={{ padding: '6px 14px', borderRadius: 20, border: `1.5px solid ${form.amenities.includes(a) ? '#00d4aa' : '#dce3ea'}`, background: form.amenities.includes(a) ? 'rgba(0,212,170,0.1)' : '#fff', color: form.amenities.includes(a) ? '#00d4aa' : '#5a6a78', fontSize: 13, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, transition: 'all 0.15s' }}>
                      {form.amenities.includes(a) && <Check size={12} />}
                      {a.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </div>

              <p style={{ fontSize: 13, fontWeight: 600, color: '#5a6a78', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '16px 0' }}>Driver & Conductor</p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 20px' }}>
                <F label="Driver Name" field="driver.name" placeholder="Driver's full name" />
                <F label="Driver License" field="driver.licenseNumber" placeholder="License number" />
                <F label="Driver Phone" field="driver.phone" placeholder="+91 XXXXXXXXXX" />
                <F label="Conductor Name" field="conductor.name" placeholder="Conductor's full name" />
                <F label="Conductor Employee ID" field="conductor.employeeId" placeholder="Employee ID" />
                <F label="Conductor Phone" field="conductor.phone" placeholder="+91 XXXXXXXXXX" />
              </div>

              <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
                <button type="button" onClick={() => setModal(null)} className="btn btn-outline" style={{ flex: 1 }}>Cancel</button>
                <button onClick={() => saveMutation.mutate(form)} disabled={saveMutation.isLoading} className="btn btn-primary" style={{ flex: 1, gap: 6 }}>
                  <Check size={15} /> {saveMutation.isLoading ? 'Saving...' : modal === 'add' ? 'Add Bus' : 'Save Changes'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageBuses;
