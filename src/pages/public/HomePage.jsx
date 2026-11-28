import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import CompanyCard from '../../components/cards/CompanyCard.jsx';
import JobCard from '../../components/cards/JobCard.jsx';
import StatCard from '../../components/cards/StatCard.jsx';
import SkeletonLoader from '../../components/loaders/SkeletonLoader.jsx';
import { categoryService } from '../../services/categoryService.js';
import { companyService } from '../../services/companyService.js';
import { jobService } from '../../services/jobService.js';
import { portalService } from '../../services/portalService.js';
import {
  HOME_STATS,
  HOW_IT_WORKS_STEPS,
  WHY_CHOOSE_ITEMS,
} from '../../utils/homeCatalog.js';

function HomePage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [searchKeyword, setSearchKeyword] = useState('');
  const [searchLocation, setSearchLocation] = useState('');
  const [searchCategory, setSearchCategory] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { email: '' },
  });

  useEffect(() => {
    let active = true;
    Promise.all([
      categoryService.getAll(),
      jobService.getAll(),
      companyService.getAll(),
      portalService.getTestimonials({ approved: true }),
    ])
      .then(([catData, jobData, compData, testData]) => {
        if (!active) return;
        setCategories(catData.filter((c) => c.status !== 'Inactive'));
        setJobs(jobData.filter((j) => j.status !== 'Inactive'));
        setCompanies(compData.filter((c) => c.status !== 'Inactive'));
        setTestimonials(testData.filter((t) => t.approved !== false));
        setLoadError('');
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(err.message || 'Unable to load portal highlights.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const featuredJobs = jobs.filter((job) => job.featured).slice(0, 3);
  const latestJobs = [...jobs]
    .sort((a, b) => (b.postedDate || '').localeCompare(a.postedDate || ''))
    .slice(0, 3);
  const featuredCompanies = companies.slice(0, 4);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchKeyword.trim()) params.set('q', searchKeyword.trim());
    if (searchLocation.trim()) params.set('location', searchLocation.trim());
    if (searchCategory) params.set('category', searchCategory);
    const queryString = params.toString();
    navigate(queryString ? `/jobs?${queryString}` : '/jobs');
  };

  const onNewsletterSubmit = async () => {
    setNewsletterSubscribed(true);
    reset();
  };

  return (
    <>
      {/* 2. Hero Section */}
      <section className="cc-hero">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-7">
              <span className="badge rounded-pill cc-badge-soft-primary px-3 py-2 mb-3">
                <i className="bi bi-stars me-1"></i>
                Trusted by 18,900+ Indian Job Seekers &amp; 380+ Verified Employers
              </span>
              <h1 className="display-5 fw-bold mb-3">
                Find Your Next <span className="text-primary">Career Opportunity</span> With Confidence
              </h1>
              <p className="lead cc-text-muted mb-4">
                Connecting Indian talent with opportunities across Bengaluru, Mumbai, Hyderabad, Pune, Delhi NCR, and Remote roles. Explore verified openings with transparent LPA bands and track every application in one place.
              </p>

              <form onSubmit={handleHeroSearch} className="cc-search-box mb-3">
                <div className="row g-2 align-items-center">
                  <div className="col-md-4">
                    <div className="input-group">
                      <span className="input-group-text border-0 bg-transparent">
                        <i className="bi bi-search text-primary"></i>
                      </span>
                      <input
                        type="text"
                        className="form-control border-0 shadow-none"
                        placeholder="Job title or skill"
                        aria-label="Job search keyword"
                        value={searchKeyword}
                        onChange={(e) => setSearchKeyword(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="col-md-3">
                    <div className="input-group">
                      <span className="input-group-text border-0 bg-transparent">
                        <i className="bi bi-geo-alt text-primary"></i>
                      </span>
                      <input
                        type="text"
                        className="form-control border-0 shadow-none"
                        placeholder="Location"
                        aria-label="Location search"
                        value={searchLocation}
                        onChange={(e) => setSearchLocation(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="col-md-3">
                    <select
                      className="form-select border-0 shadow-none"
                      aria-label="Job category"
                      value={searchCategory}
                      onChange={(e) => setSearchCategory(e.target.value)}
                    >
                      <option value="">All Categories</option>
                      {categories.map((category) => (
                        <option key={category.id} value={category.name}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-2 d-grid">
                    <button type="submit" className="btn btn-primary py-2">
                      Search
                    </button>
                  </div>
                </div>
              </form>

              <div className="d-flex flex-wrap align-items-center gap-2 small cc-text-muted">
                <span>Popular:</span>
                {['React', 'Python', 'UI/UX', 'Internship'].map((tag) => (
                  <Link
                    key={tag}
                    to={`/jobs?q=${encodeURIComponent(tag)}`}
                    className="badge border text-decoration-none cc-text-strong px-2 py-1"
                    style={{ backgroundColor: 'var(--cc-surface)' }}
                  >
                    {tag}
                  </Link>
                ))}
              </div>
            </div>

            <div className="col-lg-5">
              <div className="cc-card p-4">
                <div className="d-flex align-items-center justify-content-between mb-4">
                  <div className="d-flex align-items-center gap-2">
                    <span className="cc-icon-box cc-badge-soft-primary" style={{ width: '44px', height: '44px' }}>
                      <i className="bi bi-graph-up-arrow"></i>
                    </span>
                    <div>
                      <div className="fw-semibold cc-text-strong">Live Hiring Pulse</div>
                      <small className="cc-text-muted">Updated daily across top tech hubs</small>
                    </div>
                  </div>
                  <span className="badge cc-badge-soft-success px-2 py-1">Verified</span>
                </div>

                <div className="d-flex flex-column gap-3 mb-4">
                  {(featuredJobs.length > 0 ? featuredJobs : jobs.slice(0, 3)).map((pulseJob) => (
                    <Link
                      key={pulseJob.id}
                      to={`/jobs/${pulseJob.id}`}
                      className="p-3 rounded-3 border d-flex align-items-center justify-content-between text-decoration-none"
                    >
                      <div className="d-flex align-items-center gap-3">
                        <span
                          className="cc-company-logo"
                          style={{
                            backgroundColor: pulseJob.companyColor || 'var(--cc-primary)',
                            width: '44px',
                            height: '44px',
                            fontSize: '0.95rem',
                          }}
                        >
                          {pulseJob.companyInitials}
                        </span>
                        <div>
                          <div className="fw-semibold small cc-text-strong">{pulseJob.title}</div>
                          <small className="cc-text-muted">
                            {pulseJob.companyName} • {pulseJob.workMode}
                          </small>
                        </div>
                      </div>
                      <span className="badge cc-badge-soft-primary">{pulseJob.jobType}</span>
                    </Link>
                  ))}
                </div>

                <div className="d-flex align-items-center justify-content-between pt-3 border-top small">
                  <span className="cc-text-muted">
                    <i className="bi bi-shield-check text-success me-1"></i>
                    100% Verified Listings
                  </span>
                  <Link to="/jobs" className="fw-semibold text-decoration-none">
                    Explore All <i className="bi bi-arrow-right ms-1"></i>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {loadError && (
        <div className="container pt-4">
          <div className="alert alert-danger mb-0">{loadError}</div>
        </div>
      )}

      {/* 3. Popular Categories */}
      <section className="cc-section">
        <div className="container">
          <div className="d-flex flex-column flex-md-row align-items-md-end justify-content-between gap-3 mb-4">
            <div>
              <span className="badge cc-badge-soft-primary mb-2 px-3 py-2">Explore By Domain</span>
              <h2 className="fw-bold mb-1">Popular Job Categories</h2>
              <p className="cc-text-muted mb-0">
                Browse high-demand roles across engineering, design, marketing, and people operations.
              </p>
            </div>
            <Link to="/jobs" className="btn btn-outline-secondary">
              View All Categories <i className="bi bi-arrow-right ms-1"></i>
            </Link>
          </div>

          {isLoading ? (
            <SkeletonLoader count={4} colClass="col-12 col-sm-6 col-lg-3" />
          ) : (
            <div className="row g-3 g-md-4">
              {categories.map((category) => (
                <div className="col-12 col-sm-6 col-lg-3" key={category.id}>
                  <Link
                    to={`/jobs?category=${encodeURIComponent(category.name)}`}
                    className="cc-card cc-card-hover p-4 d-flex align-items-center gap-3 h-100 text-decoration-none"
                  >
                    <div className="cc-icon-box cc-badge-soft-primary">
                      <i className={`bi ${category.icon || 'bi-briefcase'}`}></i>
                    </div>
                    <div>
                      <h3 className="h6 fw-semibold mb-1">{category.name}</h3>
                      <span className="small cc-text-muted">{category.openRoles} Open Positions</span>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. Featured Jobs */}
      <section className="cc-section cc-section-subtle">
        <div className="container">
          <div className="d-flex flex-column flex-md-row align-items-md-end justify-content-between gap-3 mb-4">
            <div>
              <span className="badge cc-badge-soft-accent mb-2 px-3 py-2">Top Picks</span>
              <h2 className="fw-bold mb-1">Featured Jobs</h2>
              <p className="cc-text-muted mb-0">
                Handpicked opportunities from fast-growing, verified employers.
              </p>
            </div>
            <Link to="/jobs" className="btn btn-primary">
              Browse All Jobs <i className="bi bi-arrow-right ms-1"></i>
            </Link>
          </div>

          {isLoading ? (
            <SkeletonLoader count={3} colClass="col-md-6 col-lg-4" />
          ) : (
            <div className="row g-4">
              {featuredJobs.map((job) => (
                <div className="col-md-6 col-lg-4" key={job.id}>
                  <JobCard job={job} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. How It Works */}
      <section className="cc-section">
        <div className="container">
          <div className="text-center mx-auto mb-5" style={{ maxWidth: '640px' }}>
            <span className="badge cc-badge-soft-primary mb-2 px-3 py-2">Simple Process</span>
            <h2 className="fw-bold mb-2">How CareerConnect Works</h2>
            <p className="cc-text-muted mb-0">
              From creating your candidate profile to accepting your offer, every step is designed for clarity and speed.
            </p>
          </div>

          <div className="row g-4">
            {HOW_IT_WORKS_STEPS.map((item) => (
              <div className="col-sm-6 col-lg-3" key={item.step}>
                <div className="cc-card p-4 h-100 text-center">
                  <div className="cc-step-badge mx-auto mb-3">{item.step}</div>
                  <div className="mb-2 text-primary fs-4">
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

      {/* 6. Why Choose CareerConnect */}
      <section className="cc-section cc-section-subtle">
        <div className="container">
          <div className="row align-items-center g-4 mb-4">
            <div className="col-lg-7">
              <span className="badge cc-badge-soft-accent mb-2 px-3 py-2">Platform Advantage</span>
              <h2 className="fw-bold mb-2">Why Choose CareerConnect</h2>
              <p className="cc-text-muted mb-0">
                Built for serious candidates and transparent hiring teams—no clutter, no dead listings.
              </p>
            </div>
            <div className="col-lg-5 text-lg-end">
              <Link to="/about" className="btn btn-outline-secondary">
                Learn More About Us <i className="bi bi-arrow-right ms-1"></i>
              </Link>
            </div>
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

      {/* 7. Featured Companies */}
      <section className="cc-section">
        <div className="container">
          <div className="d-flex flex-column flex-md-row align-items-md-end justify-content-between gap-3 mb-4">
            <div>
              <span className="badge cc-badge-soft-primary mb-2 px-3 py-2">Top Employers</span>
              <h2 className="fw-bold mb-1">Featured Companies</h2>
              <p className="cc-text-muted mb-0">
                Explore organizations actively hiring talented developers, designers, and analysts.
              </p>
            </div>
            <Link to="/companies" className="btn btn-outline-secondary">
              View All Companies <i className="bi bi-arrow-right ms-1"></i>
            </Link>
          </div>

          {isLoading ? (
            <SkeletonLoader count={4} colClass="col-sm-6 col-lg-3" />
          ) : (
            <div className="row g-4">
              {featuredCompanies.map((company) => (
                <div className="col-sm-6 col-lg-3" key={company.id}>
                  <CompanyCard company={company} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 8. Latest Jobs */}
      <section className="cc-section cc-section-subtle">
        <div className="container">
          <div className="d-flex flex-column flex-md-row align-items-md-end justify-content-between gap-3 mb-4">
            <div>
              <span className="badge cc-badge-soft-success mb-2 px-3 py-2">Just Posted</span>
              <h2 className="fw-bold mb-1">Latest Jobs &amp; Internships</h2>
              <p className="cc-text-muted mb-0">
                Fresh opportunities added recently across remote, hybrid, and on-site teams.
              </p>
            </div>
            <Link to="/jobs" className="btn btn-outline-secondary">
              See More Openings <i className="bi bi-arrow-right ms-1"></i>
            </Link>
          </div>

          {isLoading ? (
            <SkeletonLoader count={3} colClass="col-md-6 col-lg-4" />
          ) : (
            <div className="row g-4">
              {latestJobs.map((job) => (
                <div className="col-md-6 col-lg-4" key={job.id}>
                  <JobCard job={job} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 9. Career Statistics */}
      <section className="cc-section">
        <div className="container">
          <div className="text-center mx-auto mb-4" style={{ maxWidth: '600px' }}>
            <span className="badge cc-badge-soft-primary mb-2 px-3 py-2">Platform Impact</span>
            <h2 className="fw-bold mb-2">Career Statistics</h2>
            <p className="cc-text-muted mb-0">
              Measurable outcomes connecting ambitious talent with leading organizations.
            </p>
          </div>
          <div className="row g-4">
            {HOME_STATS.map((stat) => (
              <div className="col-6 col-lg-3" key={stat.label}>
                <StatCard {...stat} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. Testimonials */}
      <section className="cc-section cc-section-subtle">
        <div className="container">
          <div className="text-center mx-auto mb-5" style={{ maxWidth: '620px' }}>
            <span className="badge cc-badge-soft-accent mb-2 px-3 py-2">Success Stories</span>
            <h2 className="fw-bold mb-2">What Candidates Say</h2>
            <p className="cc-text-muted mb-0">
              Real feedback from professionals and interns who launched their next chapter on CareerConnect.
            </p>
          </div>

          <div className="row g-4">
            {testimonials.map((item) => (
              <div className="col-md-4" key={item.id}>
                <article className="cc-card p-4 h-100 d-flex flex-column">
                  <div className="text-warning mb-3" aria-label={`${item.rating} out of 5 stars`}>
                    {Array.from({ length: item.rating || 5 }).map((_, idx) => (
                      <i key={idx} className="bi bi-star-fill me-1"></i>
                    ))}
                  </div>
                  <p className="cc-text-strong mb-4 flex-grow-1">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                  <div className="d-flex align-items-center gap-3 pt-3 border-top">
                    <span
                      className="rounded-circle d-inline-flex align-items-center justify-content-center fw-bold text-white"
                      style={{ width: '42px', height: '42px', backgroundColor: 'var(--cc-primary)' }}
                    >
                      {item.name
                        .split(' ')
                        .map((part) => part[0])
                        .join('')}
                    </span>
                    <div>
                      <div className="fw-semibold small cc-text-strong">{item.name}</div>
                      <div className="small cc-text-muted">{item.role}</div>
                    </div>
                  </div>
                </article>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 11. Call To Action */}
      <section className="cc-section pb-4">
        <div className="container">
          <div className="cc-cta-banner p-4 p-md-5">
            <div className="row align-items-center g-4">
              <div className="col-lg-8">
                <span className="badge bg-white text-primary px-3 py-2 mb-3 fw-semibold">
                  Take the Next Step
                </span>
                <h2 className="fw-bold text-white mb-2">
                  Ready to Accelerate Your Career Journey?
                </h2>
                <p className="mb-0 text-white-50">
                  Create your free candidate account today, save top jobs, and track every application in real time.
                </p>
              </div>
              <div className="col-lg-4 d-flex flex-wrap gap-2 justify-content-lg-end">
                <Link to="/register" className="btn btn-light text-primary fw-semibold px-4 py-2">
                  Create Account
                </Link>
                <Link to="/jobs" className="btn btn-outline-light px-4 py-2">
                  Browse Jobs
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 12. Newsletter Subscription */}
      <section className="cc-section pt-4">
        <div className="container">
          <div className="cc-card p-4 p-md-5">
            <div className="row align-items-center g-4">
              <div className="col-lg-6">
                <h2 className="h4 fw-bold mb-2">
                  <i className="bi bi-envelope-check-fill text-primary me-2"></i>
                  Subscribe to Weekly Job Alerts
                </h2>
                <p className="cc-text-muted mb-0">
                  Get curated internships, remote roles, and career advice delivered straight to your inbox.
                </p>
              </div>

              <div className="col-lg-6">
                <form onSubmit={handleSubmit(onNewsletterSubmit)} noValidate>
                  <div className="input-group">
                    <input
                      type="email"
                      className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                      placeholder="Enter your email address"
                      aria-label="Newsletter email address"
                      {...register('email', {
                        required: 'Email address is required.',
                        pattern: {
                          value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                          message: 'Please enter a valid email address.',
                        },
                      })}
                    />
                    <button
                      type="submit"
                      className="btn btn-primary px-4"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? 'Subscribing...' : 'Subscribe'}
                    </button>
                  </div>
                  {errors.email && (
                    <div className="text-danger small mt-2">
                      <i className="bi bi-exclamation-circle me-1"></i>
                      {errors.email.message}
                    </div>
                  )}
                  {newsletterSubscribed && !errors.email && (
                    <div className="alert alert-success py-2 px-3 mt-3 mb-0 small d-flex align-items-center justify-content-between">
                      <span>
                        <i className="bi bi-check-circle-fill me-2"></i>
                        Subscribed! You will receive weekly CareerConnect job alerts.
                      </span>
                      <button
                        type="button"
                        className="btn-close btn-sm"
                        aria-label="Dismiss"
                        onClick={() => setNewsletterSubscribed(false)}
                      ></button>
                    </div>
                  )}
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default HomePage;
