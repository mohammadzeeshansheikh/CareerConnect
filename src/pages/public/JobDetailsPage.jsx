import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import JobCard from '../../components/cards/JobCard.jsx';
import Breadcrumb from '../../components/common/Breadcrumb.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import Toast from '../../components/common/Toast.jsx';
import FormInput from '../../components/forms/FormInput.jsx';
import Loader from '../../components/loaders/Loader.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { applicationService } from '../../services/applicationService.js';
import { companyService } from '../../services/companyService.js';
import { jobService } from '../../services/jobService.js';
import { portalService } from '../../services/portalService.js';
import { STORAGE_KEYS } from '../../utils/constants.js';

function JobDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, isAdmin } = useAuth();

  const [job, setJob] = useState(null);
  const [company, setCompany] = useState(null);
  const [similarJobs, setSimilarJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [savedRecords, setSavedRecords] = useState([]);
  const [appliedJobIds, setAppliedJobIds] = useState([]);
  const [activeApplyJobId, setActiveApplyJobId] = useState(null);
  const [isTogglingSave, setIsTogglingSave] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '', variant: 'success' });

  const activeSavedRecord = job
    ? savedRecords.find((item) => item.jobId === job.id) || null
    : null;
  const isSaved = Boolean(activeSavedRecord);
  const hasApplied = job ? appliedJobIds.includes(job.id) : false;
  const showApplyForm = job ? activeApplyJobId === job.id : false;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      coverLetter: '',
    },
  });

  useEffect(() => {
    let active = true;
    const requests = [jobService.getAll(), companyService.getAll()];
    if (isAuthenticated && user?.id && !isAdmin) {
      requests.push(applicationService.getSavedJobs(user.id));
      requests.push(applicationService.getByUser(user.id));
    }

    Promise.all(requests)
      .then(([allJobs, allCompanies, savedList = [], userApps = []]) => {
        if (!active) return;
        const foundJob = allJobs.find((item) => item.id === id) || null;
        setJob(foundJob);
        setSavedRecords(savedList);
        setAppliedJobIds(
          userApps.filter((app) => app.status !== 'Withdrawn').map((app) => app.jobId)
        );

        if (foundJob) {
          setCompany(allCompanies.find((c) => c.id === foundJob.companyId) || null);
          setSimilarJobs(
            allJobs
              .filter(
                (item) =>
                  item.id !== foundJob.id &&
                  item.status !== 'Inactive' &&
                  (item.category === foundJob.category || item.companyId === foundJob.companyId)
              )
              .slice(0, 3)
          );
          try {
            const existing = JSON.parse(localStorage.getItem(STORAGE_KEYS.RECENTLY_VIEWED) || '[]');
            const updated = [foundJob.id, ...existing.filter((itemId) => itemId !== foundJob.id)].slice(0, 6);
            localStorage.setItem(STORAGE_KEYS.RECENTLY_VIEWED, JSON.stringify(updated));
          } catch {
            // Ignore storage errors
          }
        } else {
          setCompany(null);
          setSimilarJobs([]);
        }
      })
      .catch(() => {
        if (!active) return;
        setJob(null);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, isAuthenticated, user?.id, isAdmin]);

  const showToast = (message, variant = 'success') => {
    setToast({ show: true, message, variant });
  };

  const requireCandidateAuth = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location } });
      return false;
    }
    if (isAdmin) {
      showToast('Please sign in with a candidate account to save or apply for jobs.', 'warning');
      return false;
    }
    return true;
  };

  const handleToggleSave = async () => {
    if (!requireCandidateAuth() || !job || isTogglingSave) return;
    setIsTogglingSave(true);
    try {
      if (activeSavedRecord) {
        await applicationService.removeSavedJob(activeSavedRecord.id);
        setSavedRecords((prev) => prev.filter((item) => item.id !== activeSavedRecord.id));
        showToast(`Removed "${job.title}" from saved jobs.`, 'info');
      } else {
        const created = await applicationService.saveJob({
          userId: user.id,
          jobId: job.id,
        });
        setSavedRecords((prev) => [...prev, created]);
        showToast(`Saved "${job.title}" to your saved jobs.`, 'success');
      }
    } catch (err) {
      showToast(err.message || 'Could not update saved jobs.', 'danger');
    } finally {
      setIsTogglingSave(false);
    }
  };

  const handleOpenApplyForm = () => {
    if (!requireCandidateAuth() || !job) return;
    setActiveApplyJobId((prev) => (prev === job.id ? null : job.id));
  };

  const onApplySubmit = async (data) => {
    if (!requireCandidateAuth() || !job) return;
    try {
      await applicationService.create({
        userId: user.id,
        jobId: job.id,
        companyId: job.companyId,
        coverLetter: data.coverLetter.trim(),
      });
      await portalService.createNotification({
        userId: user.id,
        title: 'Application Submitted',
        message: `Your application for ${job.title} at ${job.companyName} has been received.`,
        type: 'application',
      });
      window.dispatchEvent(new CustomEvent('careerconnect:notifications-updated'));
      setAppliedJobIds((prev) => (prev.includes(job.id) ? prev : [...prev, job.id]));
      setActiveApplyJobId(null);
      reset();
      showToast(`Application submitted for "${job.title}"!`, 'success');
    } catch (err) {
      showToast(err.message || 'Failed to submit application.', 'danger');
    }
  };

  if (isLoading) {
    return (
      <section className="cc-section">
        <div className="container">
          <Loader text="Loading job details..." />
        </div>
      </section>
    );
  }

  if (!job) {
    return (
      <section className="cc-section">
        <div className="container">
          <Breadcrumb items={[{ label: 'Find Jobs', to: '/jobs' }, { label: 'Not Found' }]} />
          <EmptyState
            icon="bi-briefcase"
            title="Job Posting Not Found"
            description="This job listing may have expired or been removed."
            actionLabel="Browse All Jobs"
            onAction={() => navigate('/jobs')}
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
              { label: 'Find Jobs', to: '/jobs' },
              { label: job.title },
            ]}
          />

          <div className="cc-card p-4 p-md-5">
            <div className="d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-4">
              <div className="d-flex align-items-start gap-3">
                <div
                  className="cc-company-logo"
                  style={{
                    backgroundColor: job.companyColor || 'var(--cc-primary)',
                    width: '64px',
                    height: '64px',
                    fontSize: '1.35rem',
                  }}
                >
                  {job.companyInitials}
                </div>
                <div>
                  <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                    <StatusBadge status={job.jobType} />
                    <span className="badge cc-badge-soft-accent">{job.workMode}</span>
                    <span className="badge cc-badge-soft-primary">{job.experienceLevel}</span>
                  </div>
                  <h1 className="h2 fw-bold mb-1">{job.title}</h1>
                  <div className="d-flex flex-wrap align-items-center gap-3 small cc-text-muted">
                    <Link
                      to={`/companies/${job.companyId}`}
                      className="fw-semibold text-decoration-none"
                    >
                      <i className="bi bi-building me-1"></i>
                      {job.companyName}
                    </Link>
                    <span>
                      <i className="bi bi-geo-alt me-1 text-primary"></i>
                      {job.location}
                    </span>
                    <span>
                      <i className="bi bi-cash-stack me-1 text-success"></i>
                      {job.salary}
                    </span>
                  </div>
                </div>
              </div>

              <div className="d-flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleToggleSave}
                  disabled={isTogglingSave}
                  className={`btn ${isSaved ? 'btn-primary' : 'btn-outline-secondary'} px-4`}
                >
                  <i className={`bi ${isSaved ? 'bi-bookmark-fill' : 'bi-bookmark'} me-2`}></i>
                  {isSaved ? 'Saved' : 'Save Job'}
                </button>
                <button
                  type="button"
                  onClick={handleOpenApplyForm}
                  disabled={hasApplied}
                  className={`btn ${hasApplied ? 'btn-success' : 'btn-primary'} px-4`}
                >
                  <i className={`bi ${hasApplied ? 'bi-check-circle-fill' : 'bi-send-fill'} me-2`}></i>
                  {hasApplied ? 'Applied' : 'Apply Now'}
                </button>
              </div>
            </div>

            {showApplyForm && !hasApplied && (
              <div className="mt-4 pt-4 border-top">
                <h2 className="h5 fw-bold mb-2">Quick Application</h2>
                <p className="small cc-text-muted mb-3">
                  Submitting as <strong>{user?.fullName}</strong> ({user?.email}) with resume{' '}
                  <strong>{user?.resumeName || 'Profile Resume'}</strong>.
                </p>
                <form onSubmit={handleSubmit(onApplySubmit)} noValidate>
                  <FormInput
                    id="applyCoverLetter"
                    as="textarea"
                    rows={4}
                    label="Cover Note / Why You Are a Great Fit"
                    placeholder="Highlight your relevant experience, projects, and availability..."
                    required
                    error={errors.coverLetter}
                    register={register('coverLetter', {
                      required: 'Please include a short cover note before submitting.',
                      validate: (value) =>
                        String(value || '').trim().length >= 20 ||
                        'Cover note must be at least 20 characters.',
                    })}
                  />
                  <div className="d-flex flex-wrap gap-2">
                    <button
                      type="submit"
                      className="btn btn-primary px-4"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? 'Submitting...' : 'Submit Application'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-secondary px-4"
                      onClick={() => setActiveApplyJobId(null)}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="cc-section">
        <div className="container">
          <div className="row g-4">
            <div className="col-lg-8">
              <div className="cc-card p-4 p-md-5 mb-4">
                <h2 className="h4 fw-bold mb-3">Job Description</h2>
                <p className="cc-text-muted mb-4">{job.description}</p>

                {Array.isArray(job.responsibilities) && job.responsibilities.length > 0 && (
                  <div className="mb-4">
                    <h3 className="h5 fw-semibold mb-3">Key Responsibilities</h3>
                    <ul className="d-flex flex-column gap-2 ps-3 mb-0">
                      {job.responsibilities.map((item, idx) => (
                        <li key={idx} className="cc-text-muted">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {Array.isArray(job.qualifications) && job.qualifications.length > 0 && (
                  <div className="mb-4">
                    <h3 className="h5 fw-semibold mb-3">Qualifications</h3>
                    <ul className="d-flex flex-column gap-2 ps-3 mb-0">
                      {job.qualifications.map((item, idx) => (
                        <li key={idx} className="cc-text-muted">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {Array.isArray(job.skills) && job.skills.length > 0 && (
                  <div>
                    <h3 className="h5 fw-semibold mb-3">Required Skills</h3>
                    <div className="d-flex flex-wrap gap-2">
                      {job.skills.map((skill) => (
                        <span
                          key={skill}
                          className="badge cc-badge-soft-primary px-3 py-2 fw-medium"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="col-lg-4">
              <div className="cc-card p-4 mb-4">
                <h2 className="h5 fw-bold mb-3 pb-2 border-bottom">Job Overview</h2>
                <ul className="list-unstyled d-flex flex-column gap-3 mb-0 small">
                  <li className="d-flex justify-content-between">
                    <span className="cc-text-muted">Category</span>
                    <span className="fw-semibold cc-text-strong">{job.category}</span>
                  </li>
                  <li className="d-flex justify-content-between">
                    <span className="cc-text-muted">Employment Type</span>
                    <span className="fw-semibold cc-text-strong">{job.jobType}</span>
                  </li>
                  <li className="d-flex justify-content-between">
                    <span className="cc-text-muted">Work Mode</span>
                    <span className="fw-semibold cc-text-strong">{job.workMode}</span>
                  </li>
                  <li className="d-flex justify-content-between">
                    <span className="cc-text-muted">Experience Level</span>
                    <span className="fw-semibold cc-text-strong">{job.experienceLevel}</span>
                  </li>
                  <li className="d-flex justify-content-between">
                    <span className="cc-text-muted">Compensation</span>
                    <span className="fw-semibold text-success">{job.salary}</span>
                  </li>
                  <li className="d-flex justify-content-between">
                    <span className="cc-text-muted">Posted Date</span>
                    <span className="fw-semibold cc-text-strong">{job.postedDate}</span>
                  </li>
                  <li className="d-flex justify-content-between">
                    <span className="cc-text-muted">Application Deadline</span>
                    <span className="fw-semibold text-danger">{job.deadline}</span>
                  </li>
                </ul>
              </div>

              {company && (
                <div className="cc-card p-4">
                  <h2 className="h5 fw-bold mb-3 pb-2 border-bottom">About the Company</h2>
                  <div className="d-flex align-items-center gap-3 mb-3">
                    <div
                      className="cc-company-logo"
                      style={{ backgroundColor: company.brandColor }}
                    >
                      {company.initials}
                    </div>
                    <div>
                      <div className="fw-semibold cc-text-strong">{company.name}</div>
                      <div className="small cc-text-muted">{company.industry}</div>
                    </div>
                  </div>
                  <p className="small cc-text-muted mb-3">{company.description}</p>
                  <Link
                    to={`/companies/${company.id}`}
                    className="btn btn-outline-secondary w-100 btn-sm"
                  >
                    View Company Profile <i className="bi bi-arrow-right ms-1"></i>
                  </Link>
                </div>
              )}
            </div>
          </div>

          {similarJobs.length > 0 && (
            <div className="mt-5">
              <div className="d-flex align-items-center justify-content-between mb-4">
                <h2 className="h4 fw-bold mb-0">Similar Jobs</h2>
                <Link to="/jobs" className="btn btn-outline-secondary btn-sm">
                  View All Jobs
                </Link>
              </div>
              <div className="row g-4">
                {similarJobs.map((similarJob) => (
                  <div className="col-md-6 col-lg-4" key={similarJob.id}>
                    <JobCard job={similarJob} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <Toast
        show={toast.show}
        message={toast.message}
        variant={toast.variant}
        onClose={() => setToast((prev) => ({ ...prev, show: false }))}
      />
    </>
  );
}

export default JobDetailsPage;
