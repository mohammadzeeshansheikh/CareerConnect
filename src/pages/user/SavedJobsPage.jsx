import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import EmptyState from '../../components/common/EmptyState.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import Toast from '../../components/common/Toast.jsx';
import FormInput from '../../components/forms/FormInput.jsx';
import SkeletonLoader from '../../components/loaders/SkeletonLoader.jsx';
import ConfirmDialog from '../../components/modals/ConfirmDialog.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { applicationService } from '../../services/applicationService.js';
import { jobService } from '../../services/jobService.js';
import { portalService } from '../../services/portalService.js';

function SavedJobsPage() {
  const { user } = useAuth();
  const [savedRecords, setSavedRecords] = useState([]);
  const [jobsMap, setJobsMap] = useState({});
  const [appliedJobIds, setAppliedJobIds] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const [removeTarget, setRemoveTarget] = useState(null);
  const [isRemoving, setIsRemoving] = useState(false);

  const [applyTarget, setApplyTarget] = useState(null);
  const [isApplying, setIsApplying] = useState(false);

  const [toast, setToast] = useState({ show: false, message: '', variant: 'success' });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      coverLetter: '',
    },
  });

  useEffect(() => {
    if (!user?.id) return undefined;
    let active = true;

    Promise.all([
      applicationService.getSavedJobs(user.id),
      jobService.getAll(),
      applicationService.getByUser(user.id),
    ])
      .then(([savedList, jobList, userApps]) => {
        if (!active) return;
        const map = {};
        jobList.forEach((job) => {
          map[job.id] = job;
        });
        setJobsMap(map);
        setSavedRecords(savedList);
        setAppliedJobIds(
          userApps.filter((a) => a.status !== 'Withdrawn').map((a) => a.jobId)
        );
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Failed to load saved jobs.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user?.id]);

  const savedItems = useMemo(() => {
    return savedRecords
      .map((record) => ({
        ...record,
        job: jobsMap[record.jobId] || null,
      }))
      .filter((entry) => Boolean(entry.job));
  }, [savedRecords, jobsMap]);

  const handleConfirmRemove = async () => {
    if (!removeTarget) return;
    setIsRemoving(true);
    try {
      await applicationService.removeSavedJob(removeTarget.id);
      setSavedRecords((prev) => prev.filter((item) => item.id !== removeTarget.id));
      setToast({
        show: true,
        message: `Removed "${removeTarget.job.title}" from saved jobs.`,
        variant: 'info',
      });
      setRemoveTarget(null);
    } catch (err) {
      setToast({
        show: true,
        message: err.message || 'Failed to remove saved job.',
        variant: 'danger',
      });
    } finally {
      setIsRemoving(false);
    }
  };

  const openApplyModal = (job) => {
    reset({
      coverLetter: `Excited to apply for the ${job.title} position at ${job.companyName}. My background in ${user?.headline || 'software and product execution'} aligns closely with your requirements.`,
    });
    setApplyTarget(job);
  };

  const handleQuickApply = async (formData) => {
    if (!applyTarget || !user?.id) return;
    setIsApplying(true);
    try {
      await applicationService.create({
        userId: user.id,
        jobId: applyTarget.id,
        companyId: applyTarget.companyId,
        coverLetter: formData.coverLetter.trim(),
      });
      await portalService.createNotification({
        userId: user.id,
        title: 'Application Submitted',
        message: `You applied for ${applyTarget.title} at ${applyTarget.companyName}.`,
        type: 'application',
      });
      window.dispatchEvent(new CustomEvent('careerconnect:notifications-updated'));
      setAppliedJobIds((prev) =>
        prev.includes(applyTarget.id) ? prev : [...prev, applyTarget.id]
      );
      setToast({
        show: true,
        message: `Application submitted for ${applyTarget.title}!`,
        variant: 'success',
      });
      setApplyTarget(null);
    } catch (err) {
      setToast({
        show: true,
        message: err.message || 'Could not submit application.',
        variant: 'danger',
      });
    } finally {
      setIsApplying(false);
    }
  };

  return (
    <div className="container-fluid px-0">
      <div className="cc-card p-4 mb-4">
        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
          <div>
            <h1 className="h3 fw-bold mb-1">Saved Jobs</h1>
            <p className="cc-text-muted mb-0">
              Review bookmarked opportunities and apply whenever you are ready.
            </p>
          </div>
          <Link to="/user/browse-jobs" className="btn btn-outline-secondary btn-sm px-3">
            <i className="bi bi-search me-1"></i>
            Find More Jobs
          </Link>
        </div>
      </div>

      {error && <div className="alert alert-danger mb-4">{error}</div>}

      {isLoading ? (
        <SkeletonLoader count={4} colClass="col-md-6" />
      ) : savedItems.length === 0 ? (
        <EmptyState
          icon="bi-bookmark-heart"
          title="No saved jobs yet"
          description="Bookmark interesting openings from the job board to compare roles and apply later."
          actionLabel="Browse Jobs"
          actionTo="/user/browse-jobs"
        />
      ) : (
        <div className="row g-4">
          {savedItems.map((entry) => {
            const { job } = entry;
            const alreadyApplied = appliedJobIds.includes(job.id);

            return (
              <div className="col-md-6" key={entry.id}>
                <article className="cc-card cc-card-hover p-4 h-100 d-flex flex-column">
                  <div className="d-flex flex-wrap align-items-start justify-content-between gap-2 mb-3">
                    <div className="d-flex align-items-center gap-3 min-w-0 flex-grow-1">
                      <div
                        className="cc-company-logo"
                        style={{ backgroundColor: job.companyColor || 'var(--cc-primary)' }}
                      >
                        {job.companyInitials || job.companyName?.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <Link
                          to={`/jobs/${job.id}`}
                          className="cc-heading fw-semibold fs-6 text-decoration-none cc-text-strong d-block text-break"
                        >
                          {job.title}
                        </Link>
                        <div className="small cc-text-muted text-truncate">{job.companyName}</div>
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

                  <div className="small cc-text-muted mb-4">
                    <i className="bi bi-bookmark-check me-1 text-primary"></i>
                    Saved on {entry.savedDate}
                  </div>

                  <div className="mt-auto pt-3 border-top d-flex flex-wrap align-items-center justify-content-between gap-2">
                    <button
                      type="button"
                      className="btn btn-outline-danger btn-sm"
                      onClick={() => setRemoveTarget(entry)}
                    >
                      <i className="bi bi-trash me-1"></i>
                      Remove
                    </button>

                    <div className="d-flex gap-2">
                      <Link to={`/jobs/${job.id}`} className="btn btn-outline-secondary btn-sm">
                        Details
                      </Link>
                      {alreadyApplied ? (
                        <span className="btn btn-success btn-sm disabled">
                          <i className="bi bi-check2 me-1"></i>
                          Applied
                        </span>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => openApplyModal(job)}
                        >
                          Apply Now
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              </div>
            );
          })}
        </div>
      )}

      {/* Quick Apply Modal */}
      {applyTarget && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          role="dialog"
          aria-modal="true"
          style={{ backgroundColor: 'rgba(15, 23, 42, 0.55)', zIndex: 1060 }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">Apply to {applyTarget.title}</h5>
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Close"
                  disabled={isApplying}
                  onClick={() => setApplyTarget(null)}
                ></button>
              </div>
              <form onSubmit={handleSubmit(handleQuickApply)} noValidate>
                <div className="modal-body">
                  <p className="small cc-text-muted mb-3">
                    Applying as <strong>{user?.fullName}</strong> ({user?.email}) with resume{' '}
                    <strong>{user?.resumeName || 'Profile Resume'}</strong>.
                  </p>
                  <FormInput
                    id="savedJobCoverLetter"
                    label="Cover Letter / Pitch"
                    as="textarea"
                    rows={4}
                    required
                    placeholder="Briefly describe why you are a strong fit for this role..."
                    error={errors.coverLetter}
                    register={register('coverLetter', {
                      required: 'Please provide a brief cover note.',
                      minLength: {
                        value: 20,
                        message: 'Please write at least 20 characters.',
                      },
                    })}
                  />
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    disabled={isApplying}
                    onClick={() => setApplyTarget(null)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={isApplying}>
                    {isApplying ? 'Submitting...' : 'Submit Application'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        show={Boolean(removeTarget)}
        title="Remove Saved Job"
        message={`Remove "${removeTarget?.job?.title}" from your saved jobs list?`}
        confirmLabel="Remove"
        confirmVariant="danger"
        isProcessing={isRemoving}
        onConfirm={handleConfirmRemove}
        onCancel={() => setRemoveTarget(null)}
      />

      <Toast
        show={toast.show}
        message={toast.message}
        variant={toast.variant}
        onClose={() => setToast((prev) => ({ ...prev, show: false }))}
      />
    </div>
  );
}

export default SavedJobsPage;
