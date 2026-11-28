import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import StatCard from '../cards/StatCard.jsx';
import SearchBar from '../common/SearchBar.jsx';
import StatusBadge from '../common/StatusBadge.jsx';
import Toast from '../common/Toast.jsx';
import FormInput from '../forms/FormInput.jsx';
import ConfirmDialog from '../modals/ConfirmDialog.jsx';
import Modal from '../modals/Modal.jsx';
import DataTable from '../tables/DataTable.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { trackerService } from '../../services/trackerService.js';
import { TRACKER_STATUSES } from '../../utils/constants.js';
import {
  httpUrlRules,
  isValidHttpUrl,
  nonEmptyTrimmedRule,
} from '../../utils/validators.js';

function getSafeExternalHref(url) {
  const trimmed = String(url || '').trim();
  return isValidHttpUrl(trimmed) ? trimmed : '#';
}

function formatLinkLabel(url) {
  try {
    const parsed = new URL(url);
    return parsed.hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

function ApplicationTracker({ showStats = true }) {
  const { user } = useAuth();
  const [trackedItems, setTrackedItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [editingItem, setEditingItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '', variant: 'success' });

  const {
    register: registerAdd,
    handleSubmit: handleAddSubmit,
    reset: resetAddForm,
    formState: { errors: addErrors, isSubmitting: isAdding },
  } = useForm({
    mode: 'onTouched',
    defaultValues: {
      companyName: '',
      jobLink: '',
      status: 'Applied',
      jobTitle: '',
      notes: '',
    },
  });

  const {
    register: registerEdit,
    handleSubmit: handleEditSubmit,
    reset: resetEditForm,
    formState: { errors: editErrors, isSubmitting: isEditing },
  } = useForm({
    mode: 'onTouched',
    defaultValues: {
      companyName: '',
      jobLink: '',
      status: 'Applied',
      jobTitle: '',
      appliedDate: '',
      notes: '',
    },
  });

  useEffect(() => {
    if (!user?.id) return undefined;
    let active = true;

    trackerService
      .getByUser(user.id)
      .then((list) => {
        if (!active) return;
        setTrackedItems(list);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Unable to load tracked applications.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user?.id]);

  const sortedItems = useMemo(
    () =>
      [...trackedItems].sort((a, b) =>
        (b.appliedDate || '').localeCompare(a.appliedDate || '')
      ),
    [trackedItems]
  );

  const filteredItems = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return sortedItems.filter((item) => {
      if (statusFilter && item.status !== statusFilter) return false;
      if (term) {
        const haystack = `${item.companyName} ${item.jobTitle || ''} ${item.jobLink} ${item.status} ${item.notes || ''}`.toLowerCase();
        if (!haystack.includes(term)) return false;
      }
      return true;
    });
  }, [sortedItems, searchTerm, statusFilter]);

  const stats = useMemo(() => {
    const total = trackedItems.length;
    const applied = trackedItems.filter((item) => item.status === 'Applied').length;
    const interviewing = trackedItems.filter((item) => item.status === 'Interviewing').length;
    const offered = trackedItems.filter((item) => item.status === 'Offered').length;
    return { total, applied, interviewing, offered };
  }, [trackedItems]);

  const onAddApplication = async (formValues) => {
    if (!user?.id) return;
    setError('');
    try {
      const created = await trackerService.create({
        userId: user.id,
        companyName: formValues.companyName.trim(),
        jobTitle: formValues.jobTitle.trim(),
        jobLink: formValues.jobLink.trim(),
        status: formValues.status,
        notes: formValues.notes.trim(),
        appliedDate: new Date().toISOString().split('T')[0],
      });
      setTrackedItems((prev) => [created, ...prev]);
      resetAddForm({
        companyName: '',
        jobLink: '',
        status: 'Applied',
        jobTitle: '',
        notes: '',
      });
      setToast({
        show: true,
        message: `Added ${created.companyName} (${created.status}) to your tracker.`,
        variant: 'success',
      });
    } catch (err) {
      setToast({
        show: true,
        message: err.message || 'Could not add application.',
        variant: 'danger',
      });
    }
  };

  const handleQuickStatusChange = async (item, nextStatus) => {
    if (item.status === nextStatus) return;
    try {
      const updated = await trackerService.patch(item.id, { status: nextStatus });
      setTrackedItems((prev) =>
        prev.map((entry) => (entry.id === item.id ? { ...entry, ...updated } : entry))
      );
      setToast({
        show: true,
        message: `Updated ${item.companyName} status to "${nextStatus}".`,
        variant: 'success',
      });
    } catch (err) {
      setToast({
        show: true,
        message: err.message || 'Unable to update status.',
        variant: 'danger',
      });
    }
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    resetEditForm({
      companyName: item.companyName || '',
      jobLink: item.jobLink || '',
      status: item.status || 'Applied',
      jobTitle: item.jobTitle || '',
      appliedDate: item.appliedDate || new Date().toISOString().split('T')[0],
      notes: item.notes || '',
    });
  };

  const onSaveEdit = async (formValues) => {
    if (!editingItem) return;
    try {
      const updated = await trackerService.patch(editingItem.id, {
        companyName: formValues.companyName.trim(),
        jobTitle: formValues.jobTitle.trim(),
        jobLink: formValues.jobLink.trim(),
        status: formValues.status,
        appliedDate: formValues.appliedDate,
        notes: formValues.notes.trim(),
      });
      setTrackedItems((prev) =>
        prev.map((entry) => (entry.id === editingItem.id ? { ...entry, ...updated } : entry))
      );
      setEditingItem(null);
      setToast({
        show: true,
        message: `Updated ${updated.companyName} application.`,
        variant: 'success',
      });
    } catch (err) {
      setToast({
        show: true,
        message: err.message || 'Failed to save changes.',
        variant: 'danger',
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsSaving(true);
    try {
      await trackerService.remove(deleteTarget.id);
      setTrackedItems((prev) => prev.filter((entry) => entry.id !== deleteTarget.id));
      setToast({
        show: true,
        message: `Removed ${deleteTarget.companyName} from your tracker.`,
        variant: 'info',
      });
      setDeleteTarget(null);
    } catch (err) {
      setToast({
        show: true,
        message: err.message || 'Unable to delete entry.',
        variant: 'danger',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const statusOptions = TRACKER_STATUSES.map((status) => ({
    value: status,
    label: status,
  }));

  const columns = [
    {
      key: 'companyName',
      label: 'Company & Role',
      render: (row) => (
        <div className="d-flex align-items-start gap-2">
          <div
            className="cc-company-logo flex-shrink-0"
            style={{
              width: '40px',
              height: '40px',
              fontSize: '0.85rem',
              backgroundColor: 'var(--cc-primary)',
            }}
          >
            {row.companyName.slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="fw-semibold cc-text-strong">{row.companyName}</div>
            {row.jobTitle && (
              <div className="small cc-text-muted">{row.jobTitle}</div>
            )}
            {row.notes && (
              <div className="small cc-text-muted text-truncate" style={{ maxWidth: '260px' }}>
                {row.notes}
              </div>
            )}
          </div>
        </div>
      ),
    },
    {
      key: 'jobLink',
      label: 'Job Link',
      render: (row) => (
        <a
          href={getSafeExternalHref(row.jobLink)}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-outline-primary btn-sm text-nowrap"
        >
          <i className="bi bi-box-arrow-up-right me-1"></i>
          {formatLinkLabel(row.jobLink)}
        </a>
      ),
    },
    {
      key: 'appliedDate',
      label: 'Date Added',
      render: (row) => <span className="small text-nowrap">{row.appliedDate || '—'}</span>,
    },
    {
      key: 'status',
      label: 'Current Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      label: 'Update & Actions',
      headerClassName: 'text-end',
      cellClassName: 'text-end',
      render: (row) => (
        <div className="d-inline-flex flex-wrap justify-content-end align-items-center gap-2">
          <select
            className="form-select form-select-sm"
            style={{ width: '140px' }}
            value={row.status}
            aria-label={`Change status for ${row.companyName}`}
            onChange={(e) => handleQuickStatusChange(row, e.target.value)}
          >
            {TRACKER_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            onClick={() => openEditModal(row)}
            aria-label={`Edit ${row.companyName}`}
          >
            <i className="bi bi-pencil-square me-1"></i>
            Edit
          </button>
          <button
            type="button"
            className="btn btn-outline-danger btn-sm"
            onClick={() => setDeleteTarget(row)}
            aria-label={`Delete ${row.companyName}`}
          >
            <i className="bi bi-trash me-1"></i>
            Delete
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      {error && <div className="alert alert-danger mb-4">{error}</div>}

      {showStats && (
        <div className="row g-3 mb-4">
          <div className="col-6 col-xl-3">
            <StatCard label="Total Tracked" value={stats.total} icon="bi-kanban" tone="primary" />
          </div>
          <div className="col-6 col-xl-3">
            <StatCard label="Applied" value={stats.applied} icon="bi-send-check" tone="primary" />
          </div>
          <div className="col-6 col-xl-3">
            <StatCard label="Interviewing" value={stats.interviewing} icon="bi-chat-dots" tone="warning" />
          </div>
          <div className="col-6 col-xl-3">
            <StatCard label="Offered" value={stats.offered} icon="bi-award" tone="success" />
          </div>
        </div>
      )}

      {/* Add Tracked Application Form */}
      <div className="cc-card p-4 mb-4">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
          <div>
            <h2 className="h5 fw-bold mb-1">
              <i className="bi bi-plus-circle-fill text-primary me-2"></i>
              Add Job to Application Tracker
            </h2>
            <p className="small cc-text-muted mb-0">
              Save any external job posting link, company name, and track its progress from Applied to Offered.
            </p>
          </div>
        </div>

        <form onSubmit={handleAddSubmit(onAddApplication)} noValidate>
          <div className="row g-3">
            <div className="col-md-4">
              <FormInput
                id="trackerCompanyName"
                label="Company Name"
                required
                placeholder="e.g., Razorpay"
                error={addErrors.companyName}
                register={registerAdd('companyName', nonEmptyTrimmedRule('Company name'))}
              />
            </div>

            <div className="col-md-5">
              <FormInput
                id="trackerJobLink"
                label="Job Link (URL)"
                type="url"
                required
                placeholder="https://razorpay.com/jobs/"
                error={addErrors.jobLink}
                register={registerAdd('jobLink', httpUrlRules('Job link URL'))}
              />
            </div>

            <div className="col-md-3">
              <FormInput
                id="trackerStatus"
                label="Current Status"
                as="select"
                required
                options={statusOptions}
                error={addErrors.status}
                register={registerAdd('status', { required: 'Please select a status.' })}
              />
            </div>

            <div className="col-md-4">
              <FormInput
                id="trackerJobTitle"
                label="Job Title / Role (Optional)"
                placeholder="e.g., Frontend Engineer"
                error={addErrors.jobTitle}
                register={registerAdd('jobTitle')}
              />
            </div>

            <div className="col-md-5">
              <FormInput
                id="trackerNotes"
                label="Notes (Optional)"
                placeholder="Recruiter contact, referral, interview stage..."
                error={addErrors.notes}
                register={registerAdd('notes')}
              />
            </div>

            <div className="col-md-3 d-flex align-items-end mb-3">
              <button
                type="submit"
                className="btn btn-primary w-100"
                disabled={isAdding}
              >
                <i className="bi bi-bookmark-plus me-2"></i>
                {isAdding ? 'Adding...' : 'Add Application'}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="cc-surface p-3 mb-4">
        <div className="row g-3 align-items-center">
          <div className="col-lg-6">
            <SearchBar
              value={searchTerm}
              onChange={setSearchTerm}
              onClear={() => setSearchTerm('')}
              placeholder="Search company, role, link, or notes..."
              ariaLabel="Search tracked applications"
            />
          </div>
          <div className="col-lg-6">
            <div className="d-flex flex-wrap justify-content-lg-end gap-2">
              {[
                { label: `All (${stats.total})`, value: '', icon: 'bi-grid', activeClass: 'btn-primary' },
                { label: `Applied (${stats.applied})`, value: 'Applied', icon: 'bi-send-check-fill', activeClass: 'btn-primary', iconColor: 'text-primary' },
                { label: `Interviewing (${stats.interviewing})`, value: 'Interviewing', icon: 'bi-chat-dots-fill', activeClass: 'btn-warning text-dark', iconColor: 'text-warning' },
                { label: `Offered (${stats.offered})`, value: 'Offered', icon: 'bi-award-fill', activeClass: 'btn-success', iconColor: 'text-success' },
              ].map((tab) => {
                const isActive = statusFilter === tab.value;
                return (
                  <button
                    key={tab.value || 'all'}
                    type="button"
                    onClick={() => setStatusFilter(tab.value)}
                    className={`btn btn-sm d-inline-flex align-items-center gap-1 ${
                      isActive ? tab.activeClass : 'btn-outline-secondary'
                    }`}
                  >
                    <i
                      className={`bi ${tab.icon} ${!isActive && tab.iconColor ? tab.iconColor : ''}`.trim()}
                      aria-hidden="true"
                    ></i>
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Tracked Applications Table */}
      <DataTable
        columns={columns}
        data={filteredItems}
        isLoading={isLoading}
        emptyIcon="bi-kanban"
        emptyTitle="No tracked applications yet"
        emptyDescription={
          trackedItems.length === 0
            ? 'Add your first external job link and company above to start tracking your progress.'
            : 'No tracked applications match your current search or status filter.'
        }
      />

      {/* Edit Tracked Application Modal */}
      <Modal
        show={Boolean(editingItem)}
        title={`Edit Application: ${editingItem?.companyName || ''}`}
        size="md"
        disableClose={isEditing}
        onClose={() => setEditingItem(null)}
        footer={
          <>
            <button
              type="button"
              className="btn btn-outline-secondary"
              disabled={isEditing}
              onClick={() => setEditingItem(null)}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="editTrackedAppForm"
              className="btn btn-primary"
              disabled={isEditing}
            >
              {isEditing ? 'Saving...' : 'Save Changes'}
            </button>
          </>
        }
      >
        <form id="editTrackedAppForm" onSubmit={handleEditSubmit(onSaveEdit)} noValidate>
          <FormInput
            id="editTrackerCompanyName"
            label="Company Name"
            required
            placeholder="Company name"
            error={editErrors.companyName}
            register={registerEdit('companyName', nonEmptyTrimmedRule('Company name'))}
          />
          <FormInput
            id="editTrackerJobTitle"
            label="Job Title / Role (Optional)"
            placeholder="e.g., Software Engineer"
            error={editErrors.jobTitle}
            register={registerEdit('jobTitle')}
          />
          <FormInput
            id="editTrackerJobLink"
            label="Job Link (URL)"
            type="url"
            required
            placeholder="https://razorpay.com/jobs/"
            error={editErrors.jobLink}
            register={registerEdit('jobLink', httpUrlRules('Job link URL'))}
          />
          <div className="row g-3">
            <div className="col-sm-6">
              <FormInput
                id="editTrackerStatus"
                label="Current Status"
                as="select"
                required
                options={statusOptions}
                error={editErrors.status}
                register={registerEdit('status', { required: 'Status is required.' })}
              />
            </div>
            <div className="col-sm-6">
              <FormInput
                id="editTrackerDate"
                label="Date Applied"
                type="date"
                required
                error={editErrors.appliedDate}
                register={registerEdit('appliedDate', { required: 'Date applied is required.' })}
              />
            </div>
          </div>
          <FormInput
            id="editTrackerNotes"
            label="Notes (Optional)"
            as="textarea"
            rows={3}
            placeholder="Interview dates, recruiter name, follow-up reminders..."
            error={editErrors.notes}
            register={registerEdit('notes')}
          />
        </form>
      </Modal>

      <ConfirmDialog
        show={Boolean(deleteTarget)}
        title="Delete Tracked Application"
        message={`Are you sure you want to delete "${deleteTarget?.companyName}" from your application tracker?`}
        confirmLabel="Delete"
        confirmVariant="danger"
        isProcessing={isSaving}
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

export default ApplicationTracker;
