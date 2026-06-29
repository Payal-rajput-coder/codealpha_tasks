import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { Search, UserCheck, UserX, Shield } from 'lucide-react';
import api from '../../utils/api';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const ManageUsers = () => {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery(
    ['admin-users', search, role, page],
    () => api.get(`/admin/users?search=${search}&role=${role}&page=${page}&limit=20`).then(r => r.data),
    { keepPreviousData: true }
  );

  const toggleMutation = useMutation(
    (id) => api.put(`/admin/users/${id}/toggle-status`),
    {
      onSuccess: ({ data }) => {
        toast.success(data.message);
        qc.invalidateQueries('admin-users');
      },
    }
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, marginBottom: 4 }}>Manage Users</h1>
          <p style={{ color: '#5a6a78', fontSize: 14 }}>{data?.total?.toLocaleString()} total users</p>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
        <div className="search-box" style={{ flex: 1, maxWidth: 360 }}>
          <Search size={15} className="search-icon" />
          <input
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            className="form-control"
            style={{ paddingLeft: 38 }}
            placeholder="Search by name, email, or phone..."
          />
        </div>
        <select value={role} onChange={e => { setRole(e.target.value); setPage(1); }} className="form-control" style={{ width: 160 }}>
          <option value="">All Roles</option>
          <option value="user">User</option>
          <option value="admin">Admin</option>
          <option value="conductor">Conductor</option>
        </select>
      </div>

      <div className="card">
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Concession</th>
                <th>Joined</th>
                <th>Last Login</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={8} style={{ textAlign: 'center', padding: 40 }}><div className="spinner" style={{ margin: '0 auto' }} /></td></tr>
              ) : data?.users?.map(user => (
                <tr key={user._id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'linear-gradient(135deg,#00d4aa,#0094ff)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: '#fff', flexShrink: 0 }}>
                        {user.name?.[0]?.toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 500 }}>{user.name}</div>
                        <div style={{ fontSize: 12, color: '#8fa3b1' }}>{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ fontSize: 13, color: '#5a6a78' }}>{user.phone}</td>
                  <td>
                    <span className={`badge ${user.role === 'admin' ? 'badge-danger' : user.role === 'conductor' ? 'badge-info' : 'badge-gray'}`} style={{ textTransform: 'capitalize', gap: 4 }}>
                      {user.role === 'admin' && <Shield size={10} />}
                      {user.role}
                    </span>
                  </td>
                  <td style={{ fontSize: 13, textTransform: 'capitalize', color: user.concessionCategory !== 'none' ? '#0094ff' : '#8fa3b1' }}>
                    {user.concessionCategory === 'none' ? '—' : user.concessionCategory}
                  </td>
                  <td style={{ fontSize: 12, color: '#8fa3b1' }}>{user.createdAt ? format(new Date(user.createdAt), 'MMM d, yyyy') : '—'}</td>
                  <td style={{ fontSize: 12, color: '#8fa3b1' }}>{user.lastLogin ? format(new Date(user.lastLogin), 'MMM d, HH:mm') : 'Never'}</td>
                  <td>
                    <span className={`badge ${user.isActive ? 'badge-success' : 'badge-danger'}`}>
                      {user.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <button
                      onClick={() => toggleMutation.mutate(user._id)}
                      disabled={toggleMutation.isLoading}
                      className={`btn btn-sm ${user.isActive ? 'btn-danger' : 'btn-outline'}`}
                      style={{ gap: 6 }}
                      title={user.isActive ? 'Deactivate user' : 'Activate user'}
                    >
                      {user.isActive ? <UserX size={13} /> : <UserCheck size={13} />}
                      {user.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
              {!isLoading && !data?.users?.length && (
                <tr><td colSpan={8} style={{ textAlign: 'center', padding: 40, color: '#8fa3b1' }}>No users found</td></tr>
              )}
            </tbody>
          </table>
        </div>
        {data?.pages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: 8, padding: 16 }}>
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn btn-sm btn-outline">← Prev</button>
            <span style={{ padding: '7px 14px', fontSize: 14, color: '#5a6a78' }}>Page {page} of {data.pages}</span>
            <button onClick={() => setPage(p => Math.min(data.pages, p + 1))} disabled={page === data.pages} className="btn btn-sm btn-outline">Next →</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageUsers;
