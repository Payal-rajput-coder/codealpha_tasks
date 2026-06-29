import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { QueryClient, QueryClientProvider } from 'react-query';
import { AuthProvider, useAuth } from './context/AuthContext';
import './styles/global.css';

// Layouts
import UserLayout from './components/shared/UserLayout';
import AdminLayout from './components/shared/AdminLayout';
import PublicLayout from './components/shared/PublicLayout';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';
import VerifyEmail from './pages/auth/VerifyEmail';

// Public Pages
import Home from './pages/Home';

// User Pages
import Dashboard from './pages/user/Dashboard';
import SearchRoutes from './pages/user/SearchRoutes';
import SeatSelection from './pages/user/SeatSelection';
import Checkout from './pages/user/Checkout';
import BookingSuccess from './pages/user/BookingSuccess';
import MyBookings from './pages/user/MyBookings';
import BookingDetail from './pages/user/BookingDetail';
import MyPasses from './pages/user/MyPasses';
import BuyPass from './pages/user/BuyPass';
import PassDetail from './pages/user/PassDetail';
import PaymentHistory from './pages/user/PaymentHistory';
import Profile from './pages/user/Profile';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageRoutes from './pages/admin/ManageRoutes';
import ManageBuses from './pages/admin/ManageBuses';
import ManageSchedules from './pages/admin/ManageSchedules';
import ManageUsers from './pages/admin/ManageUsers';
import ManageBookings from './pages/admin/ManageBookings';
import ManagePasses from './pages/admin/ManagePasses';
import Analytics from './pages/admin/Analytics';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 30000, refetchOnWindowFocus: false },
  },
});

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
      <div className="spinner" />
    </div>
  );
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return children;
};

const PublicOnlyRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />;
  return children;
};

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/verify-email/:token" element={<VerifyEmail />} />
      </Route>

      {/* Auth */}
      <Route path="/login" element={<PublicOnlyRoute><Login /></PublicOnlyRoute>} />
      <Route path="/register" element={<PublicOnlyRoute><Register /></PublicOnlyRoute>} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />

      {/* User */}
      <Route element={<ProtectedRoute allowedRoles={['user', 'admin']}><UserLayout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/search" element={<SearchRoutes />} />
        <Route path="/book/:scheduleId/seats" element={<SeatSelection />} />
        <Route path="/book/:bookingId/checkout" element={<Checkout />} />
        <Route path="/booking-success/:bookingId" element={<BookingSuccess />} />
        <Route path="/bookings" element={<MyBookings />} />
        <Route path="/bookings/:id" element={<BookingDetail />} />
        <Route path="/passes" element={<MyPasses />} />
        <Route path="/passes/buy" element={<BuyPass />} />
        <Route path="/passes/:id" element={<PassDetail />} />
        <Route path="/payments" element={<PaymentHistory />} />
        <Route path="/profile" element={<Profile />} />
      </Route>

      {/* Admin */}
      <Route element={<ProtectedRoute allowedRoles={['admin']}><AdminLayout /></ProtectedRoute>}>
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/routes" element={<ManageRoutes />} />
        <Route path="/admin/buses" element={<ManageBuses />} />
        <Route path="/admin/schedules" element={<ManageSchedules />} />
        <Route path="/admin/users" element={<ManageUsers />} />
        <Route path="/admin/bookings" element={<ManageBookings />} />
        <Route path="/admin/passes" element={<ManagePasses />} />
        <Route path="/admin/analytics" element={<Analytics />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router>
          <AppRoutes />
          <Toaster
            position="top-right"
            toastOptions={{
              style: { fontFamily: 'Inter, sans-serif', fontSize: '14px', borderRadius: '8px' },
              success: { iconTheme: { primary: '#00d4aa', secondary: '#fff' } },
            }}
          />
        </Router>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
