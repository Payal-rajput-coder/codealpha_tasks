import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { CreditCard, ChevronRight } from 'lucide-react';
import api from '../../utils/api';
import { format } from 'date-fns';

const PaymentHistory = () => {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useQuery(['payments', page], () =>
    api.get(`/payments/history?page=${page}&limit=15`).then(r => r.data)
  );

  const statusBadge = (s) => ({ paid: 'badge-success', failed: 'badge-danger', refunded: 'badge-warning', created: 'badge-gray' }[s] || 'badge-gray');

  return (
    <div className="container" style={{ paddingTop: 32, paddingBottom: 48 }}>
      <h1 style={{ fontSize: 26, marginBottom: 6 }}>Payment History</h1>
      <p style={{ color: '#5a6a78', marginBottom: 28 }}>All your transactions in one place</p>

      {isLoading ? <div className="loading-overlay"><div className="spinner" /></div> : (
        <div className="card">
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Transaction ID</th>
                  <th>Type</th>
                  <th>Gateway</th>
                  <th>Amount</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {data?.payments?.map(p => (
                  <tr key={p._id}>
                    <td><span style={{ fontFamily: 'Space Grotesk, monospace', fontSize: 12, color: '#5a6a78' }}>{p.transactionId}</span></td>
                    <td><span style={{ textTransform: 'capitalize', fontSize: 13 }}>{p.referenceType}</span></td>
                    <td><span style={{ textTransform: 'capitalize', fontSize: 13 }}>{p.gateway}</span></td>
                    <td><span style={{ fontWeight: 600, fontSize: 14 }}>₹{p.amount?.toFixed(0)}</span></td>
                    <td style={{ fontSize: 13, color: '#5a6a78' }}>{p.createdAt ? format(new Date(p.createdAt), 'MMM d, yyyy HH:mm') : '—'}</td>
                    <td><span className={`badge ${statusBadge(p.status)}`}>{p.status}</span></td>
                  </tr>
                ))}
                {!data?.payments?.length && (
                  <tr><td colSpan={6} style={{ textAlign: 'center', padding: '40px', color: '#8fa3b1' }}>No transactions yet</td></tr>
                )}
              </tbody>
            </table>
          </div>
          {data?.pages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, padding: 20 }}>
              {Array.from({ length: data.pages }, (_, i) => i + 1).map(p => (
                <button key={p} onClick={() => setPage(p)} className={`btn btn-sm ${page === p ? 'btn-primary' : 'btn-outline'}`}>{p}</button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
export default PaymentHistory;
