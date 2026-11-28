import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import SearchBar from '../../components/common/SearchBar.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import Toast from '../../components/common/Toast.jsx';
import FormInput from '../../components/forms/FormInput.jsx';
import ConfirmDialog from '../../components/modals/ConfirmDialog.jsx';
import Modal from '../../components/modals/Modal.jsx';
import DataTable from '../../components/tables/DataTable.jsx';
import { companyService } from '../../services/companyService.js';
import { trimmedMinLengthRule, VALIDATION_MESSAGES, VALIDATION_PATTERNS } from '../../utils/validators.js';

function ManageCompaniesPage() {
  const [companies, setCompanies] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '', variant: 'success' });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    let active = true;
    companyService
      .getAll()
      .then((list) => {
        if (!active) return;
        setCompanies(list);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Failed to load companies.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredCompanies = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return companies.filter((comp) => {
      if (statusFilter && comp.status !== statusFilter) return false;
      if (term) {
        const haystack = `${comp.name} ${comp.industry} ${comp.location}`.toLowerCase();
        if (!haystack.includes(term)) return false;
      }
      return true;
    });
  }, [companies, searchTerm, statusFilter]);

  const openCreateModal = () => {
    setEditingCompany(null);
    reset({
      name: '',
      industry: '',
      location: '',
      size: '50–200 employees',
      founded: '2022',
      website: 'https://example.com',
      initials: '',
      brandColor: '#2563EB',
      openPositions: 1,
      status: 'Active',
      description: '',
      about: '',
    });
    setFormModalOpen(true);
  };

  const openEditModal = (company) => {
    setEditingCompany(company);
    reset({
      name: company.name || '',
      industry: company.industry || '',
      location: company.location || '',
      size: company.size || '',
      founded: company.founded || '',
      website: company.website || '',
      initials: company.initials || '',
      brandColor: company.brandColor || '#2563EB',
      openPositions: company.openPositions || 0,
      status: company.status || 'Active',
      description: company.description || '',
      about: company.about || '',
    });
    setFormModalOpen(true);
  };

  const onSubmitCompany = async (data) => {
    setIsProcessing(true);
    try {
      const payload = {
        name: data.name.trim(),
        industry: data.industry.trim(),
        location: data.location.trim(),
        size: data.size.trim(),
        founded: data.founded.trim(),
        website: data.website.trim(),
        initials: (
          data.initials.trim() || data.name.trim().slice(0, 2)
        ).toUpperCase(),
        brandColor: data.brandColor || '#2563EB',
        openPositions: Number(data.openPositions) || 0,
        status: data.status,
        description: data.description.trim(),
        about: data.about.trim() || data.description.trim(),
      };

      if (editingCompany) {
        const updated = await companyService.update(editingCompany.id, {
          ...editingCompany,
          ...payload,
        });
        setCompanies((prev) =>
          prev.map((item) => (item.id === editingCompany.id ? updated : item))
        );
        setToast({
          show: true,
          message: `Updated "${updated.name}".`,
          variant: 'success',
        });
      } else {
        const created = await companyService.create(payload);
        setCompanies((prev) => [created, ...prev]);
        setToast({
          show: true,
          message: `Added company "${created.name}".`,
          variant: 'success',
        });
      }
      setFormModalOpen(false);
    } catch (err) {
      setToast({
        show: true,
        message: err.message || 'Unable to save company.',
        variant: 'danger',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleToggleStatus = async (company) => {
    const nextStatus = company.status === 'Active' ? 'Inactive' : 'Active';
    try {
      const updated = await companyService.patch(company.id, { status: nextStatus });
      setCompanies((prev) =>
        prev.map((item) => (item.id === company.id ? { ...item, ...updated } : item))
      );
      setToast({
        show: true,
        message: `${company.name} marked ${nextStatus}.`,
        variant: 'success',
      });
    } catch (err) {
      setToast({
        show: true,
        message: err.message || 'Failed to update company status.',
        variant: 'danger',
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsProcessing(true);
    try {
      await companyService.remove(deleteTarget.id);
      setCompanies((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      setToast({
        show: true,
        message: `Company "${deleteTarget.name}" removed.`,
        variant: 'info',
      });
      setDeleteTarget(null);
    } catch (err) {
      setToast({
        show: true,
        message: err.message || 'Failed to delete company.',
        variant: 'danger',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Company',
      render: (row) => (
        <div className="d-flex align-items-center gap-2">
          <span
            className="cc-company-logo"
            style={{
              width: '38px',
              height: '38px',
              fontSize: '0.85rem',
              backgroundColor: row.brandColor || 'var(--cc-primary)',
            }}
          >
            {row.initials || row.name?.slice(0, 2).toUpperCase()}
          </span>
          <div>
            <Link
              to={`/companies/${row.id}`}
              className="fw-semibold cc-text-strong text-decoration-none d-block"
            >
              {row.name}
            </Link>
            <span className="small cc-text-muted">{row.industry}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'location',
      label: 'Location',
      render: (row) => <span className="small">{row.location}</span>,
    },
    {
      key: 'size',
      label: 'Size',
      render: (row) => <span className="small">{row.size}</span>,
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
      render: (row) => (
        <div className="d-inline-flex flex-wrap justify-content-end gap-1">
          <button
            type="button"
            className="btn btn-outline-primary btn-sm"
            onClick={() => openEditModal(row)}
          >
            Edit
          </button>
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            onClick={() => handleToggleStatus(row)}
          >
            {row.status === 'Active' ? 'Deactivate' : 'Activate'}
          </button>
          <button
            type="button"
            className="btn btn-outline-danger btn-sm"
            onClick={() => setDeleteTarget(row)}
          >
            Delete
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="container-fluid px-0">
      <div className="cc-card p-4 mb-4">
        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
          <div>
            <h1 className="h3 fw-bold mb-1">Manage Companies</h1>
            <p className="cc-text-muted mb-0">
              Add, edit, verify, or remove employer profiles from the CareerConnect directory.
            </p>
          </div>
          <button type="button" className="btn btn-primary btn-sm px-3" onClick={openCreateModal}>
            <i className="bi bi-building-add me-1"></i>
            Add Company
          </button>
        </div>
      </div>

      {error && <div className="alert alert-danger mb-4">{error}</div>}

      <div className="cc-surface p-3 mb-4">
        <div className="row g-3 align-items-center">
          <div className="col-md-8">
            <SearchBar
              value={searchTerm}
              onChange={setSearchTerm}
              onClear={() => setSearchTerm('')}
              placeholder="Search company name, industry, or location..."
              ariaLabel="Search companies"
            />
          </div>
          <div className="col-md-4">
            <select
              className="form-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter companies by status"
            >
              <option value="">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filteredCompanies}
        isLoading={isLoading}
        emptyIcon="bi-buildings"
        emptyTitle="No matching companies"
        emptyDescription="No employer profiles match your current search or filter."
      />

      <Modal
        show={formModalOpen}
        title={editingCompany ? `Edit Company: ${editingCompany.name}` : 'Add New Company'}
        onClose={() => setFormModalOpen(false)}
        disableClose={isProcessing}
      >
        <form onSubmit={handleSubmit(onSubmitCompany)} noValidate>
          <div className="row g-3">
            <div className="col-md-6">
              <FormInput
                id="compName"
                label="Company Name"
                required
                error={errors.name}
                register={register('name', trimmedMinLengthRule(2, 'Company name'))}
              />
            </div>
            <div className="col-md-6">
              <FormInput
                id="compIndustry"
                label="Industry"
                required
                placeholder="e.g., Cloud & SaaS"
                error={errors.industry}
                register={register('industry', trimmedMinLengthRule(2, 'Industry'))}
              />
            </div>
            <div className="col-md-6">
              <FormInput
                id="compLocation"
                label="Headquarters Location"
                required
                error={errors.location}
                register={register('location', trimmedMinLengthRule(2, 'Location'))}
              />
            </div>
            <div className="col-md-6">
              <FormInput
                id="compSize"
                label="Company Size"
                required
                placeholder="e.g., 100–250 employees"
                error={errors.size}
                register={register('size', trimmedMinLengthRule(2, 'Company size'))}
              />
            </div>
            <div className="col-md-4">
              <FormInput
                id="compFounded"
                label="Founded Year"
                placeholder="2020"
                register={register('founded')}
              />
            </div>
            <div className="col-md-4">
              <FormInput
                id="compInitials"
                label="Logo Initials"
                placeholder="NT"
                register={register('initials')}
              />
            </div>
            <div className="col-md-4">
              <FormInput
                id="compStatus"
                label="Status"
                as="select"
                options={[
                  { value: 'Active', label: 'Active' },
                  { value: 'Inactive', label: 'Inactive' },
                ]}
                register={register('status')}
              />
            </div>
            <div className="col-md-8">
              <FormInput
                id="compWebsite"
                label="Website URL"
                placeholder="https://company.example.com"
                error={errors.website}
                register={register('website', {
                  pattern: {
                    value: VALIDATION_PATTERNS.URL,
                    message: VALIDATION_MESSAGES.URL,
                  },
                })}
              />
            </div>
            <div className="col-md-4">
              <FormInput
                id="compColor"
                label="Brand Color"
                type="color"
                register={register('brandColor')}
              />
            </div>
            <div className="col-12">
              <FormInput
                id="compDescription"
                label="Short Summary"
                required
                error={errors.description}
                register={register('description', {
                  required: 'Short description is required.',
                })}
              />
            </div>
            <div className="col-12">
              <FormInput
                id="compAbout"
                label="About Company"
                as="textarea"
                rows={3}
                register={register('about')}
              />
            </div>
          </div>

          <div className="d-flex justify-content-end gap-2 mt-3">
            <button
              type="button"
              className="btn btn-outline-secondary"
              disabled={isProcessing}
              onClick={() => setFormModalOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isProcessing}>
              {isProcessing ? 'Saving...' : editingCompany ? 'Save Company' : 'Create Company'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        show={Boolean(deleteTarget)}
        title="Delete Company"
        message={`Remove "${deleteTarget?.name}" from the employer directory?`}
        confirmLabel="Delete Company"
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

export default ManageCompaniesPage;
