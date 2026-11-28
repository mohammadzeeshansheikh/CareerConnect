import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { APP_CONFIG } from '../../utils/constants.js';

const ADMIN_MENU_ITEMS = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: 'bi-speedometer2' },
  { to: '/admin/users', label: 'Manage Users', icon: 'bi-people' },
  { to: '/admin/jobs', label: 'Manage Jobs', icon: 'bi-briefcase' },
  { to: '/admin/companies', label: 'Manage Companies', icon: 'bi-buildings' },
  { to: '/admin/categories', label: 'Categories', icon: 'bi-tags' },
  { to: '/admin/applications', label: 'Applications', icon: 'bi-file-earmark-check' },
  { to: '/admin/testimonials', label: 'Testimonials', icon: 'bi-chat-quote' },
  { to: '/admin/messages', label: 'Messages', icon: 'bi-envelope' },
  { to: '/admin/profile', label: 'Admin Profile', icon: 'bi-person-badge' },
  { to: '/admin/settings', label: 'Portal Settings', icon: 'bi-sliders' },
];

function AdminSidebar({ isOpen, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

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
            <i className="bi bi-shield-lock-fill"></i>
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
          {user?.fullName || 'Administrator'}
        </div>
        <div className="small cc-text-muted text-truncate">{user?.email}</div>
        <span className="badge cc-badge-soft-accent mt-2">Portal Admin</span>
      </div>

      <nav className="nav flex-column gap-1 flex-grow-1" aria-label="Admin dashboard sidebar">
        {ADMIN_MENU_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onClose}
            className={({ isActive }) =>
              `cc-sidebar-link text-decoration-none ${isActive ? 'active' : ''}`
            }
          >
            <i className={`bi ${item.icon}`}></i>
            <span>{item.label}</span>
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

export default AdminSidebar;
