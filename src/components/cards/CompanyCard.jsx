import { Link } from 'react-router-dom';

function CompanyCard({ company }) {
  const initials = company.initials || company.name?.slice(0, 2).toUpperCase() || 'CO';

  return (
    <article className="cc-card cc-card-hover p-4 h-100 d-flex flex-column">
      <div className="d-flex align-items-center gap-3 mb-3 min-w-0">
        <div
          className="cc-company-logo"
          style={{ backgroundColor: company.brandColor || 'var(--cc-primary)' }}
        >
          {initials}
        </div>
        <div className="min-w-0">
          <h3 className="h6 fw-semibold mb-1 text-break">{company.name}</h3>
          <span className="badge cc-badge-soft-primary">{company.industry}</span>
        </div>
      </div>

      <p className="small cc-text-muted mb-3 flex-grow-1">
        {company.description}
      </p>

      <div className="small cc-text-muted d-flex flex-column gap-1 mb-3">
        <span>
          <i className="bi bi-geo-alt me-1 text-primary"></i>
          {company.location}
        </span>
        <span>
          <i className="bi bi-people me-1 text-primary"></i>
          {company.size}
        </span>
      </div>

      <div className="pt-3 border-top d-flex flex-wrap align-items-center justify-content-between gap-2">
        <span className="small fw-semibold text-primary">
          {company.openPositions} Open Roles
        </span>
        <Link to={`/companies/${company.id}`} className="btn btn-outline-secondary btn-sm px-3">
          View Company
        </Link>
      </div>
    </article>
  );
}

export default CompanyCard;
