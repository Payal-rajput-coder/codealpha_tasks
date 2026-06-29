import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Bus, Menu, X, User, LogOut, Bell, ChevronDown } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="container" style={{ display: 'flex', alignItems: 'center', width: '100%' }}>
        <Link to={user ? (user.role === 'admin' ? '/admin' : '/dashboard') : '/'} className="navbar-brand">
          <Bus size={22} />
          BusPass<span style={{ color: '#fff', fontWeight: 400 }}>Cloud</span>
          <span className="brand-dot" />
        </Link>

        {/* Desktop Nav */}
        <div className="navbar-nav" style={{ display: 'flex' }}>
          {!user && (
            <>
              <NavLink to="/" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>Home</NavLink>
              <Link to="/login" className="btn btn-outline btn-sm" style={{ marginLeft: 8 }}>Sign In</Link>
              <Link to="/register" className="btn btn-primary btn-sm" style={{ marginLeft: 8 }}>Get Started</Link>
            </>
          )}

          {user && user.role === 'user' && (
            <>
              <NavLink to="/search" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>Find Bus</NavLink>
              <NavLink to="/bookings" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>Bookings</NavLink>
              <NavLink to="/passes" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>My Passes</NavLink>
            </>
          )}

          {user && (
            <div style={{ position: 'relative', marginLeft: 8 }}>
              <button
                onClick={() => setDropOpen(!dropOpen)}
                style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(0,212,170,0.1)', border: 'none', borderRadius: 8, padding: '7px 14px', cursor: 'pointer', color: '#fff' }}
              >
                <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'linear-gradient(135deg,#00d4aa,#0094ff)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700 }}>
                  {user.name?.[0]?.toUpperCase()}
                </div>
                <span style={{ fontSize: 14 }}>{user.name?.split(' ')[0]}</span>
                <ChevronDown size={14} />
              </button>

              {dropOpen && (
                <div style={{ position: 'absolute', right: 0, top: '100%', marginTop: 8, background: '#fff', borderRadius: 10, boxShadow: '0 8px 32px rgba(0,0,0,0.15)', minWidth: 180, zIndex: 200, overflow: 'hidden' }}>
                  <Link to="/profile" onClick={() => setDropOpen(false)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', color: '#2c3e50', textDecoration: 'none', fontSize: 14, borderBottom: '1px solid #f0f4f8' }}>
                    <User size={15} /> My Profile
                  </Link>
                  {user.role === 'admin' && (
                    <Link to="/admin" onClick={() => setDropOpen(false)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', color: '#2c3e50', textDecoration: 'none', fontSize: 14, borderBottom: '1px solid #f0f4f8' }}>
                      Admin Panel
                    </Link>
                  )}
                  <button onClick={handleLogout} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', color: '#e74c3c', background: 'none', border: 'none', cursor: 'pointer', width: '100%', fontSize: 14 }}>
                    <LogOut size={15} /> Sign Out
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {dropOpen && <div onClick={() => setDropOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 99 }} />}
    </nav>
  );
};

export default Navbar;
