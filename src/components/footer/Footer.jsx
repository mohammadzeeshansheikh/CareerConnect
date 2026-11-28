import { Link } from 'react-router-dom';
import { APP_CONFIG } from '../../utils/constants.js';

function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="cc-footer pt-5 pb-4 mt-auto">
      <div className="container">
        <div className="row g-4 pb-4">
          <div className="col-lg-4 col-md-6">
            <Link to="/" className="d-inline-flex align-items-center gap-2 text-decoration-none mb-3">
              <span
                className="d-inline-flex align-items-center justify-content-center rounded-3 text-white"
                style={{ width: '40px', height: '40px', backgroundColor: 'var(--cc-primary)' }}
              >
                <i className="bi bi-briefcase-fill fs-5"></i>
              </span>
              <span className="cc-heading fw-bold fs-4 text-white">{APP_CONFIG.NAME}</span>
            </Link>
            <p className="mb-3" style={{ maxWidth: '340px', fontSize: '0.94rem' }}>
              {APP_CONFIG.TAGLINE}. Discover verified roles, internships, and top employers tailored to your skills and career ambitions.
            </p>
            <div className="d-flex align-items-center gap-2">
              <a
                href="#linkedin"
                onClick={(e) => e.preventDefault()}
                className="cc-footer-social"
                aria-label="CareerConnect on LinkedIn"
              >
                <i className="bi bi-linkedin"></i>
              </a>
              <a
                href="#twitter"
                onClick={(e) => e.preventDefault()}
                className="cc-footer-social"
                aria-label="CareerConnect on Twitter"
              >
                <i className="bi bi-twitter-x"></i>
              </a>
              <a
                href="#github"
                onClick={(e) => e.preventDefault()}
                className="cc-footer-social"
                aria-label="CareerConnect on GitHub"
              >
                <i className="bi bi-github"></i>
              </a>
              <a
                href="#instagram"
                onClick={(e) => e.preventDefault()}
                className="cc-footer-social"
                aria-label="CareerConnect on Instagram"
              >
                <i className="bi bi-instagram"></i>
              </a>
            </div>
          </div>

          <div className="col-lg-2 col-sm-6">
            <h6 className="cc-footer-heading">Quick Links</h6>
            <ul className="list-unstyled d-flex flex-column gap-1 mb-0">
              <li>
                <Link to="/" className="cc-footer-link">
                  <i className="bi bi-chevron-right small"></i> Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="cc-footer-link">
                  <i className="bi bi-chevron-right small"></i> About Us
                </Link>
              </li>
              <li>
                <Link to="/jobs" className="cc-footer-link">
                  <i className="bi bi-chevron-right small"></i> Find Jobs
                </Link>
              </li>
              <li>
                <Link to="/companies" className="cc-footer-link">
                  <i className="bi bi-chevron-right small"></i> Companies
                </Link>
              </li>
              <li>
                <Link to="/contact" className="cc-footer-link">
                  <i className="bi bi-chevron-right small"></i> Contact
                </Link>
              </li>
            </ul>
          </div>

          <div className="col-lg-3 col-sm-6">
            <h6 className="cc-footer-heading">For Candidates</h6>
            <ul className="list-unstyled d-flex flex-column gap-1 mb-0">
              <li>
                <Link to="/jobs" className="cc-footer-link">
                  <i className="bi bi-chevron-right small"></i> Browse Opportunities
                </Link>
              </li>
              <li>
                <Link to="/companies" className="cc-footer-link">
                  <i className="bi bi-chevron-right small"></i> Featured Employers
                </Link>
              </li>
              <li>
                <Link to="/register" className="cc-footer-link">
                  <i className="bi bi-chevron-right small"></i> Create Account
                </Link>
              </li>
              <li>
                <Link to="/login" className="cc-footer-link">
                  <i className="bi bi-chevron-right small"></i> Candidate Sign In
                </Link>
              </li>
            </ul>
          </div>

          <div className="col-lg-3 col-md-6">
            <h6 className="cc-footer-heading">Contact Info</h6>
            <ul className="list-unstyled d-flex flex-column gap-2 mb-0" style={{ fontSize: '0.92rem' }}>
              <li className="d-flex align-items-start gap-2">
                <i className="bi bi-geo-alt-fill text-primary mt-1"></i>
                <span>100 Feet Road, Indiranagar, Bengaluru, Karnataka 560038</span>
              </li>
              <li className="d-flex align-items-center gap-2">
                <i className="bi bi-envelope-fill text-primary flex-shrink-0"></i>
                <Link to="/contact" className="cc-footer-link p-0 text-break">
                  support@careerconnect.in
                </Link>
              </li>
              <li className="d-flex align-items-center gap-2">
                <i className="bi bi-telephone-fill text-primary"></i>
                <span>+91 80 4123 5678</span>
              </li>
            </ul>
          </div>
        </div>

        <hr className="cc-footer-divider my-3" />

        <div className="d-flex flex-column flex-sm-row align-items-center justify-content-between gap-2 pt-2 small">
          <div>
            &copy; {currentYear} <strong className="text-white">{APP_CONFIG.NAME}</strong>. All rights reserved.
          </div>
          <div className="d-flex align-items-center gap-3">
            <Link to="/about" className="cc-footer-link p-0 small">
              About
            </Link>
            <Link to="/contact" className="cc-footer-link p-0 small">
              Help &amp; FAQ
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
