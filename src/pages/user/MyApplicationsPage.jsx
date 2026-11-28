import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import ApplicationTracker from '../../components/applications/ApplicationTracker.jsx';
import StatCard from '../../components/cards/StatCard.jsx';
import SearchBar from '../../components/common/SearchBar.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import Toast from '../../components/common/Toast.jsx';
import ConfirmDialog from '../../components/modals/ConfirmDialog.jsx';
import DataTable from '../../components/tables/DataTable.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { applicationService } from '../../services/applicationService.js';
import { jobService } from '../../services/jobService.js';
import { portalService } from '../../services/portalService.js';
import { APPLICATION_STATUSES } from '../../utils/constants.js';

function MyApplicationsPage() {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [jobsMap, setJobsMap] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeTab, setActiveTab] = useState('portal');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [withdrawTarget, setWithdrawTarget] = useState(null);
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '', variant: 'success' });

  useEffect(() => {
    if (!user?.id) return undefined;
    let active = true;

    Promise.all([applicationService.getByUser(user.id), jobService.getAll()])
      .then(([appList, jobList]) => {
        if (!active) return;
        const map = {};
        jobList.forEach((job) => {
          map[job.id] = job;
        });
        setJobsMap(map);
        setApplications(appList);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Failed to load your applications.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user?.id]);

  const enrichedApplications = useMemo(() => {
    return applications
      .map((app) => {
        const job = jobsMap[app.jobId];
        return {
          ...app,
          jobTitle: job?.title || 'Job Opportunity',
          companyName: job?.companyName || 'Employer',
          location: job?.location || '—',
          workMode: job?.workMode || '—',
          jobType: job?.jobType || '—',
        };
      })
      .sort((a, b) => (b.appliedDate || '').localeCompare(a.appliedDate || ''));
  }, [applications, jobsMap]);

  const filteredApplications = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return enrichedApplications.filter((item) => {
      if (statusFilter && item.status !== statusFilter) return false;
      if (term) {
        const haystack = `${item.jobTitle} ${item.companyName} ${item.location} ${item.status}`.toLowerCase();
        if (!haystack.includes(term)) return false;
      }
      return true;
    });
  }, [enrichedApplications, searchTerm, statusFilter]);

  const stats = useMemo(() => {
    const total = applications.length;
    const activeCount = applications.filter((a) =>
      ['Pending', 'Under Review', 'Shortlisted', 'Interview Scheduled'].includes(a.status)
    ).length;
    const accepted = applications.filter((a) => a.status === 'Accepted').length;
    const closed = applications.filter((a) =>
      ['Rejected', 'Withdrawn'].includes(a.status)
    ).length;
    return { total, activeCount, accepted, closed };
  }, [applications]);

  const handleConfirmWithdraw = async () => {
    if (!withdrawTarget) return;
    setIsWithdrawing(true);
    try {
      const updated = await applicationService.patch(withdrawTarget.id, {
        status: 'Withdrawn',
      });
      await portalService.createNotification({
        userId: user.id,
        title: 'Application Withdrawn',
        message: `You withdrew your application for ${withdrawTarget.jobTitle} at ${withdrawTarget.companyName}.`,
        type: 'application',
      });
      window.dispatchEvent(new CustomEvent('careerconnect:notifications-updated'));
      setApplications((prev) =>
        prev.map((app) => (app.id === withdrawTarget.id ? { ...app, ...updated } : app))
      );
      setToast({
        show: true,
        message: `Application for "${withdrawTarget.jobTitle}" has been withdrawn.`,
        variant: 'info',
      });
      setWithdrawTarget(null);
    } catch (err) {
      setToast({
        show: true,
        message: err.message || 'Unable to withdraw application.',
        variant: 'danger',
      });
    } finally {
      setIsWithdrawing(false);
    }
  };

  const columns = [
    {
      key: 'jobTitle',
      label: 'Position & Company',
      render: (row) => (
        <div>
          <Link
            to={`/jobs/${row.jobId}`}
            className="fw-semibold cc-text-strong text-decoration-none d-block"
          >
            {row.jobTitle}
          </Link>
          <span className="small cc-text-muted">{row.companyName}</span>
        </div>
      ),
    },
    {
      key: 'location',
      label: 'Location / Mode',
      render: (row) => (
        <div className="small">
          <div>{row.location}</div>
          <span className="cc-text-muted">{row.workMode}</span>
        </div>
      ),
    },
    {
      key: 'appliedDate',
      label: 'Applied Date',
      render: (row) => <span className="small">{row.appliedDate}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      headerClassName: 'text-end',
      cellClassName: 'text-end',
      render: (row) => {
        const canWithdraw = !['Withdrawn', 'Accepted', 'Rejected'].includes(row.status);
        return (
          <div className="d-inline-flex gap-2">
            <Link to={`/jobs/${row.jobId}`} className="btn btn-outline-secondary btn-sm">
              View Job
            </Link>
            {canWithdraw && (
              <button
                type="button"
                className="btn btn-outline-danger btn-sm"
                onClick={() => setWithdrawTarget(row)}
              >
                Withdraw
              </button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="container-fluid px-0">
      <div className="cc-card p-4 mb-4">
        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
          <div>
            <h1 className="h3 fw-bold mb-1">My Applications</h1>
            <p className="cc-text-muted mb-0">
              Track CareerConnect submissions and manage external job links, companies, and interview stages.
            </p>
          </div>
          <div className="d-flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('tracker')}
              className={`btn btn-sm px-3 ${
                activeTab === 'tracker' ? 'btn-primary' : 'btn-outline-secondary'
              }`}
            >
              <i className="bi bi-kanban me-1"></i>
              External Tracker
            </button>
            <Link to="/user/browse-jobs" className="btn btn-primary btn-sm px-3">
              <i className="bi bi-plus-lg me-1"></i>
              Apply to New Roles
            </Link>
          </div>
        </div>

        <div className="d-flex flex-wrap gap-2 mt-3 pt-3 border-top">
          <button
            type="button"
            onClick={() => setActiveTab('portal')}
            className={`btn btn-sm ${
              activeTab === 'portal' ? 'btn-primary' : 'btn-outline-secondary'
            }`}
          >
            <i className="bi bi-file-earmark-check me-1"></i>
            Portal Applications ({applications.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('tracker')}
            className={`btn btn-sm ${
              activeTab === 'tracker' ? 'btn-primary' : 'btn-outline-secondary'
            }`}
          >
            <i className="bi bi-link-45deg me-1"></i>
            Application Tracker (Add Links)
          </button>
        </div>
      </div>

      {activeTab === 'tracker' ? (
        <ApplicationTracker />
      ) : (
        <>
          {error && <div className="alert alert-danger mb-4">{error}</div>}

          <div className="row g-3 mb-4">
            <div className="col-sm-6 col-xl-3">
              <StatCard label="Total Applied" value={stats.total} icon="bi-send" tone="primary" />
            </div>
            <div className="col-sm-6 col-xl-3">
              <StatCard label="Active Pipeline" value={stats.activeCount} icon="bi-clock" tone="warning" />
            </div>
            <div className="col-sm-6 col-xl-3">
              <StatCard label="Accepted" value={stats.accepted} icon="bi-award" tone="success" />
            </div>
            <div className="col-sm-6 col-xl-3">
              <StatCard label="Closed / Withdrawn" value={stats.closed} icon="bi-archive" tone="danger" />
            </div>
          </div>

          <div className="cc-surface p-3 mb-4">
            <div className="row g-3 align-items-center">
              <div className="col-md-7">
                <SearchBar
                  value={searchTerm}
                  onChange={setSearchTerm}
                  onClear={() => setSearchTerm('')}
                  placeholder="Search by job title, company, or location..."
                  ariaLabel="Search applications"
                />
              </div>
              <div className="col-md-5">
                <div className="d-flex align-items-center gap-2">
                  <label htmlFor="appStatusFilter" className="small cc-text-muted text-nowrap mb-0">
                    Filter Status:
                  </label>
                  <select
                    id="appStatusFilter"
                    className="form-select"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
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
          </div>

          <DataTable
            columns={columns}
            data={filteredApplications}
            isLoading={isLoading}
            emptyIcon="bi-file-earmark-x"
            emptyTitle="No matching applications"
            emptyDescription={
              applications.length === 0
                ? 'You have not applied to any jobs yet. Start exploring opportunities today.'
                : 'No applications match your current search or status filter.'
            }
          />
        </>
      )}

      <ConfirmDialog
        show={Boolean(withdrawTarget)}
        title="Withdraw Application"
        message={`Are you sure you want to withdraw your application for "${withdrawTarget?.jobTitle}" at ${withdrawTarget?.companyName}?`}
        confirmLabel="Withdraw Application"
        confirmVariant="danger"
        isProcessing={isWithdrawing}
        onConfirm={handleConfirmWithdraw}
        onCancel={() => setWithdrawTarget(null)}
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

export default MyApplicationsPage;
