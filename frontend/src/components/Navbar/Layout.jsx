// =============================================
// Layout Component - Sidebar + Topbar + Content
// =============================================

import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../Navbar/Sidebar';
import '../../css/sidebar.css';

// Page titles mapping
const pageTitles = {
  '/dashboard': 'Dashboard',
  '/entries': 'Saari Entries',
  '/add-entry': 'Naya Udhar Add Karo',
  '/reminders': 'Reminders',
  '/contacts': 'Contacts',
  '/settings': 'Settings',
};

const Layout = ({ overdueCount }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  // Current page title
  const currentTitle = Object.entries(pageTitles).find(([path]) =>
    location.pathname.startsWith(path)
  )?.[1] || 'UdharBook';

  return (
    <div className="layout">
      {/* Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        overdueCount={overdueCount}
      />

      {/* Main Content */}
      <div className="main-content">

        {/* Top Bar */}
        <header className="topbar">
          <div className="topbar-left">
            {/* Mobile menu button */}
            <button
              className="topbar-menu-btn"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Menu"
            >
              ☰
            </button>
            <h1 className="topbar-title">{currentTitle}</h1>
          </div>

          <div className="topbar-right">
            {/* Notification Bell */}
            <button className="topbar-notification-btn" title="Notifications">
              🔔
              {overdueCount > 0 && <span className="notif-dot" />}
            </button>
          </div>
        </header>

        {/* Page Content - Outlet renders the current route */}
        <main className="page-content">
          <Outlet />
        </main>

      </div>
    </div>
  );
};

export default Layout;
