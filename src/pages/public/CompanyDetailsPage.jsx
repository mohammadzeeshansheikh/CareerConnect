import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import JobCard from '../../components/cards/JobCard.jsx';
import Breadcrumb from '../../components/common/Breadcrumb.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Loader from '../../components/loaders/Loader.jsx';
import { companyService } from '../../services/companyService.js';
import { jobService } from '../../services/jobService.js';

function CompanyDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [company, setCompany] = useState(null);
  const [openJobs, setOpenJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([companyService.getAll(), jobService.getAll()])
      .then(([allCompanies, allJobs]) => {
        if (!active) return;
        const foundCompany = allCompanies.find((item) => item.id === id) || null;
        setCompany(foundCompany);
        if (foundCompany) {
          setOpenJobs(
            allJobs.filter(
              (job) => job.companyId === foundCompany.id && job.status !== 'Inactive'
            )
          );
        } else {
          setOpenJobs([]);
        }
      })
      .catch(() => {
        if (!active) return;
        setCompany(null);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (isLoading) {
    return (
      <section className="cc-section">
        <div className="container">
          <Loader text="Loading company profile..." />
        </div>
      </section>
    );
  }

  if (!company) {
    return (
      <section className="cc-section">
        <div className="container">
          <Breadcrumb items={[{ label: 'Companies', to: '/companies' }, { label: 'Not Found' }]} />
          <EmptyState
            icon="bi-buildings"
            title="Company Not Found"
            description="The company profile you requested could not be found."
            actionLabel="Browse Companies"
            onAction={() => navigate('/companies')}
          />
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="cc-hero py-5">
        <div className="container">
          <Breadcrumb
            items={[
              { label: 'Companies', to: '/companies' },
              { label: company.name },
            ]}
          />

          <div className="cc-card overflow-hidden">
            <div
              className="p-4 p-md-5 text-white"
              style={{
                background: `linear-gradient(135deg, ${company.brandColor} 0%, #0f172a 100%)`,
              }}
            >
              <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-4">
                <div className="d-flex align-items-center gap-3">
                  <div
                    className="cc-company-logo border border-white border-opacity-25"
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.16)',
                      width: '72px',
                      height: '72px',
                      fontSize: '1.5rem',
                    }}
                  >
                    {company.initials}
                  </div>
                  <div>
                    <span className="badge bg-white text-dark mb-2">{company.industry}</span>
                    <h1 className="h2 fw-bold text-white mb-1">{company.name}</h1>
                    <div className="small text-white-50 d-flex flex-wrap gap-3">
                      <span>
                        <i className="bi bi-geo-alt me-1"></i>
                        {company.location}
                      </span>
                      <span>
                        <i className="bi bi-people me-1"></i>
                        {company.size}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="d-flex flex-wrap gap-2">
                  <a
                    href={company.website}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-light text-dark fw-semibold px-4"
                  >
                    <i className="bi bi-globe me-2"></i>
                    Visit Website
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="cc-section">
        <div className="container">
          <div className="row g-4 mb-5">
            <div className="col-lg-8">
              <div className="cc-card p-4 p-md-5 h-100">
                <h2 className="h4 fw-bold mb-3">About {company.name}</h2>
                <p className="cc-text-muted mb-3">{company.description}</p>
                <p className="cc-text-muted mb-0">{company.about}</p>
              </div>
            </div>

            <div className="col-lg-4">
              <div className="cc-card p-4 h-100">
                <h2 className="h5 fw-bold mb-3 pb-2 border-bottom">Company Information</h2>
                <ul className="list-unstyled d-flex flex-column gap-3 mb-0 small">
                  <li className="d-flex justify-content-between gap-3">
                    <span className="cc-text-muted">Industry</span>
                    <span className="fw-semibold cc-text-strong text-end">{company.industry}</span>
                  </li>
                  <li className="d-flex justify-content-between gap-3">
                    <span className="cc-text-muted">Headquarters</span>
                    <span className="fw-semibold cc-text-strong text-end">{company.location}</span>
                  </li>
                  <li className="d-flex justify-content-between gap-3">
                    <span className="cc-text-muted">Team Size</span>
                    <span className="fw-semibold cc-text-strong text-end">{company.size}</span>
                  </li>
                  <li className="d-flex justify-content-between gap-3">
                    <span className="cc-text-muted">Founded</span>
                    <span className="fw-semibold cc-text-strong text-end">{company.founded}</span>
                  </li>
                  <li className="d-flex justify-content-between gap-3">
                    <span className="cc-text-muted">Listed Openings</span>
                    <span className="fw-semibold text-primary text-end">{openJobs.length} Active</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 mb-4">
            <div>
              <h2 className="h4 fw-bold mb-1">Available Jobs at {company.name}</h2>
              <p className="small cc-text-muted mb-0">
                Explore current openings and apply directly.
              </p>
            </div>
            <Link to="/jobs" className="btn btn-outline-secondary btn-sm flex-shrink-0">
              Browse All Jobs
            </Link>
          </div>

          {openJobs.length === 0 ? (
            <EmptyState
              icon="bi-briefcase"
              title="No active openings right now"
              description={`${company.name} has no open positions listed at the moment.`}
              actionLabel="Browse Other Companies"
              onAction={() => navigate('/companies')}
            />
          ) : (
            <div className="row g-4">
              {openJobs.map((job) => (
                <div className="col-md-6 col-lg-4" key={job.id}>
                  <JobCard job={job} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export default CompanyDetailsPage;
