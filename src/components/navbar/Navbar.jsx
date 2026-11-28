import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { APP_CONFIG } from '../../utils/constants.js';
import ThemeToggle from '../common/ThemeToggle.jsx';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About' },
  { to: '/jobs', label: 'Find Jobs' },
  { to: '/companies', label: 'Companies' },
  { to: '/contact', label: 'Contact' },
];

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const closeMenu = () => setIsMenuOpen(false);

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate('/');
  };

  const dashboardPath = isAdmin ? '/admin/dashboard' : '/user/dashboard';

  return (
    <header className="cc-navbar sticky-top">
      <nav className="navbar navbar-expand-lg py-2 py-lg-3" aria-label="Main navigation">
        <div className="container">
          <Link
            to="/"
            onClick={closeMenu}
            className="navbar-brand d-flex align-items-center gap-2 text-decoration-none me-lg-4"
          >
            <span
              className="d-inline-flex align-items-center justify-content-center rounded-3 text-white shadow-sm"
              style={{ width: '40px', height: '40px', backgroundColor: 'var(--cc-primary)' }}
            >
              <i className="bi bi-briefcase-fill fs-5"></i>
            </span>
            <span className="d-flex flex-column lh-1">
              <span className="cc-heading fw-bold fs-5 cc-text-strong">
                {APP_CONFIG.NAME}
              </span>
              <span className="cc-text-muted" style={{ fontSize: '0.68rem' }}>
                Job &amp; Internship Portal
              </span>
            </span>
          </Link>

          <div className="d-flex align-items-center gap-2 d-lg-none">
            <ThemeToggle />
            <button
              type="button"
              className="navbar-toggler"
              onClick={() => setIsMenuOpen((prev) => !prev)}
              aria-controls="mainNavbarCollapse"
              aria-expanded={isMenuOpen}
              aria-label="Toggle navigation"
            >
              <i className={`bi ${isMenuOpen ? 'bi-x-lg' : 'bi-list'} fs-4`}></i>
            </button>
          </div>

          <div
            id="mainNavbarCollapse"
            className={`collapse navbar-collapse ${isMenuOpen ? 'show' : ''}`}
          >
            <ul className="navbar-nav me-auto mb-3 mb-lg-0 mt-3 mt-lg-0 gap-lg-1">
              {NAV_LINKS.map((item) => (
                <li className="nav-item" key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    onClick={closeMenu}
                    className={({ isActive }) =>
                      `nav-link ${isActive ? 'active' : ''}`
                    }
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>

            <div className="d-flex flex-column flex-lg-row align-items-stretch align-items-lg-center gap-2 pb-2 pb-lg-0">
              <div className="d-none d-lg-block">
                <ThemeToggle />
              </div>
              {isAuthenticated ? (
                <>
                  <Link
                    to={dashboardPath}
                    onClick={closeMenu}
                    className="btn btn-primary px-3"
                  >
                    <i className="bi bi-speedometer2 me-1"></i>
                    {user?.fullName?.split(' ')[0] || 'Dashboard'}
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="btn btn-outline-secondary px-3"
                  >
                    <i className="bi bi-box-arrow-right me-1"></i>
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={closeMenu}
                    className="btn btn-outline-secondary px-3"
                  >
                    <i className="bi bi-box-arrow-in-right me-1"></i>
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={closeMenu}
                    className="btn btn-primary px-3"
                  >
                    <i className="bi bi-person-plus-fill me-1"></i>
                    Register
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
