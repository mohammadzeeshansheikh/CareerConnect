import { useEffect, useMemo, useState } from 'react';
import SearchBar from '../../components/common/SearchBar.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import Toast from '../../components/common/Toast.jsx';
import ConfirmDialog from '../../components/modals/ConfirmDialog.jsx';
import Modal from '../../components/modals/Modal.jsx';
import DataTable from '../../components/tables/DataTable.jsx';
import { applicationService } from '../../services/applicationService.js';
import { jobService } from '../../services/jobService.js';
import { portalService } from '../../services/portalService.js';
import { userService } from '../../services/userService.js';
import { APPLICATION_STATUSES } from '../../utils/constants.js';

function ManageApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [usersMap, setUsersMap] = useState({});
  const [jobsMap, setJobsMap] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [viewApplication, setViewApplication] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '', variant: 'success' });

  useEffect(() => {
    let active = true;
    Promise.all([
      applicationService.getAll(),
      userService.getAll(),
      jobService.getAll(),
    ])
      .then(([appList, userList, jobList]) => {
        if (!active) return;
        const uMap = {};
        userList.forEach((u) => {
          uMap[u.id] = u;
        });
        const jMap = {};
        jobList.forEach((j) => {
          jMap[j.id] = j;
        });
        setUsersMap(uMap);
        setJobsMap(jMap);
        setApplications(appList);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Failed to load applications.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const enriched = useMemo(() => {
    return applications
      .map((app) => ({
        ...app,
        candidateName: usersMap[app.userId]?.fullName || 'Candidate',
        candidateEmail: usersMap[app.userId]?.email || '',
        candidatePhone: usersMap[app.userId]?.phone || '—',
        candidateResume: usersMap[app.userId]?.resumeName || 'Profile Resume',
        jobTitle: jobsMap[app.jobId]?.title || 'Role',
        companyName: jobsMap[app.jobId]?.companyName || 'Employer',
      }))
      .sort((a, b) => (b.appliedDate || '').localeCompare(a.appliedDate || ''));
  }, [applications, usersMap, jobsMap]);

  const filteredApplications = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return enriched.filter((item) => {
      if (statusFilter && item.status !== statusFilter) return false;
      if (term) {
        const haystack = `${item.candidateName} ${item.candidateEmail} ${item.jobTitle} ${item.companyName} ${item.status}`.toLowerCase();
        if (!haystack.includes(term)) return false;
      }
      return true;
    });
  }, [enriched, searchTerm, statusFilter]);

  const handleStatusChange = async (application, nextStatus) => {
    if (nextStatus === application.status) return;
    try {
      const updated = await applicationService.patch(application.id, { status: nextStatus });
      setApplications((prev) =>
        prev.map((item) => (item.id === application.id ? { ...item, ...updated } : item))
      );
      if (viewApplication?.id === application.id) {
        setViewApplication((prev) => (prev ? { ...prev, status: nextStatus } : null));
      }
      await portalService.createNotification({
        userId: application.userId,
        title: `Application ${nextStatus}`,
        message: `Your application for ${application.jobTitle} at ${application.companyName} was updated to ${nextStatus}.`,
        type: 'application',
      });
      setToast({
        show: true,
        message: `Updated ${application.candidateName}'s application to "${nextStatus}".`,
        variant: 'success',
      });
    } catch (err) {
      setToast({
        show: true,
        message: err.message || 'Failed to update application status.',
        variant: 'danger',
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsProcessing(true);
    try {
      await applicationService.remove(deleteTarget.id);
      setApplications((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      setToast({
        show: true,
        message: 'Application record deleted.',
        variant: 'info',
      });
      setDeleteTarget(null);
    } catch (err) {
      setToast({
        show: true,
        message: err.message || 'Could not delete application.',
        variant: 'danger',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const columns = [
    {
      key: 'candidateName',
      label: 'Candidate',
      render: (row) => (
        <div>
          <div className="fw-semibold cc-text-strong">{row.candidateName}</div>
          <div className="small cc-text-muted">{row.candidateEmail}</div>
        </div>
      ),
    },
    {
      key: 'jobTitle',
      label: 'Position & Company',
      render: (row) => (
        <div>
          <div className="fw-semibold small cc-text-strong">{row.jobTitle}</div>
          <div className="small cc-text-muted">{row.companyName}</div>
        </div>
      ),
    },
    {
      key: 'appliedDate',
      label: 'Applied',
      render: (row) => <span className="small">{row.appliedDate}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      label: 'Stage & Actions',
      headerClassName: 'text-end',
      cellClassName: 'text-end',
      render: (row) => (
        <div className="d-inline-flex flex-wrap justify-content-end align-items-center gap-2">
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            onClick={() => setViewApplication(row)}
          >
            Details
          </button>
          <select
            className="form-select form-select-sm"
            style={{ width: '165px' }}
            value={row.status}
            aria-label={`Change status for ${row.candidateName}`}
            onChange={(e) => handleStatusChange(row, e.target.value)}
          >
            {APPLICATION_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="btn btn-outline-danger btn-sm"
            aria-label="Delete application"
            onClick={() => setDeleteTarget(row)}
          >
            <i className="bi bi-trash"></i>
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="container-fluid px-0">
      <div className="cc-card p-4 mb-4">
        <h1 className="h3 fw-bold mb-1">Manage Applications</h1>
        <p className="cc-text-muted mb-0">
          Inspect candidate cover letters, verify resumes, and advance hiring stages.
        </p>
      </div>

      {error && <div className="alert alert-danger mb-4">{error}</div>}

      <div className="cc-surface p-3 mb-4">
        <div className="row g-3 align-items-center">
          <div className="col-md-8">
            <SearchBar
              value={searchTerm}
              onChange={setSearchTerm}
              onClear={() => setSearchTerm('')}
              placeholder="Search candidate, job title, or company..."
              ariaLabel="Search applications"
            />
          </div>
          <div className="col-md-4">
            <select
              className="form-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter applications by status"
            >
              <option value="">All Statuses</option>
              {APPLICATION_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filteredApplications}
        isLoading={isLoading}
        emptyIcon="bi-file-earmark-check"
        emptyTitle="No applications found"
        emptyDescription="No candidate applications match your current search or filter."
      />

      <Modal
        show={Boolean(viewApplication)}
        title="Application Review"
        size="md"
        onClose={() => setViewApplication(null)}
        footer={
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={() => setViewApplication(null)}
          >
            Close
          </button>
        }
      >
        {viewApplication && (
          <div className="d-flex flex-column gap-3 small">
            <div>
              <div className="fw-bold fs-6 cc-text-strong">{viewApplication.jobTitle}</div>
              <div className="cc-text-muted">{viewApplication.companyName}</div>
            </div>
            <div className="p-3 rounded-3 border" style={{ backgroundColor: 'var(--cc-bg-subtle)' }}>
              <div><strong>Candidate:</strong> {viewApplication.candidateName}</div>
              <div><strong>Email:</strong> {viewApplication.candidateEmail}</div>
              <div><strong>Phone:</strong> {viewApplication.candidatePhone}</div>
              <div><strong>Resume:</strong> {viewApplication.candidateResume}</div>
              <div><strong>Applied Date:</strong> {viewApplication.appliedDate}</div>
              <div className="mt-2">
                <strong>Current Stage:</strong> <StatusBadge status={viewApplication.status} />
              </div>
            </div>
            <div>
              <strong className="d-block mb-1">Cover Letter / Pitch:</strong>
              <p className="cc-text-muted mb-0">
                {viewApplication.coverLetter || 'No cover letter submitted.'}
              </p>
            </div>
            <div>
              <label htmlFor="modalAppStatus" className="form-label fw-semibold">
                Update Application Stage
              </label>
              <select
                id="modalAppStatus"
                className="form-select form-select-sm"
                value={viewApplication.status}
                onChange={(e) => handleStatusChange(viewApplication, e.target.value)}
              >
                {APPLICATION_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        show={Boolean(deleteTarget)}
        title="Delete Application"
        message={`Delete the application from ${deleteTarget?.candidateName} for "${deleteTarget?.jobTitle}"?`}
        confirmLabel="Delete"
        confirmVariant="danger"
        isProcessing={isProcessing}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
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

export default ManageApplicationsPage;
