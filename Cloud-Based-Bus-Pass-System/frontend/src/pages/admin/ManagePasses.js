import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { CheckCircle, XCircle, Clock, CreditCard, Search } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const ManagePasses = () => {
  const qc = useQueryClient();
  const [tab, setTab] = useState('pending_approval');
  const [search, setSearch] = useState('');
  const [rejectModal, setRejectModal] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const { data, isLoading } = useQuery(
    ['admin-passes', tab],
    () => {
      const params = new URLSearchParams({ limit: 50 });
      if (tab !== 'all') params.append('status', tab);
      // Use passes endpoint without the auto-expire pre hook
      return api.get(`/passes?${params}`).then(r => r.data);
    }
  );

  const approveMutation = useMutation(
    (id) => api.put(`/admin/passes/${id}/approve`),
    {
      onSuccess: () => {
        toast.success('Pass approved and activated!');
        qc.invalidateQueries('admin-passes');
      },
    }
  );

  const rejectMutation = useMutation(
    ({ id, reason }) => api.put(`/admin/passes/${id}/reject`, { reason }),
    {
      onSuccess: () => {
        toast.success('Pass rejected.');
        qc.invalidateQueries('admin-passes');
        setRejectModal(null);
        setRejectReason('');
      },
    }
  );

  const filtered = search
    ? data?.passes?.filter(p =>
        p.passId?.toLowerCase().includes(search.toLowerCase()) ||
        p.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
        p.user?.email?.toLowerCase().includes(search.toLowerCase())
      )
    : data?.passes;

  const statusBadge = {
    active: 'badge-success', expired: 'badge-gray',
    cancelled: 'badge-danger', pending_approval: 'badge-warning', suspended: 'badge-danger',
  };

  const passTypeLabel = { daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly', quarterly: 'Quarterly', yearly: 'Annual' };

  const tabs = [
    { key: 'pending_approval', label: 'Pending Approval', icon: Clock },
    { key: 'active', label: 'Active', icon: CheckCircle },
    { key: 'expired', label: 'Expired', icon: XCircle },
    { key: 'all', label: 'All Passes', icon: CreditCard },
  ];

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, marginBottom: 4 }}>Manage Passes</h1>
        <p style={{ color: '#5a6a78', fontSize: 14 }}>{data?.passes?.length || 0} passes in current view</p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {tabs.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => { setTab(key); setSearch(''); }}
            style={{
              display: 'flex', alignItems: 'center', gap: 8, padding: '9px 18px',
              borderRadius: 8, border: `1.5px solid ${tab === key ? '#00d4aa' : '#dce3ea'}`,
              background: tab === key ? 'rgba(0,212,170,0.08)' : '#fff',
              color: tab === key ? '#00d4aa' : '#5a6a78', fontWeight: 500, fontSize: 13, cursor: 'pointer',
              transition: 'all 0.15s',
            }}
          >
            <Icon size={14} /> {label}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="search-box" style={{ maxWidth: 360, marginBottom: 20 }}>
        <Search size={15} className="search-icon" />
        <input value={search} onChange={e => setSearch(e.target.value)} className="form-control" style={{ paddingLeft: 38 }} placeholder="Search by pass ID, user name or email..." />
      </div>

      <div className="card">
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Pass ID</th>
                <th>User</th>
                <th>Route</th>
                <th>Type</th>
                <th>Concession</th>
                <th>Valid Period</th>
                <th>Amount</th>
                <th>Status</th>
                {tab === 'pending_approval' && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={9} style={{ textAlign: 'center', padding: 40 }}><div className="spinner" style={{ margin: '0 auto' }} /></td></tr>
              ) : filtered?.map(pass => (
                <tr key={pass._id}>
                  <td>
                    <span style={{ fontFamily: 'Space Grotesk, monospace', fontSize: 12, fontWeight: 600, color: '#00d4aa' }}>{pass.passId}</span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'linear-gradient(135deg,#00d4aa,#0094ff)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: '#fff', flexShrink: 0 }}>
                        {pass.user?.name?.[0]?.toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 500 }}>{pass.user?.name}</div>
                        <div style={{ fontSize: 11, color: '#8fa3b1' }}>{pass.user?.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div style={{ fontSize: 13, fontWeight: 500, color: '#0094ff' }}>{pass.route?.routeNumber}</div>
                    <div style={{ fontSize: 11, color: '#8fa3b1' }}>{pass.route?.origin?.name} → {pass.route?.destination?.name}</div>
                  </td>
                  <td>
                    <span style={{ background: 'rgba(0,148,255,0.1)', color: '#0094ff', padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600 }}>
                      {passTypeLabel[pass.passType]}
                    </span>
                  </td>
                  <td>
                    {pass.concessionCategory !== 'none' ? (
                      <div>
                        <span style={{ textTransform: 'capitalize', fontSize: 13, color: '#0094ff', fontWeight: 500 }}>{pass.concessionCategory}</span>
                        <div style={{ fontSize: 11, marginTop: 2 }}>
                          {pass.concessionApproved
                            ? <span style={{ color: '#27ae60' }}>✓ Approved</span>
                            : <span style={{ color: '#ffb300' }}>⏳ Pending</span>}
                        </div>
                      </div>
                    ) : <span style={{ color: '#8fa3b1', fontSize: 13 }}>None</span>}
                  </td>
                  <td style={{ fontSize: 12, color: '#5a6a78' }}>
                    <div>{pass.startDate ? format(new Date(pass.startDate), 'MMM d') : '—'}</div>
                    <div style={{ color: '#8fa3b1' }}>→ {pass.endDate ? format(new Date(pass.endDate), 'MMM d, yyyy') : '—'}</div>
                  </td>
                  <td style={{ fontSize: 14, fontWeight: 600 }}>₹{pass.amount}</td>
                  <td>
                    <span className={`badge ${statusBadge[pass.status] || 'badge-gray'}`} style={{ fontSize: 11, textTransform: 'capitalize' }}>
                      {pass.status?.replace('_', ' ')}
                    </span>
                  </td>
                  {tab === 'pending_approval' && (
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          onClick={() => approveMutation.mutate(pass._id)}
                          disabled={approveMutation.isLoading}
                          className="btn btn-sm"
                          style={{ background: '#d4f5e9', color: '#1a7a4a', border: 'none', gap: 4, padding: '6px 12px' }}
                        >
                          <CheckCircle size={12} /> Approve
                        </button>
                        <button
                          onClick={() => setRejectModal(pass)}
                          className="btn btn-sm"
                          style={{ background: '#fce8e7', color: '#b93028', border: 'none', gap: 4, padding: '6px 12px' }}
                        >
                          <XCircle size={12} /> Reject
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
              {!isLoading && !filtered?.length && (
                <tr>
                  <td colSpan={tab === 'pending_approval' ? 9 : 8} style={{ textAlign: 'center', padding: 40, color: '#8fa3b1' }}>
                    {tab === 'pending_approval' ? '🎉 No passes pending approval!' : 'No passes found.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Reject Modal */}
      {rejectModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 300, padding: 24 }}>
          <div style={{ background: '#fff', borderRadius: 16, padding: 32, maxWidth: 440, width: '100%', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
            <h3 style={{ marginBottom: 8 }}>Reject Pass</h3>
            <p style={{ color: '#5a6a78', fontSize: 14, marginBottom: 6 }}>
              Pass: <strong>{rejectModal.passId}</strong> — {rejectModal.user?.name}
            </p>
            <p style={{ color: '#5a6a78', fontSize: 14, marginBottom: 20 }}>
              Concession type: <strong style={{ textTransform: 'capitalize' }}>{rejectModal.concessionCategory}</strong>
            </p>
            <div className="form-group">
              <label className="form-label">Reason for rejection</label>
              <textarea
                value={rejectReason}
                onChange={e => setRejectReason(e.target.value)}
                className="form-control"
                rows={3}
                placeholder="e.g. Uploaded documents are invalid or unclear."
                style={{ resize: 'none' }}
              />
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <button onClick={() => { setRejectModal(null); setRejectReason(''); }} className="btn btn-outline" style={{ flex: 1 }}>Cancel</button>
              <button
                onClick={() => rejectMutation.mutate({ id: rejectModal._id, reason: rejectReason })}
                disabled={rejectMutation.isLoading}
                className="btn btn-danger"
                style={{ flex: 1 }}
              >
                {rejectMutation.isLoading ? 'Rejecting...' : 'Confirm Reject'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManagePasses;
