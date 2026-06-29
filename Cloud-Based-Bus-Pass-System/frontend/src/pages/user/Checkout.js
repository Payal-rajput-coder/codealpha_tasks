import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, Shield, ChevronRight, CheckCircle } from 'lucide-react';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const Checkout = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [booking, setBooking] = useState(null);

  const bookingForm = JSON.parse(sessionStorage.getItem('bookingForm') || '{}');
  const passengers = JSON.parse(sessionStorage.getItem('bookingPassengers') || '[]');

  useEffect(() => {
    if (!bookingForm.scheduleId || !passengers.length) {
      navigate('/search');
    }
  }, []);

  const baseFare = bookingForm.schedule?.route?.fare?.baseFare || 0;
  const totalBase = passengers.reduce((sum, p) => {
    const discount = p.concession !== 'none' ? (p.concession === 'student' ? 0.5 : p.concession === 'senior' ? 0.5 : 0.25) : 1;
    return sum + baseFare * discount;
  }, 0);
  const tax = totalBase * 0.05;
  const total = totalBase + tax;

  const createBookingAndPay = async () => {
    setLoading(true);
    try {
      // 1. Create booking
      const { data: bookingData } = await api.post('/bookings', {
        scheduleId: bookingForm.scheduleId,
        boardingStop: bookingForm.schedule?.route?.origin?.name,
        droppingStop: bookingForm.schedule?.route?.destination?.name,
        passengers,
      });

      const createdBooking = bookingData.booking;

      // 2. Create payment order
      const { data: orderData } = await api.post('/payments/razorpay/create-order', {
        amount: createdBooking.totalAmount,
        referenceType: 'booking',
        referenceId: createdBooking._id,
      });

      // 3. Open Razorpay
      const options = {
        key: orderData.key,
        amount: orderData.order.amount,
        currency: 'INR',
        name: 'BusPass Cloud',
        description: `Booking ${createdBooking.bookingId}`,
        order_id: orderData.order.id,
        prefill: { name: user.name, email: user.email, contact: user.phone },
        theme: { color: '#00d4aa' },
        handler: async (response) => {
          try {
            // 4. Verify payment
            await api.post('/payments/razorpay/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            // 5. Confirm booking
            await api.put(`/bookings/${createdBooking._id}/confirm`, {
              paymentId: response.razorpay_payment_id,
              paymentOrderId: response.razorpay_order_id,
            });

            // Clear session storage
            sessionStorage.removeItem('bookingForm');
            sessionStorage.removeItem('bookingPassengers');
            sessionStorage.removeItem('selectedSeats');

            navigate(`/booking-success/${createdBooking._id}`);
          } catch {
            toast.error('Payment verification failed. Contact support.');
          }
        },
        modal: { ondismiss: () => toast.error('Payment cancelled') },
      };

      if (window.Razorpay) {
        const rzp = new window.Razorpay(options);
        rzp.open();
      } else {
        toast.error('Payment gateway not loaded. Please refresh.');
      }
    } catch {
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ paddingTop: 32, paddingBottom: 48, maxWidth: 860 }}>
      <h1 style={{ fontSize: 26, marginBottom: 6 }}>Checkout</h1>
      <p style={{ color: '#5a6a78', marginBottom: 32 }}>Review your booking and complete payment</p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24 }}>
        {/* Left */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Trip Summary */}
          <div className="card card-body">
            <h3 style={{ fontSize: 16, marginBottom: 16 }}>Trip Details</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 22, fontWeight: 700 }}>{bookingForm.schedule?.departureTime}</div>
                <div style={{ fontSize: 12, color: '#8fa3b1' }}>{bookingForm.schedule?.route?.origin?.name}</div>
              </div>
              <div style={{ flex: 1, height: 2, background: 'linear-gradient(90deg, #00d4aa, #0094ff)', position: 'relative' }}>
                <div style={{ position: 'absolute', right: -4, top: -4, width: 10, height: 10, borderTop: '2px solid #0094ff', borderRight: '2px solid #0094ff', transform: 'rotate(45deg)' }} />
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 22, fontWeight: 700 }}>{bookingForm.schedule?.arrivalTime}</div>
                <div style={{ fontSize: 12, color: '#8fa3b1' }}>{bookingForm.schedule?.route?.destination?.name}</div>
              </div>
            </div>
            <div style={{ background: '#f8fbff', borderRadius: 8, padding: '12px 16px', fontSize: 13, color: '#5a6a78' }}>
              Bus: {bookingForm.schedule?.bus?.busNumber} · {bookingForm.schedule?.bus?.type}
            </div>
          </div>

          {/* Passengers */}
          <div className="card card-body">
            <h3 style={{ fontSize: 16, marginBottom: 16 }}>Passengers ({passengers.length})</h3>
            {passengers.map((p, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: i < passengers.length - 1 ? '1px solid #f0f4f8' : 'none' }}>
                <div>
                  <div style={{ fontWeight: 500, fontSize: 14 }}>{p.name || `Passenger ${i + 1}`}</div>
                  <div style={{ fontSize: 12, color: '#8fa3b1' }}>Seat {p.seatNumber} · Age {p.age}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  {p.concession !== 'none' && <div style={{ fontSize: 11, color: '#00d4aa' }}>{p.concession} discount</div>}
                  <div style={{ fontWeight: 600, fontSize: 14 }}>₹{(baseFare * (p.concession === 'student' || p.concession === 'senior' ? 0.5 : p.concession === 'disabled' ? 0.25 : 1)).toFixed(0)}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Payment Method */}
          <div className="card card-body">
            <h3 style={{ fontSize: 16, marginBottom: 16 }}>Payment Method</h3>
            {[
              { value: 'razorpay', label: 'Razorpay', desc: 'UPI, Cards, Net Banking, Wallets', badge: 'Recommended' },
              { value: 'stripe', label: 'Stripe', desc: 'International Cards' },
            ].map(({ value, label, desc, badge }) => (
              <div key={value} onClick={() => setPaymentMethod(value)}
                style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px', borderRadius: 10, border: `2px solid ${paymentMethod === value ? '#00d4aa' : '#dce3ea'}`, background: paymentMethod === value ? 'rgba(0,212,170,0.04)' : '#fff', cursor: 'pointer', marginBottom: 10, transition: 'all 0.15s' }}
              >
                <div style={{ width: 20, height: 20, borderRadius: '50%', border: `2px solid ${paymentMethod === value ? '#00d4aa' : '#dce3ea'}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {paymentMethod === value && <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#00d4aa' }} />}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontWeight: 500, fontSize: 14 }}>{label}</span>
                    {badge && <span className="badge badge-success" style={{ fontSize: 10 }}>{badge}</span>}
                  </div>
                  <span style={{ fontSize: 12, color: '#8fa3b1' }}>{desc}</span>
                </div>
                <CreditCard size={18} color="#8fa3b1" />
              </div>
            ))}
          </div>
        </div>

        {/* Order Summary */}
        <div style={{ position: 'sticky', top: 90, height: 'fit-content', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card card-body">
            <h3 style={{ fontSize: 16, marginBottom: 20 }}>Order Summary</h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, color: '#5a6a78' }}>
                <span>Base fare ({passengers.length} passenger{passengers.length > 1 ? 's' : ''})</span>
                <span>₹{totalBase.toFixed(0)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, color: '#5a6a78' }}>
                <span>GST (5%)</span>
                <span>₹{tax.toFixed(0)}</span>
              </div>
              <div style={{ height: 1, background: '#f0f4f8', margin: '4px 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 18, fontWeight: 700 }}>
                <span>Total</span>
                <span style={{ color: '#0d1b2a' }}>₹{total.toFixed(0)}</span>
              </div>
            </div>

            <button onClick={createBookingAndPay} disabled={loading} className="btn btn-primary btn-full btn-lg" style={{ marginTop: 24, gap: 10 }}>
              {loading ? <><div className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> Processing...</> : <>Pay ₹{total.toFixed(0)} <ChevronRight size={16} /></>}
            </button>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 16, color: '#8fa3b1', fontSize: 12 }}>
              <Shield size={13} />
              Secured by 256-bit SSL encryption
            </div>
          </div>

          <div style={{ background: '#f0fdf9', border: '1px solid #bbf7e8', borderRadius: 10, padding: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 500, color: '#065f46', marginBottom: 8 }}>✓ Cancellation Policy</div>
            <ul style={{ paddingLeft: 16, fontSize: 12, color: '#047857', lineHeight: 1.8, margin: 0 }}>
              <li>70% refund if cancelled 24+ hours before departure</li>
              <li>No refund within 24 hours of departure</li>
              <li>Refund processed in 3-5 business days</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Load Razorpay script */}
      <script src="https://checkout.razorpay.com/v1/checkout.js" />
    </div>
  );
};

export default Checkout;
