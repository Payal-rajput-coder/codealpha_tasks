import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from 'react-query';
import { Search, MapPin, Calendar, ArrowRight, Clock, Users, Filter } from 'lucide-react';
import api from '../../utils/api';
import { format } from 'date-fns';

const SearchRoutes = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ routeId: '', date: format(new Date(), 'yyyy-MM-dd'), passengers: 1 });
  const [searched, setSearched] = useState(false);

  const { data: routes } = useQuery('routes', () => api.get('/routes').then(r => r.data));

  const { data: schedules, isLoading, refetch } = useQuery(
    ['schedules', form],
    () => api.get(`/schedules?routeId=${form.routeId}&date=${form.date}`).then(r => r.data),
    { enabled: false }
  );

  const handleSearch = (e) => {
    e.preventDefault();
    setSearched(true);
    refetch();
  };

  const handleBook = (schedule) => {
    sessionStorage.setItem('bookingForm', JSON.stringify({ scheduleId: schedule._id, passengers: form.passengers, schedule }));
    navigate(`/book/${schedule._id}/seats`);
  };

  const getAvailabilityColor = (avail, total) => {
    const pct = avail / total;
    if (pct > 0.5) return '#27ae60';
    if (pct > 0.2) return '#ffb300';
    return '#e74c3c';
  };

  return (
    <div style={{ background: '#f0f4f8', minHeight: '100vh' }}>
      {/* Search Header */}
      <div style={{ background: 'linear-gradient(135deg, #0d1b2a, #0f3460)', padding: '40px 0' }}>
        <div className="container">
          <h1 style={{ color: '#fff', fontSize: 28, marginBottom: 24 }}>Find your bus</h1>
          <form onSubmit={handleSearch}>
            <div style={{ background: '#fff', borderRadius: 14, padding: 20, display: 'grid', gridTemplateColumns: '1fr 180px 100px auto', gap: 16, alignItems: 'end', boxShadow: '0 8px 32px rgba(0,0,0,0.2)' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ color: '#5a6a78' }}>Route</label>
                <div style={{ position: 'relative' }}>
                  <MapPin size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#8fa3b1' }} />
                  <select value={form.routeId} onChange={e => setForm({ ...form, routeId: e.target.value })} className="form-control" style={{ paddingLeft: 36 }} required>
                    <option value="">Select route...</option>
                    {routes?.routes?.map(r => (
                      <option key={r._id} value={r._id}>{r.routeNumber} — {r.origin.name} to {r.destination.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ color: '#5a6a78' }}>Date</label>
                <div style={{ position: 'relative' }}>
                  <Calendar size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#8fa3b1' }} />
                  <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} className="form-control" style={{ paddingLeft: 36 }} min={format(new Date(), 'yyyy-MM-dd')} required />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ color: '#5a6a78' }}>Passengers</label>
                <div style={{ position: 'relative' }}>
                  <Users size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#8fa3b1' }} />
                  <input type="number" value={form.passengers} onChange={e => setForm({ ...form, passengers: parseInt(e.target.value) })} className="form-control" style={{ paddingLeft: 36 }} min={1} max={6} required />
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-lg" style={{ whiteSpace: 'nowrap', gap: 8 }}>
                <Search size={18} /> Search
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Results */}
      <div className="container" style={{ paddingTop: 32, paddingBottom: 48 }}>
        {!searched && (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#8fa3b1' }}>
            <Search size={48} style={{ margin: '0 auto 16px', opacity: 0.3 }} />
            <p style={{ fontSize: 16 }}>Select a route and date to see available schedules</p>
          </div>
        )}

        {isLoading && (
          <div className="loading-overlay"><div className="spinner" /></div>
        )}

        {searched && !isLoading && schedules && (
          <>
            <div style={{ marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: 18 }}>
                {schedules.count} schedule{schedules.count !== 1 ? 's' : ''} found
                {form.date && <span style={{ color: '#8fa3b1', fontWeight: 400 }}> for {format(new Date(form.date + 'T00:00:00'), 'MMMM d, yyyy')}</span>}
              </h2>
            </div>

            {schedules.schedules?.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 0', background: '#fff', borderRadius: 14 }}>
                <p style={{ color: '#8fa3b1', fontSize: 15 }}>No schedules available for the selected route and date.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {schedules.schedules?.map(schedule => {
                  const availColor = getAvailabilityColor(schedule.availableSeats, schedule.bus?.totalSeats || 40);
                  const isFull = schedule.availableSeats === 0;
                  return (
                    <div key={schedule._id} className="card" style={{ overflow: 'visible' }}>
                      <div style={{ padding: '20px 24px', display: 'grid', gridTemplateColumns: '1fr auto auto auto', gap: 24, alignItems: 'center' }}>
                        {/* Route info */}
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                            <span style={{ fontSize: 22, fontWeight: 700, fontFamily: 'Space Grotesk, sans-serif', color: '#0d1b2a' }}>{schedule.departureTime}</span>
                            <div className="route-path" style={{ margin: 0, flex: 1 }}>
                              <div className="route-path-line" />
                            </div>
                            <span style={{ fontSize: 22, fontWeight: 700, fontFamily: 'Space Grotesk, sans-serif', color: '#0d1b2a' }}>{schedule.arrivalTime}</span>
                          </div>
                          <div style={{ display: 'flex', gap: 20, fontSize: 13, color: '#5a6a78' }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Clock size={13} /> {schedule.route?.estimatedDuration} min</span>
                            <span>🚌 {schedule.bus?.type}</span>
                            <span>{schedule.route?.routeNumber}</span>
                            {schedule.bus?.amenities?.includes('ac') && <span>❄️ AC</span>}
                            {schedule.bus?.amenities?.includes('wifi') && <span>📶 WiFi</span>}
                          </div>
                        </div>

                        {/* Fare */}
                        <div style={{ textAlign: 'center' }}>
                          <div style={{ fontSize: 22, fontWeight: 700, color: '#0d1b2a' }}>₹{schedule.route?.fare?.baseFare * form.passengers}</div>
                          <div style={{ fontSize: 12, color: '#8fa3b1' }}>for {form.passengers} pax</div>
                        </div>

                        {/* Availability */}
                        <div style={{ textAlign: 'center', minWidth: 100 }}>
                          <div style={{ fontSize: 16, fontWeight: 700, color: availColor }}>{schedule.availableSeats}</div>
                          <div style={{ fontSize: 11, color: '#8fa3b1' }}>seats left</div>
                          <div className="progress" style={{ marginTop: 6, width: 80 }}>
                            <div className="progress-bar" style={{ width: `${(schedule.availableSeats / (schedule.bus?.totalSeats || 40)) * 100}%`, background: availColor }} />
                          </div>
                        </div>

                        {/* Book button */}
                        <button
                          onClick={() => !isFull && handleBook(schedule)}
                          disabled={isFull}
                          className="btn btn-primary"
                          style={{ minWidth: 120 }}
                        >
                          {isFull ? 'Full' : <>Select Seats <ArrowRight size={14} /></>}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default SearchRoutes;
