import { useEffect, useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import ThemeToggle from '../components/common/ThemeToggle.jsx';
import UserSidebar from '../components/navbar/UserSidebar.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { portalService } from '../services/portalService.js';

function UserLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user?.id) return undefined;
    let active = true;

    const refreshUnread = () => {
      portalService
        .getNotifications(user.id)
        .then((list) => {
          if (active) {
            setUnreadCount(list.filter((item) => !item.read).length);
          }
        })
        .catch(() => {
          // Ignore silent badge refresh errors
        });
    };

    refreshUnread();
    window.addEventListener('careerconnect:notifications-updated', refreshUnread);

    return () => {
      active = false;
      window.removeEventListener('careerconnect:notifications-updated', refreshUnread);
    };
  }, [user?.id]);

  return (
    <div className="cc-dashboard-wrapper">
      {sidebarOpen && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-lg-none"
          style={{ backgroundColor: 'rgba(15, 23, 42, 0.45)', zIndex: 1040 }}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <UserSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="cc-dashboard-main">
        <header className="cc-navbar sticky-top py-2 px-3 px-md-4">
          <div className="d-flex align-items-center justify-content-between gap-3">
            <div className="d-flex align-items-center gap-2">
              <button
                type="button"
                className="btn btn-outline-secondary d-lg-none"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open menu"
              >
                <i className="bi bi-list fs-5"></i>
              </button>
              <span className="fw-semibold cc-text-strong d-none d-sm-inline">
                Candidate Portal
              </span>
            </div>

            <div className="d-flex align-items-center gap-2">
              <Link
                to="/user/notifications"
                className="btn btn-outline-secondary position-relative"
                aria-label="Notifications"
              >
                <i className="bi bi-bell"></i>
                {unreadCount > 0 && (
                  <span
                    className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger"
                    style={{ fontSize: '0.65rem' }}
                  >
                    {unreadCount}
                  </span>
                )}
              </Link>
              <ThemeToggle />
              <Link
                to="/user/profile"
                className="d-flex align-items-center gap-2 text-decoration-none ps-2"
              >
                <span
                  className="rounded-circle d-inline-flex align-items-center justify-content-center fw-bold text-white small"
                  style={{ width: '36px', height: '36px', backgroundColor: 'var(--cc-primary)' }}
                >
                  {(user?.fullName || 'U')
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

export default UserLayout;
