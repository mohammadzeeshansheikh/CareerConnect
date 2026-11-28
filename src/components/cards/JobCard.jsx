import { Link } from 'react-router-dom';
import StatusBadge from '../common/StatusBadge.jsx';

function JobCard({ job }) {
  const initials = job.companyInitials || job.companyName?.slice(0, 2).toUpperCase() || 'CC';

  return (
    <article className="cc-card cc-card-hover p-4 h-100 d-flex flex-column">
      <div className="d-flex flex-wrap align-items-start justify-content-between gap-2 mb-3">
        <div className="d-flex align-items-center gap-3 min-w-0 flex-grow-1">
          <div
            className="cc-company-logo"
            style={{ backgroundColor: job.companyColor || 'var(--cc-primary)' }}
          >
            {initials}
          </div>
          <div className="min-w-0">
            <Link
              to={`/jobs/${job.id}`}
              className="cc-heading fw-semibold fs-6 text-decoration-none cc-text-strong d-block text-break"
            >
              {job.title}
            </Link>
            <div className="small cc-text-muted text-truncate">
              <i className="bi bi-building me-1"></i>
              {job.companyName}
            </div>
          </div>
        </div>
        <div className="flex-shrink-0">
          <StatusBadge status={job.jobType} />
        </div>
      </div>

      <div className="d-flex flex-wrap gap-3 small cc-text-muted mb-3">
        <span>
          <i className="bi bi-geo-alt me-1 text-primary"></i>
          {job.location}
        </span>
        <span>
          <i className="bi bi-laptop me-1 text-primary"></i>
          {job.workMode}
        </span>
        <span>
          <i className="bi bi-cash-stack me-1 text-success"></i>
          {job.salary}
        </span>
      </div>

      {Array.isArray(job.skills) && job.skills.length > 0 && (
        <div className="d-flex flex-wrap gap-1 mb-4">
          {job.skills.slice(0, 3).map((skill) => (
            <span
              key={skill}
              className="badge border fw-normal cc-text-muted"
              style={{ backgroundColor: 'var(--cc-bg-subtle)' }}
            >
              {skill}
            </span>
          ))}
        </div>
      )}

      <div className="mt-auto pt-3 border-top d-flex flex-wrap align-items-center justify-content-between gap-2">
        <span className="small cc-text-muted">
          <i className="bi bi-clock me-1"></i>
          {job.postedDate}
        </span>
        <Link to={`/jobs/${job.id}`} className="btn btn-primary btn-sm px-3">
          Apply Now <i className="bi bi-arrow-right ms-1"></i>
        </Link>
      </div>
    </article>
  );
}

export default JobCard;
