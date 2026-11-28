import { Link } from 'react-router-dom';

function NotFoundPage() {
  return (
    <section className="cc-section">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-6 text-center">
            <div className="cc-card p-4 p-md-5">
              <div
                className="d-inline-flex align-items-center justify-content-center rounded-circle cc-badge-soft-primary mb-3"
                style={{ width: '76px', height: '76px' }}
              >
                <i className="bi bi-compass fs-1"></i>
              </div>
              <h1 className="display-5 fw-bold mb-2">404</h1>
              <h2 className="h4 fw-semibold mb-3">Page Not Found</h2>
              <p className="cc-text-muted mb-4">
                The page you are looking for might have been moved, renamed, or does not exist.
              </p>
              <div className="d-flex flex-wrap justify-content-center gap-2">
                <Link to="/" className="btn btn-primary px-4">
                  <i className="bi bi-house-door me-2"></i>
                  Back to Home
                </Link>
                <Link to="/jobs" className="btn btn-outline-secondary px-4">
                  <i className="bi bi-search me-2"></i>
                  Browse Jobs
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default NotFoundPage;
