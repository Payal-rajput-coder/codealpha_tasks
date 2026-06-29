import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Route, Bus, Calendar, Users,
  Ticket, CreditCard, BarChart2, LogOut, Menu, X, Settings
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Navbar from './Navbar';

const navItems = [
  { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/admin/routes', icon: Route, label: 'Routes' },
  { to: '/admin/buses', icon: Bus, label: 'Buses' },
  { to: '/admin/schedules', icon: Calendar, label: 'Schedules' },
  { to: '/admin/users', icon: Users, label: 'Users' },
  { to: '/admin/bookings', icon: Ticket, label: 'Bookings' },
  { to: '/admin/passes', icon: CreditCard, label: 'Passes' },
  { to: '/admin/analytics', icon: BarChart2, label: 'Analytics' },
];

const AdminLayout = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => { await logout(); navigate('/login'); };

  return (
    <div>
      <Navbar />
      <div style={{ display: 'flex' }}>
        {/* Sidebar */}
        <aside className={`sidebar${sidebarOpen ? ' open' : ''}`}>
          <div style={{ padding: '8px 16px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600 }}>Admin Panel</span>
          </div>

          {navItems.map(({ to, icon: Icon, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `sidebar-item${isActive ? ' active' : ''}`}
            >
              <Icon size={17} />
              {label}
            </NavLink>
          ))}

          <div style={{ marginTop: 'auto', padding: '16px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            <button
              onClick={handleLogout}
              style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#8fa3b1', background: 'none', border: 'none', cursor: 'pointer', fontSize: 14, fontWeight: 500, padding: '10px 8px', width: '100%', borderRadius: 6, transition: 'all 0.2s' }}
              onMouseOver={(e) => e.currentTarget.style.color = '#e74c3c'}
              onMouseOut={(e) => e.currentTarget.style.color = '#8fa3b1'}
            >
              <LogOut size={17} /> Sign Out
            </button>
          </div>
        </aside>

        {/* Main */}
        <main className="main-content" style={{ flex: 1 }}>
          <Outlet />
        </main>
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 49 }}
        />
      )}
    </div>
  );
};

export default AdminLayout;
