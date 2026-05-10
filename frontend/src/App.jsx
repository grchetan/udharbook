// =============================================
// App.jsx - Main App with Routes
// =============================================

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { useEffect, useState } from 'react';
import { entryService } from './services/api';
import { scheduleAllReminders } from './services/notificationService';

// Layout
import Layout from './components/Navbar/Layout';

// Pages
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Entries from './pages/Entries';
import AddEntry from './pages/AddEntry';
import EntryDetail from './pages/EntryDetail';
import Reminders from './pages/Reminders';
import Contacts from './pages/Contacts';
import Settings from './pages/Settings';

// CSS
import './css/global.css';

// =============================================
// PROTECTED ROUTE - Login required
// =============================================
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p style={{ color: 'var(--text-muted)', marginTop: '12px' }}>UdharBook load ho raha hai...</p>
      </div>
    );
  }
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
};

// =============================================
// PUBLIC ROUTE - Already logged in toh dashboard
// =============================================
const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;
  return children;
};

// =============================================
// APP INNER - Reminders schedule karo
// =============================================
const AppInner = () => {
  const { isAuthenticated } = useAuth();
  const [overdueCount, setOverdueCount] = useState(0);

  useEffect(() => {
    if (!isAuthenticated) return;

    // Entries load karo aur reminders schedule karo
    const initReminders = async () => {
      try {
        const data = await entryService.getAll({ status: 'unpaid', limit: 200 });
        const entries = data.entries || [];
        scheduleAllReminders(entries);

        // Overdue count
        const overdue = entries.filter(e =>
          e.status !== 'paid' && new Date(e.dueDate) < new Date()
        );
        setOverdueCount(overdue.length);
      } catch (err) {
        console.log('Reminders schedule nahi ho sake:', err.message);
      }
    };

    initReminders();
  }, [isAuthenticated]);

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/signup" element={<PublicRoute><Signup /></PublicRoute>} />

      {/* Protected Routes - Layout ke andar */}
      <Route path="/" element={
        <ProtectedRoute>
          <Layout overdueCount={overdueCount} />
        </ProtectedRoute>
      }>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="entries" element={<Entries />} />
        <Route path="entries/:id" element={<EntryDetail />} />
        <Route path="entries/edit/:id" element={<AddEntry />} />
        <Route path="add-entry" element={<AddEntry />} />
        <Route path="reminders" element={<Reminders />} />
        <Route path="contacts" element={<Contacts />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      {/* 404 */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

// =============================================
// MAIN APP
// =============================================
function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        {/* Toast Notifications */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              background: '#1a1a2e',
              color: '#f0f0ff',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '12px',
              fontSize: '0.88rem',
              fontFamily: 'DM Sans, sans-serif',
              boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
            },
            success: { iconTheme: { primary: '#22d3a5', secondary: '#1a1a2e' } },
            error: { iconTheme: { primary: '#ff5757', secondary: '#1a1a2e' } },
          }}
        />
        <AppInner />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
