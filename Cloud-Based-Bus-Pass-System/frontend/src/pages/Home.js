import React from 'react';
import { Link } from 'react-router-dom';
import { Bus, Shield, Smartphone, Clock, Star, ArrowRight, QrCode, MapPin, CreditCard } from 'lucide-react';

const features = [
  { icon: QrCode, title: 'Digital QR Passes', desc: 'Encrypted QR codes stored securely in the cloud — never lose your ticket again.' },
  { icon: Shield, title: 'Bank-Grade Security', desc: 'JWT authentication, encrypted data, and role-based access keep your account safe.' },
  { icon: Clock, title: 'Real-Time Availability', desc: 'Live seat maps update instantly as others book, so you always see accurate availability.' },
  { icon: CreditCard, title: 'Flexible Passes', desc: 'Daily, weekly, monthly, or annual passes — with concession rates for students and seniors.' },
  { icon: Smartphone, title: 'Mobile-First Design', desc: 'Book from any device. Your passes sync across all your sessions instantly.' },
  { icon: MapPin, title: 'Route Coverage', desc: 'Hundreds of routes with stop-by-stop fare calculation and real-time schedule updates.' },
];

const stats = [
  { value: '500+', label: 'Routes Covered' },
  { value: '1M+', label: 'Tickets Issued' },
  { value: '99.9%', label: 'Uptime SLA' },
  { value: '4.8★', label: 'User Rating' },
];

const Home = () => {
  return (
    <div>
      {/* Hero */}
      <section className="hero">
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ maxWidth: 620 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(0,212,170,0.15)', border: '1px solid rgba(0,212,170,0.3)', borderRadius: 20, padding: '6px 16px', marginBottom: 24 }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#00d4aa', animation: 'pulse 2s infinite' }} />
              <span style={{ fontSize: 13, color: '#00d4aa', fontWeight: 500 }}>Now with real-time seat tracking</span>
            </div>

            <h1 style={{ fontSize: 'clamp(36px, 6vw, 60px)', color: '#fff', lineHeight: 1.1, marginBottom: 20 }}>
              Your bus pass,<br />
              <span style={{ background: 'linear-gradient(90deg, #00d4aa, #0094ff)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                always with you.
              </span>
            </h1>

            <p style={{ fontSize: 18, color: 'rgba(255,255,255,0.7)', lineHeight: 1.7, marginBottom: 36, maxWidth: 500 }}>
              Book tickets, manage passes, and scan QR codes — all from one cloud-powered platform. No paper, no queues, no hassle.
            </p>

            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
              <Link to="/register" className="btn btn-primary btn-lg" style={{ gap: 10 }}>
                Get Started Free <ArrowRight size={18} />
              </Link>
              <Link to="/search" className="btn btn-outline btn-lg" style={{ borderColor: 'rgba(255,255,255,0.3)', color: '#fff' }}>
                Find a Bus
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section style={{ background: '#0d1b2a', padding: '40px 0' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 32, textAlign: 'center' }}>
            {stats.map(({ value, label }) => (
              <div key={label}>
                <div style={{ fontSize: 32, fontWeight: 700, color: '#00d4aa', fontFamily: 'Space Grotesk, sans-serif' }}>{value}</div>
                <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.5)', marginTop: 4 }}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: '80px 0', background: '#f0f4f8' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 56 }}>
            <h2 style={{ fontSize: 36, marginBottom: 12 }}>Everything you need to travel smarter</h2>
            <p style={{ color: '#5a6a78', fontSize: 16, maxWidth: 480, margin: '0 auto' }}>
              Built for commuters who value their time — and for transit operators who need reliability.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24 }}>
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="card card-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={{ width: 48, height: 48, borderRadius: 12, background: 'linear-gradient(135deg, rgba(0,212,170,0.15), rgba(0,148,255,0.15))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon size={22} color="#00d4aa" />
                </div>
                <div>
                  <h3 style={{ fontSize: 17, marginBottom: 6 }}>{title}</h3>
                  <p style={{ color: '#5a6a78', fontSize: 14, lineHeight: 1.6 }}>{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section style={{ padding: '80px 0', background: '#fff' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 56 }}>
            <h2 style={{ fontSize: 36, marginBottom: 12 }}>Book in 3 steps</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 32, maxWidth: 860, margin: '0 auto' }}>
            {[
              { step: '01', title: 'Search your route', desc: 'Enter your origin and destination, pick a date, see available schedules.' },
              { step: '02', title: 'Choose seats & pay', desc: 'Pick your seats on the live map, pay securely with Razorpay or Stripe.' },
              { step: '03', title: 'Show your QR code', desc: 'Your encrypted QR ticket arrives instantly. Show it to the conductor and go.' },
            ].map(({ step, title, desc }) => (
              <div key={step} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 48, fontWeight: 700, fontFamily: 'Space Grotesk, sans-serif', background: 'linear-gradient(135deg, #00d4aa, #0094ff)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: 12 }}>{step}</div>
                <h3 style={{ fontSize: 18, marginBottom: 8 }}>{title}</h3>
                <p style={{ color: '#5a6a78', fontSize: 14, lineHeight: 1.6 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ background: 'linear-gradient(135deg, #0d1b2a, #0f3460)', padding: '80px 0', textAlign: 'center' }}>
        <div className="container">
          <h2 style={{ color: '#fff', fontSize: 36, marginBottom: 16 }}>Ready to ditch paper tickets?</h2>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 16, marginBottom: 36 }}>Join thousands of commuters already on BusPass Cloud.</p>
          <Link to="/register" className="btn btn-primary btn-lg">
            Create Your Free Account <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ background: '#0d1b2a', padding: '24px 0', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: 13 }}>© 2025 BusPass Cloud. All rights reserved.</div>
          <div style={{ display: 'flex', gap: 24 }}>
            {['Privacy', 'Terms', 'Support'].map((l) => (
              <a key={l} href="#" style={{ color: 'rgba(255,255,255,0.3)', fontSize: 13, textDecoration: 'none' }}>{l}</a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
