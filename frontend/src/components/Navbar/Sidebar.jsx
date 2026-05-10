// =============================================
// Sidebar Navigation Component
// =============================================

import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getInitials } from '../../utils/helpers';
import '../../css/sidebar.css';

// Navigation links
const navLinks = [
  { to: '/dashboard', icon: '📊', label: 'Dashboard' },
  { to: '/entries', icon: '📋', label: 'Saari Entries' },
  { to: '/add-entry', icon: '➕', label: 'Naya Udhar' },
  { to: '/reminders', icon: '🔔', label: 'Reminders' },
  { to: '/contacts', icon: '👥', label: 'Contacts' },
];

const bottomLinks = [
  { to: '/settings', icon: '⚙️', label: 'Settings' },
];

const Sidebar = ({ isOpen, onClose, overdueCount = 0 }) => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const handleLogout = () => {
    if (window.confirm('Logout karna chahte hain?')) {
      logout();
    }
  };

  return (
    <>
      {/* Mobile overlay */}
      <div
        className={`sidebar-overlay ${isOpen ? 'visible' : ''}`}
        onClick={onClose}
      />

      {/* Sidebar */}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>

        {/* Logo */}
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">💸</div>
          <div className="sidebar-logo-text">
            <span className="sidebar-logo-name">UdharBook</span>
            <span className="sidebar-logo-tagline">Smart Loan Manager</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">

          <span className="sidebar-section-label">Main Menu</span>

          {navLinks.map(link => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              onClick={onClose}
            >
              <span className="sidebar-link-icon">{link.icon}</span>
              {link.label}
              {/* Overdue badge - sirf reminders pe dikhao */}
              {link.to === '/reminders' && overdueCount > 0 && (
                <span className="sidebar-link-badge">{overdueCount > 99 ? '99+' : overdueCount}</span>
              )}
            </NavLink>
          ))}

          <span className="sidebar-section-label" style={{ marginTop: '12px' }}>Account</span>

          {bottomLinks.map(link => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              onClick={onClose}
            >
              <span className="sidebar-link-icon">{link.icon}</span>
              {link.label}
            </NavLink>
          ))}

          {/* Logout button */}
          <button
            onClick={handleLogout}
            className="sidebar-link"
            style={{ background: 'none', border: 'none', width: '100%', textAlign: 'left', cursor: 'pointer' }}
          >
            <span className="sidebar-link-icon">🚪</span>
            Logout
          </button>
        </nav>

        {/* User Profile at bottom */}
        {user && (
          <div className="sidebar-user" onClick={() => {}}>
            <div className="sidebar-avatar">
              {getInitials(user.name)}
            </div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user.name}</div>
              <div className="sidebar-user-email">{user.email}</div>
            </div>
          </div>
        )}

      </aside>
    </>
  );
};

export default Sidebar;
