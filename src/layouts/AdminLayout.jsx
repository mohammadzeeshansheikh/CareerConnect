import { useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import ThemeToggle from '../components/common/ThemeToggle.jsx';
import AdminSidebar from '../components/navbar/AdminSidebar.jsx';
import { useAuth } from '../hooks/useAuth.js';

function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useAuth();

  return (
    <div className="cc-dashboard-wrapper">
      {sidebarOpen && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-lg-none"
          style={{ backgroundColor: 'rgba(15, 23, 42, 0.45)', zIndex: 1040 }}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <AdminSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="cc-dashboard-main">
        <header className="cc-navbar sticky-top py-2 px-3 px-md-4">
          <div className="d-flex align-items-center justify-content-between gap-3">
            <div className="d-flex align-items-center gap-2">
              <button
                type="button"
                className="btn btn-outline-secondary d-lg-none"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open admin menu"
              >
                <i className="bi bi-list fs-5"></i>
              </button>
              <span className="fw-semibold cc-text-strong d-none d-sm-inline">
                Admin Control Center
              </span>
            </div>

            <div className="d-flex align-items-center gap-2">
              <Link to="/admin/messages" className="btn btn-outline-secondary" aria-label="Contact messages">
                <i className="bi bi-envelope"></i>
              </Link>
              <ThemeToggle />
              <Link
                to="/admin/profile"
                className="d-flex align-items-center gap-2 text-decoration-none ps-2"
              >
                <span
                  className="rounded-circle d-inline-flex align-items-center justify-content-center fw-bold text-white small"
                  style={{ width: '36px', height: '36px', backgroundColor: 'var(--cc-primary)' }}
                >
                  {(user?.fullName || 'A')
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()}
                </span>
                <span className="small fw-semibold cc-text-strong d-none d-md-inline">
                  {user?.fullName}
                </span>
              </Link>
            </div>
          </div>
        </header>

        <main className="p-3 p-md-4 flex-grow-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
