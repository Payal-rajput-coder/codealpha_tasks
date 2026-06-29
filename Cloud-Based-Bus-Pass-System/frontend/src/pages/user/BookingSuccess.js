import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import { CheckCircle, Download, ArrowRight } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import api from '../../utils/api';
import { format } from 'date-fns';

const BookingSuccess = () => {
  const { bookingId } = useParams();
  const { data } = useQuery(['booking', bookingId], () =>
    api.get(`/bookings/${bookingId}/ticket`).then(r => r.data)
  );
  const booking = data?.booking;

  if (!booking) return <div className="loading-overlay"><div className="spinner" /></div>;

  return (
    <div className="container" style={{ paddingTop: 40, paddingBottom: 60, maxWidth: 520, textAlign: 'center' }}>
      <CheckCircle size={64} color="#00d4aa" style={{ margin: '0 auto 20px' }} />
      <h1 style={{ fontSize: 28, marginBottom: 8 }}>Booking Confirmed!</h1>
      <p style={{ color: '#5a6a78', marginBottom: 32 }}>Your ticket has been sent to your email. Show the QR code below to the conductor.</p>

      <div className="ticket">
        <div className="ticket-header">
          <div style={{ fontSize: 20, fontWeight: 700 }}>{booking.route?.origin?.name} → {booking.route?.destination?.name}</div>
          <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)', marginTop: 6 }}>{booking.route?.routeNumber}</div>
        </div>
        <div className="ticket-body">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
            <div><div style={{ fontSize: 11, color: '#8fa3b1', textTransform: 'uppercase' }}>Date</div><div style={{ fontWeight: 600, marginTop: 4 }}>{booking.schedule?.date ? format(new Date(booking.schedule.date), 'MMM d, yyyy') : '—'}</div></div>
            <div><div style={{ fontSize: 11, color: '#8fa3b1', textTransform: 'uppercase' }}>Departure</div><div style={{ fontWeight: 600, marginTop: 4 }}>{booking.schedule?.departureTime}</div></div>
            <div><div style={{ fontSize: 11, color: '#8fa3b1', textTransform: 'uppercase' }}>Passengers</div><div style={{ fontWeight: 600, marginTop: 4 }}>{booking.totalPassengers}</div></div>
          </div>

          <div style={{ textAlign: 'center', padding: '20px 0', borderTop: '1px dashed #dce3ea', borderBottom: '1px dashed #dce3ea', margin: '16px 0' }}>
            {booking.qrCode ? (
              <img src={booking.qrCode} alt="QR Code" style={{ width: 180, height: 180 }} />
            ) : (
              <QRCodeSVG value={booking.bookingId} size={180} bgColor="#fff" fgColor="#0d1b2a" />
            )}
            <div style={{ fontSize: 12, color: '#8fa3b1', marginTop: 10 }}>Booking ID: {booking.bookingId}</div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16 }}>
            <div><div style={{ fontSize: 11, color: '#8fa3b1' }}>Seats</div><div style={{ fontWeight: 600, marginTop: 4 }}>{booking.passengers?.map(p => p.seatNumber).join(', ')}</div></div>
            <div style={{ textAlign: 'right' }}><div style={{ fontSize: 11, color: '#8fa3b1' }}>Total Paid</div><div style={{ fontWeight: 700, fontSize: 18, color: '#00d4aa', marginTop: 4 }}>₹{booking.totalAmount?.toFixed(0)}</div></div>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 12, marginTop: 28, justifyContent: 'center' }}>
        <Link to="/bookings" className="btn btn-outline">View All Bookings</Link>
        <Link to="/dashboard" className="btn btn-primary" style={{ gap: 8 }}>Go to Dashboard <ArrowRight size={15} /></Link>
      </div>
    </div>
  );
};
export default BookingSuccess;
