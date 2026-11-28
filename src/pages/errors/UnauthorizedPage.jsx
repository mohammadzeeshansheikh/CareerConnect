import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';

function UnauthorizedPage() {
  const { isAuthenticated, isAdmin } = useAuth();
  const homeDashboard = isAdmin ? '/admin/dashboard' : '/user/dashboard';

  return (
    <section className="cc-section">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-6 text-center">
            <div className="cc-card p-4 p-md-5">
              <div
                className="d-inline-flex align-items-center justify-content-center rounded-circle cc-badge-soft-danger mb-3"
                style={{ width: '76px', height: '76px' }}
              >
                <i className="bi bi-shield-exclamation fs-1"></i>
              </div>
              <h1 className="display-5 fw-bold mb-2">403</h1>
              <h2 className="h4 fw-semibold mb-3">Access Restricted</h2>
              <p className="cc-text-muted mb-4">
                You do not have permission to view this page. Please sign in with an authorized account or return to your portal.
              </p>
              <div className="d-flex flex-wrap justify-content-center gap-2">
                {isAuthenticated ? (
                  <Link to={homeDashboard} className="btn btn-primary px-4">
                    <i className="bi bi-speedometer2 me-2"></i>
                    Go to Dashboard
                  </Link>
                ) : (
                  <Link to="/login" className="btn btn-primary px-4">
                    <i className="bi bi-box-arrow-in-right me-2"></i>
                    Sign In
                  </Link>
                )}
                <Link to="/" className="btn btn-outline-secondary px-4">
                  <i className="bi bi-house-door me-2"></i>
                  Back to Home
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default UnauthorizedPage;
