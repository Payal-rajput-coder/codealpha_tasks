import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { ArrowLeft, Download, X, CheckCircle, QrCode } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const BookingDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [showCancel, setShowCancel] = useState(false);
  const [cancelReason, setCancelReason] = useState('');

  const { data, isLoading } = useQuery(['booking-detail', id], () =>
    api.get(`/bookings/${id}`).then(r => r.data)
  );

  const cancelMutation = useMutation(
    () => api.put(`/bookings/${id}/cancel`, { reason: cancelReason }),
    {
      onSuccess: (res) => {
        toast.success(`Booking cancelled. Refund: ₹${res.data.refundAmount?.toFixed(0) || 0}`);
        qc.invalidateQueries(['booking-detail', id]);
        setShowCancel(false);
      },
    }
  );

  const booking = data?.booking;
  if (isLoading) return <div className="loading-overlay"><div className="spinner" /></div>;
  if (!booking) return <div className="container" style={{ paddingTop: 32 }}><p>Booking not found.</p></div>;

  const statusColor = { confirmed: '#27ae60', pending: '#ffb300', cancelled: '#e74c3c', completed: '#0094ff' }[booking.status] || '#8fa3b1';

  return (
    <div className="container" style={{ paddingTop: 32, paddingBottom: 48, maxWidth: 760 }}>
      <Link to="/bookings" className="btn btn-ghost btn-sm" style={{ marginBottom: 20, gap: 6 }}><ArrowLeft size={16} /> Back to Bookings</Link>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 24, marginBottom: 4 }}>Booking {booking.bookingId}</h1>
          <span style={{ padding: '4px 12px', borderRadius: 20, background: `${statusColor}18`, color: statusColor, fontSize: 13, fontWeight: 600 }}>{booking.status}</span>
        </div>
        {booking.status === 'confirmed' && (
          <div style={{ display: 'flex', gap: 10 }}>
            <Link to={`/bookings/${id}/ticket`} className="btn btn-outline btn-sm" style={{ gap: 6 }}><Download size={14} /> Download Ticket</Link>
            <button onClick={() => setShowCancel(true)} className="btn btn-danger btn-sm" style={{ gap: 6 }}><X size={14} /> Cancel</button>
          </div>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <div className="card card-body">
          <h3 style={{ fontSize: 15, marginBottom: 16 }}>Trip Info</h3>
          {[
            ['From', booking.boardingStop],
            ['To', booking.droppingStop],
            ['Date', booking.schedule?.date ? format(new Date(booking.schedule.date), 'MMMM d, yyyy') : '—'],
            ['Departure', booking.schedule?.departureTime],
            ['Arrival', booking.schedule?.arrivalTime],
            ['Route', booking.route?.routeNumber],
          ].map(([label, val]) => (
            <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f0f4f8', fontSize: 14 }}>
              <span style={{ color: '#8fa3b1' }}>{label}</span>
              <span style={{ fontWeight: 500 }}>{val || '—'}</span>
            </div>
          ))}
        </div>

        <div className="card card-body">
          <h3 style={{ fontSize: 15, marginBottom: 16 }}>Payment</h3>
          {[
            ['Base Fare', `₹${booking.baseFare?.toFixed(0)}`],
            ['Tax (5%)', `₹${booking.taxAmount?.toFixed(0)}`],
            ['Discount', booking.discountAmount > 0 ? `-₹${booking.discountAmount?.toFixed(0)}` : '—'],
            ['Total Paid', `₹${booking.totalAmount?.toFixed(0)}`],
            ['Payment Status', booking.paymentStatus],
            ['Method', booking.paymentMethod || '—'],
          ].map(([label, val]) => (
            <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f0f4f8', fontSize: 14 }}>
              <span style={{ color: '#8fa3b1' }}>{label}</span>
              <span style={{ fontWeight: label === 'Total Paid' ? 700 : 500, color: label === 'Total Paid' ? '#00d4aa' : '#0d1b2a' }}>{val}</span>
            </div>
          ))}
        </div>

        <div className="card card-body" style={{ gridColumn: '1 / -1' }}>
          <h3 style={{ fontSize: 15, marginBottom: 16 }}>Passengers</h3>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead><tr>{['Name', 'Age', 'Seat', 'Concession', 'Fare'].map(h => <th key={h} style={{ textAlign: 'left', padding: '8px 12px', fontSize: 12, color: '#8fa3b1', fontWeight: 600, textTransform: 'uppercase', background: '#f8fbff' }}>{h}</th>)}</tr></thead>
            <tbody>
              {booking.passengers?.map((p, i) => (
                <tr key={i}>
                  <td style={{ padding: '10px 12px', fontSize: 14, fontWeight: 500 }}>{p.name}</td>
                  <td style={{ padding: '10px 12px', fontSize: 14, color: '#5a6a78' }}>{p.age}</td>
                  <td style={{ padding: '10px 12px', fontSize: 14 }}><span style={{ background: '#f0fdf9', color: '#065f46', padding: '2px 8px', borderRadius: 4, fontSize: 12, fontWeight: 600 }}>{p.seatNumber}</span></td>
                  <td style={{ padding: '10px 12px', fontSize: 13, color: '#5a6a78' }}>{p.concession === 'none' ? 'Full fare' : p.concession}</td>
                  <td style={{ padding: '10px 12px', fontSize: 14, fontWeight: 600 }}>₹{p.fareAmount?.toFixed(0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {booking.qrCode && (
          <div className="card card-body" style={{ gridColumn: '1 / -1', textAlign: 'center' }}>
            <h3 style={{ fontSize: 15, marginBottom: 16 }}>Your QR Ticket</h3>
            <img src={booking.qrCode} alt="QR" style={{ width: 200, height: 200, border: '3px solid #00d4aa', borderRadius: 12, padding: 8 }} />
            <p style={{ color: '#8fa3b1', fontSize: 13, marginTop: 12 }}>Present this QR code to the conductor for verification</p>
          </div>
        )}
      </div>

      {/* Cancel Modal */}
      {showCancel && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 }}>
          <div style={{ background: '#fff', borderRadius: 16, padding: 32, maxWidth: 420, width: '90%' }}>
            <h3 style={{ marginBottom: 16 }}>Cancel Booking?</h3>
            <p style={{ color: '#5a6a78', fontSize: 14, marginBottom: 20 }}>Cancellation is subject to our refund policy. 70% refund applies if cancelled 24+ hours before departure.</p>
            <div className="form-group">
              <label className="form-label">Reason (optional)</label>
              <textarea value={cancelReason} onChange={e => setCancelReason(e.target.value)} className="form-control" rows={3} placeholder="Why are you cancelling?" style={{ resize: 'none' }} />
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <button onClick={() => setShowCancel(false)} className="btn btn-outline" style={{ flex: 1 }}>Keep Booking</button>
              <button onClick={() => cancelMutation.mutate()} disabled={cancelMutation.isLoading} className="btn btn-danger" style={{ flex: 1 }}>
                {cancelMutation.isLoading ? 'Cancelling...' : 'Yes, Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default BookingDetail;
