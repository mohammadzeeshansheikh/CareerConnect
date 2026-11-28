import { Link } from 'react-router-dom';
import StatCard from '../../components/cards/StatCard.jsx';
import Breadcrumb from '../../components/common/Breadcrumb.jsx';
import { HOME_STATS, WHY_CHOOSE_ITEMS } from '../../utils/homeCatalog.js';

const OBJECTIVES = [
  'Connect emerging graduates and experienced professionals with verified hiring teams.',
  'Eliminate opaque application black holes with clear, milestone-driven status tracking.',
  'Empower employers and portal administrators with structured job, company, and applicant management.',
  'Deliver an accessible, responsive job search experience across desktop, tablet, and mobile devices.',
];

function AboutPage() {
  return (
    <>
      <section className="cc-hero py-5">
        <div className="container">
          <Breadcrumb items={[{ label: 'About' }]} />
          <div className="row align-items-center g-4">
            <div className="col-lg-8">
              <span className="badge rounded-pill cc-badge-soft-primary px-3 py-2 mb-3">
                About CareerConnect
              </span>
              <h1 className="display-6 fw-bold mb-3">
                Bridging Ambition and Meaningful Careers
              </h1>
              <p className="lead cc-text-muted mb-0">
                CareerConnect is a modern job and internship portal built to make discovering verified roles, applying with clarity, and tracking career progress simple for every candidate.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="cc-section">
        <div className="container">
          <div className="row g-4">
            <div className="col-md-6">
              <div className="cc-card p-4 p-md-5 h-100">
                <div className="cc-icon-box cc-badge-soft-primary mb-3">
                  <i className="bi bi-bullseye"></i>
                </div>
                <h2 className="h4 fw-bold mb-3">Our Mission</h2>
                <p className="cc-text-muted mb-0">
                  To connect talent with verified opportunities through transparent job listings, streamlined candidate workflows, and real-time application tracking that respects every applicant&apos;s time.
                </p>
              </div>
            </div>

            <div className="col-md-6">
              <div className="cc-card p-4 p-md-5 h-100">
                <div className="cc-icon-box cc-badge-soft-accent mb-3">
                  <i className="bi bi-eye-fill"></i>
                </div>
                <h2 className="h4 fw-bold mb-3">Our Vision</h2>
                <p className="cc-text-muted mb-0">
                  To become the most trusted career launchpad for students, interns, and seasoned specialists seeking impactful roles at forward-thinking organizations worldwide.
                </p>
              </div>
            </div>
          </div>

          <div className="cc-card p-4 p-md-5 mt-4">
            <h2 className="h4 fw-bold mb-3">Core Objectives</h2>
            <div className="row g-3">
              {OBJECTIVES.map((objective, idx) => (
                <div className="col-md-6" key={idx}>
                  <div className="d-flex align-items-start gap-3 p-3 rounded-3 border h-100">
                    <i className="bi bi-check-circle-fill text-success fs-5 mt-1"></i>
                    <span>{objective}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="cc-section cc-section-subtle">
        <div className="container">
          <div className="text-center mx-auto mb-4" style={{ maxWidth: '620px' }}>
            <h2 className="fw-bold mb-2">Why Choose Us</h2>
            <p className="cc-text-muted mb-0">
              Designed with candidates and recruiters in mind from day one.
            </p>
          </div>
          <div className="row g-4">
            {WHY_CHOOSE_ITEMS.map((item) => (
              <div className="col-sm-6 col-lg-3" key={item.title}>
                <div className="cc-card p-4 h-100">
                  <div className={`cc-icon-box cc-badge-soft-${item.tone} mb-3`}>
                    <i className={`bi ${item.icon}`}></i>
                  </div>
                  <h3 className="h5 fw-semibold mb-2">{item.title}</h3>
                  <p className="small cc-text-muted mb-0">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="cc-section">
        <div className="container">
          <div className="text-center mx-auto mb-4" style={{ maxWidth: '600px' }}>
            <h2 className="fw-bold mb-2">Platform Statistics</h2>
            <p className="cc-text-muted mb-0">
              Growing every day with verified opportunities and thriving candidate journeys.
            </p>
          </div>
          <div className="row g-4 mb-5">
            {HOME_STATS.map((stat) => (
              <div className="col-6 col-lg-3" key={stat.label}>
                <StatCard {...stat} />
              </div>
            ))}
          </div>

          <div className="cc-cta-banner p-4 p-md-5 text-center">
            <h2 className="fw-bold text-white mb-2">Start Exploring Opportunities Today</h2>
            <p className="text-white-50 mb-4 mx-auto" style={{ maxWidth: '580px' }}>
              Browse active openings across top companies or create your candidate profile in under two minutes.
            </p>
            <div className="d-flex flex-wrap justify-content-center gap-2">
              <Link to="/jobs" className="btn btn-light text-primary fw-semibold px-4">
                Browse Jobs
              </Link>
              <Link to="/register" className="btn btn-outline-light px-4">
                Register Free
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default AboutPage;
