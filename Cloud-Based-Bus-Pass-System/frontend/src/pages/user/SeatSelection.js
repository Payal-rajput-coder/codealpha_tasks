import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from 'react-query';
import { io } from 'socket.io-client';
import { ArrowLeft, Info, User } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

const SeatSelection = () => {
  const { scheduleId } = useParams();
  const navigate = useNavigate();
  const bookingForm = JSON.parse(sessionStorage.getItem('bookingForm') || '{}');
  const passengerCount = bookingForm.passengers || 1;

  const [selected, setSelected] = useState([]);
  const [liveBooked, setLiveBooked] = useState([]);
  const [passengers, setPassengers] = useState(
    Array.from({ length: passengerCount }, (_, i) => ({ name: '', age: '', gender: 'male', concession: 'none', seatNumber: '' }))
  );

  const { data, isLoading } = useQuery(
    ['seats', scheduleId],
    () => api.get(`/schedules/${scheduleId}/seats`).then(r => r.data)
  );

  useEffect(() => {
    const socket = io(SOCKET_URL);
    socket.emit('join-schedule', scheduleId);
    socket.on('seats-updated', ({ releasedSeats, availableSeats }) => {
      if (releasedSeats) {
        setLiveBooked(prev => prev.filter(s => !releasedSeats.includes(s)));
      }
    });
    return () => socket.disconnect();
  }, [scheduleId]);

  const toggleSeat = (seat) => {
    if (seat.status === 'booked' || seat.status === 'reserved' || liveBooked.includes(seat.seatNumber)) return;
    setSelected(prev => {
      if (prev.includes(seat.seatNumber)) {
        return prev.filter(s => s !== seat.seatNumber);
      }
      if (prev.length >= passengerCount) {
        toast.error(`You can only select ${passengerCount} seat${passengerCount > 1 ? 's' : ''}`);
        return prev;
      }
      return [...prev, seat.seatNumber];
    });
  };

  const getSeatClass = (seat) => {
    if (liveBooked.includes(seat.seatNumber) || seat.status === 'booked') return 'seat booked';
    if (seat.status === 'reserved') return 'seat reserved';
    if (selected.includes(seat.seatNumber)) return 'seat selected';
    if (seat.isDisabled) return 'seat disabled-seat';
    return 'seat available';
  };

  // Group seats into rows of 4 (2+aisle+2)
  const rows = [];
  if (data?.seats) {
    const seats = [...data.seats];
    while (seats.length > 0) rows.push(seats.splice(0, 4));
  }

  const handleContinue = () => {
    if (selected.length < passengerCount) {
      toast.error(`Please select ${passengerCount} seat${passengerCount > 1 ? 's' : ''}`);
      return;
    }
    const filled = passengers.map((p, i) => ({ ...p, seatNumber: selected[i] }));
    if (filled.some(p => !p.name || !p.age)) {
      toast.error('Please fill in all passenger details');
      return;
    }
    sessionStorage.setItem('bookingPassengers', JSON.stringify(filled));
    sessionStorage.setItem('selectedSeats', JSON.stringify(selected));
    navigate(`/book/new/checkout`);
  };

  return (
    <div className="container" style={{ paddingTop: 32, paddingBottom: 48, maxWidth: 960 }}>
      <button onClick={() => navigate(-1)} className="btn btn-ghost btn-sm" style={{ marginBottom: 20, gap: 6 }}>
        <ArrowLeft size={16} /> Back to results
      </button>

      <h1 style={{ fontSize: 24, marginBottom: 4 }}>Select Seats</h1>
      <p style={{ color: '#5a6a78', marginBottom: 28 }}>Choose {passengerCount} seat{passengerCount > 1 ? 's' : ''} for your journey</p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24 }}>
        {/* Seat Map */}
        <div className="card card-body">
          {/* Legend */}
          <div style={{ display: 'flex', gap: 20, marginBottom: 24, flexWrap: 'wrap' }}>
            {[
              { cls: 'seat available', label: 'Available' },
              { cls: 'seat selected', label: 'Selected' },
              { cls: 'seat booked', label: 'Booked' },
              { cls: 'seat reserved', label: 'Held' },
              { cls: 'seat disabled-seat', label: 'Accessible' },
            ].map(({ cls, label }) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div className={cls} style={{ width: 24, height: 24, cursor: 'default', fontSize: 8 }} />
                <span style={{ fontSize: 12, color: '#5a6a78' }}>{label}</span>
              </div>
            ))}
          </div>

          {/* Bus front */}
          <div style={{ textAlign: 'center', marginBottom: 20 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 20px', background: '#0d1b2a', borderRadius: 8, color: '#fff', fontSize: 13 }}>
              🚌 Driver <span style={{ color: '#8fa3b1', marginLeft: 8 }}>FRONT</span>
            </div>
          </div>

          {isLoading ? (
            <div className="loading-overlay"><div className="spinner" /></div>
          ) : (
            <div className="seat-map" style={{ maxWidth: 280, margin: '0 auto' }}>
              {rows.map((row, rIdx) => (
                <div key={rIdx} className="seat-row">
                  {row.slice(0, 2).map(seat => (
                    <div key={seat.seatNumber} className={getSeatClass(seat)} onClick={() => toggleSeat(seat)} title={seat.seatNumber}>
                      {seat.seatNumber}
                    </div>
                  ))}
                  <div className="seat-aisle" />
                  {row.slice(2).map(seat => (
                    <div key={seat.seatNumber} className={getSeatClass(seat)} onClick={() => toggleSeat(seat)} title={seat.seatNumber}>
                      {seat.seatNumber}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}

          <div style={{ marginTop: 20, padding: '12px 16px', background: '#f0f4f8', borderRadius: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Info size={14} color="#8fa3b1" />
            <span style={{ fontSize: 12, color: '#5a6a78' }}>Selected: <strong style={{ color: '#00d4aa' }}>{selected.join(', ') || 'None'}</strong> · {data?.availableSeats ?? '—'} seats remaining</span>
          </div>
        </div>

        {/* Passenger Details */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {passengers.map((p, i) => (
            <div key={i} className="card card-body">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: selected[i] ? 'rgba(0,212,170,0.15)' : '#f0f4f8', border: `2px solid ${selected[i] ? '#00d4aa' : '#dce3ea'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: selected[i] ? '#00d4aa' : '#8fa3b1' }}>
                  {i + 1}
                </div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>Passenger {i + 1}</div>
                  {selected[i] && <div style={{ fontSize: 12, color: '#00d4aa' }}>Seat {selected[i]}</div>}
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 12 }}>
                <label className="form-label">Full Name</label>
                <input value={p.name} onChange={e => { const arr = [...passengers]; arr[i].name = e.target.value; setPassengers(arr); }} className="form-control" placeholder="Name on ticket" />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Age</label>
                  <input type="number" value={p.age} onChange={e => { const arr = [...passengers]; arr[i].age = e.target.value; setPassengers(arr); }} className="form-control" min={1} max={120} />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Gender</label>
                  <select value={p.gender} onChange={e => { const arr = [...passengers]; arr[i].gender = e.target.value; setPassengers(arr); }} className="form-control">
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
              <div className="form-group" style={{ marginTop: 10, marginBottom: 0 }}>
                <label className="form-label">Concession</label>
                <select value={p.concession} onChange={e => { const arr = [...passengers]; arr[i].concession = e.target.value; setPassengers(arr); }} className="form-control">
                  <option value="none">None (Full fare)</option>
                  <option value="student">Student (50% off)</option>
                  <option value="senior">Senior (50% off)</option>
                  <option value="disabled">Disabled (75% off)</option>
                </select>
              </div>
            </div>
          ))}

          <button onClick={handleContinue} className="btn btn-primary btn-lg btn-full">
            Continue to Payment <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default SeatSelection;
