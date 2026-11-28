import { Link } from 'react-router-dom';
import ApplicationTracker from '../../components/applications/ApplicationTracker.jsx';

function ApplicationTrackerPage() {
  return (
    <div className="container-fluid px-0">
      <div className="cc-card p-4 mb-4">
        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
          <div>
            <h1 className="h3 fw-bold mb-1">Application Tracker</h1>
            <p className="cc-text-muted mb-0">
              Keep all your job links, target companies, and hiring stages (Applied, Interviewing, Offered) organized in one place.
            </p>
          </div>
          <Link to="/user/applications" className="btn btn-outline-secondary btn-sm px-3 flex-shrink-0">
            <i className="bi bi-file-earmark-check me-1"></i>
            Portal Applications
          </Link>
        </div>
      </div>

      <ApplicationTracker />
    </div>
  );
}

export default ApplicationTrackerPage;
