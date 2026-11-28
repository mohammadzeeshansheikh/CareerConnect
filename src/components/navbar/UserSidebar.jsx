import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { portalService } from '../../services/portalService.js';
import { APP_CONFIG } from '../../utils/constants.js';

const USER_MENU_ITEMS = [
  { to: '/user/dashboard', label: 'Dashboard', icon: 'bi-speedometer2' },
  { to: '/user/browse-jobs', label: 'Browse Jobs', icon: 'bi-search' },
  { to: '/user/applications', label: 'My Applications', icon: 'bi-file-earmark-check' },
  { to: '/user/tracker', label: 'Application Tracker', icon: 'bi-kanban' },
  { to: '/user/saved-jobs', label: 'Saved Jobs', icon: 'bi-bookmark-heart' },
  { to: '/user/profile', label: 'My Profile', icon: 'bi-person-badge' },
  { to: '/user/notifications', label: 'Notifications', icon: 'bi-bell', showUnread: true },
  { to: '/user/change-password', label: 'Change Password', icon: 'bi-key' },
  { to: '/user/settings', label: 'Settings', icon: 'bi-gear' },
];

function UserSidebar({ isOpen, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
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

  const handleLogout = () => {
    logout();
    onClose();
    navigate('/login');
  };

  return (
    <aside className={`cc-sidebar d-flex flex-column p-3 ${isOpen ? 'open' : ''}`}>
      <div className="d-flex align-items-center justify-content-between mb-4 pb-3 border-bottom">
        <Link to="/" onClick={onClose} className="d-flex align-items-center gap-2 text-decoration-none">
          <span
            className="d-inline-flex align-items-center justify-content-center rounded-3 text-white"
            style={{ width: '36px', height: '36px', backgroundColor: 'var(--cc-primary)' }}
          >
            <i className="bi bi-briefcase-fill"></i>
          </span>
          <span className="cc-heading fw-bold fs-5 cc-text-strong">{APP_CONFIG.NAME}</span>
        </Link>
        <button
          type="button"
          className="btn btn-sm btn-outline-secondary d-lg-none"
          onClick={onClose}
          aria-label="Close sidebar"
        >
          <i className="bi bi-x-lg"></i>
        </button>
      </div>

      <div className="p-3 rounded-3 border mb-3" style={{ backgroundColor: 'var(--cc-bg-subtle)' }}>
        <div className="fw-semibold small cc-text-strong text-truncate">
          {user?.fullName || 'Candidate'}
        </div>
        <div className="small cc-text-muted text-truncate">{user?.email}</div>
        <span className="badge cc-badge-soft-primary mt-2">Job Seeker</span>
      </div>

      <nav className="nav flex-column gap-1 flex-grow-1" aria-label="User dashboard sidebar">
        {USER_MENU_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onClose}
            className={({ isActive }) =>
              `cc-sidebar-link text-decoration-none justify-content-between ${isActive ? 'active' : ''}`
            }
          >
            <span className="d-flex align-items-center gap-2">
              <i className={`bi ${item.icon}`}></i>
              <span>{item.label}</span>
            </span>
            {item.showUnread && unreadCount > 0 && (
              <span className="badge rounded-pill cc-badge-soft-danger">{unreadCount}</span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="pt-3 border-top d-grid gap-2">
        <Link to="/" onClick={onClose} className="btn btn-outline-secondary btn-sm">
          <i className="bi bi-globe me-2"></i>
          Public Website
        </Link>
        <button type="button" onClick={handleLogout} className="btn btn-outline-danger btn-sm">
          <i className="bi bi-box-arrow-right me-2"></i>
          Logout
        </button>
      </div>
    </aside>
  );
}

export default UserSidebar;
