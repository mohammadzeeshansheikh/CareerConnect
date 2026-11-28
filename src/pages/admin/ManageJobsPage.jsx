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
import { categoryService } from '../../services/categoryService.js';
import { companyService } from '../../services/companyService.js';
import { jobService } from '../../services/jobService.js';

function ManageJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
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
    Promise.all([
      jobService.getAll(),
      companyService.getAll(),
      categoryService.getAll(),
    ])
      .then(([jobList, compList, catList]) => {
        if (!active) return;
        setJobs(jobList);
        setCompanies(compList);
        setCategories(catList);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Failed to load jobs.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredJobs = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return jobs.filter((job) => {
      if (categoryFilter && job.category !== categoryFilter) return false;
      if (statusFilter && job.status !== statusFilter) return false;
      if (term) {
        const haystack = `${job.title} ${job.companyName} ${job.location} ${job.category}`.toLowerCase();
        if (!haystack.includes(term)) return false;
      }
      return true;
    });
  }, [jobs, searchTerm, categoryFilter, statusFilter]);

  const openCreateModal = () => {
    setEditingJob(null);
    reset({
      title: '',
      companyId: companies[0]?.id || '',
      categoryId: categories[0]?.id || '',
      location: '',
      workMode: 'Remote',
      jobType: 'Full-Time',
      experienceLevel: 'Mid-Level',
      salary: '',
      salaryNumeric: '',
      deadline: '2026-12-31',
      status: 'Active',
      featured: false,
      skillsText: '',
      description: '',
      responsibilitiesText: '',
      qualificationsText: '',
    });
    setFormModalOpen(true);
  };

  const openEditModal = (job) => {
    setEditingJob(job);
    reset({
      title: job.title || '',
      companyId: job.companyId || companies[0]?.id || '',
      categoryId: job.categoryId || categories[0]?.id || '',
      location: job.location || '',
      workMode: job.workMode || 'Remote',
      jobType: job.jobType || 'Full-Time',
      experienceLevel: job.experienceLevel || 'Mid-Level',
      salary: job.salary || '',
      salaryNumeric: job.salaryNumeric || '',
      deadline: job.deadline || '2026-12-31',
      status: job.status || 'Active',
      featured: Boolean(job.featured),
      skillsText: Array.isArray(job.skills) ? job.skills.join(', ') : '',
      description: job.description || '',
      responsibilitiesText: Array.isArray(job.responsibilities)
        ? job.responsibilities.join('\n')
        : '',
      qualificationsText: Array.isArray(job.qualifications)
        ? job.qualifications.join('\n')
        : '',
    });
    setFormModalOpen(true);
  };

  const onSubmitJob = async (data) => {
    setIsProcessing(true);
    try {
      const selectedCompany = companies.find((c) => c.id === data.companyId);
      const selectedCategory = categories.find((c) => c.id === data.categoryId);

      const payload = {
        title: data.title.trim(),
        companyId: data.companyId,
        companyName: selectedCompany?.name || 'Employer',
        companyInitials:
          selectedCompany?.initials ||
          selectedCompany?.name?.slice(0, 2).toUpperCase() ||
          'CC',
        companyColor: selectedCompany?.brandColor || '#2563EB',
        categoryId: data.categoryId,
        category: selectedCategory?.name || 'General',
        location: data.location.trim(),
        workMode: data.workMode,
        jobType: data.jobType,
        experienceLevel: data.experienceLevel,
        salary: data.salary.trim(),
        salaryNumeric: Number(data.salaryNumeric),
        deadline: data.deadline,
        status: data.status,
        featured: Boolean(data.featured),
        skills: data.skillsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        description: data.description.trim(),
        responsibilities: data.responsibilitiesText
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
        qualifications: data.qualificationsText
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
      };

      if (editingJob) {
        const updated = await jobService.update(editingJob.id, {
          ...editingJob,
          ...payload,
        });
        setJobs((prev) =>
          prev.map((item) => (item.id === editingJob.id ? updated : item))
        );
        setToast({
          show: true,
          message: `Updated job "${updated.title}".`,
          variant: 'success',
        });
      } else {
        const created = await jobService.create(payload);
        setJobs((prev) => [created, ...prev]);
        setToast({
          show: true,
          message: `Published new job "${created.title}".`,
          variant: 'success',
        });
      }
      setFormModalOpen(false);
    } catch (err) {
      setToast({
        show: true,
        message: err.message || 'Unable to save job posting.',
        variant: 'danger',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleToggleStatus = async (job) => {
    const nextStatus = job.status === 'Active' ? 'Inactive' : 'Active';
    try {
      const updated = await jobService.patch(job.id, { status: nextStatus });
      setJobs((prev) =>
        prev.map((item) => (item.id === job.id ? { ...item, ...updated } : item))
      );
      setToast({
        show: true,
        message: `"${job.title}" marked ${nextStatus}.`,
        variant: 'success',
      });
    } catch (err) {
      setToast({
        show: true,
        message: err.message || 'Failed to update job status.',
        variant: 'danger',
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsProcessing(true);
    try {
      await jobService.remove(deleteTarget.id);
      setJobs((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      setToast({
        show: true,
        message: `Job "${deleteTarget.title}" removed.`,
        variant: 'info',
      });
      setDeleteTarget(null);
    } catch (err) {
      setToast({
        show: true,
        message: err.message || 'Failed to delete job.',
        variant: 'danger',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const columns = [
    {
      key: 'title',
      label: 'Job Role',
      render: (row) => (
        <div>
          <Link
            to={`/jobs/${row.id}`}
            className="fw-semibold cc-text-strong text-decoration-none d-block"
          >
            {row.title}
          </Link>
          <span className="small cc-text-muted">{row.companyName}</span>
        </div>
      ),
    },
    {
      key: 'category',
      label: 'Category & Type',
      render: (row) => (
        <div className="small">
          <div>{row.category}</div>
          <span className="cc-text-muted">{row.jobType} • {row.workMode}</span>
        </div>
      ),
    },
    {
      key: 'salary',
      label: 'Compensation',
      render: (row) => <span className="small fw-medium">{row.salary}</span>,
    },
    {
      key: 'deadline',
      label: 'Deadline',
      render: (row) => <span className="small">{row.deadline}</span>,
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
            <h1 className="h3 fw-bold mb-1">Manage Jobs & Internships</h1>
            <p className="cc-text-muted mb-0">
              Create, update, moderate, or remove active job and internship openings.
            </p>
          </div>
          <button type="button" className="btn btn-primary btn-sm px-3" onClick={openCreateModal}>
            <i className="bi bi-plus-lg me-1"></i>
            Post New Job
          </button>
        </div>
      </div>

      {error && <div className="alert alert-danger mb-4">{error}</div>}

      <div className="cc-surface p-3 mb-4">
        <div className="row g-3 align-items-center">
          <div className="col-lg-6">
            <SearchBar
              value={searchTerm}
              onChange={setSearchTerm}
              onClear={() => setSearchTerm('')}
              placeholder="Search title, company, or location..."
              ariaLabel="Search jobs"
            />
          </div>
          <div className="col-sm-6 col-lg-3">
            <select
              className="form-select"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
          <div className="col-sm-6 col-lg-3">
            <select
              className="form-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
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
        data={filteredJobs}
        isLoading={isLoading}
        emptyIcon="bi-briefcase"
        emptyTitle="No matching jobs"
        emptyDescription="No postings match your current search or filter criteria."
      />

      {/* Create / Edit Job Modal */}
      <Modal
        show={formModalOpen}
        title={editingJob ? `Edit Job: ${editingJob.title}` : 'Post New Job / Internship'}
        onClose={() => setFormModalOpen(false)}
        disableClose={isProcessing}
      >
        <form onSubmit={handleSubmit(onSubmitJob)} noValidate>
          <div className="row g-3">
            <div className="col-md-6">
              <FormInput
                id="jobFormTitle"
                label="Job Title"
                required
                placeholder="e.g., Senior React Developer"
                error={errors.title}
                register={register('title', {
                  required: 'Job title is required.',
                  validate: (value) =>
                    String(value || '').trim().length >= 3 ||
                    'Job title must be at least 3 characters.',
                })}
              />
            </div>
            <div className="col-md-6">
              <FormInput
                id="jobFormCompany"
                label="Company"
                as="select"
                required
                error={errors.companyId}
                options={companies.map((c) => ({ value: c.id, label: c.name }))}
                register={register('companyId', { required: 'Company is required.' })}
              />
            </div>
            <div className="col-md-6">
              <FormInput
                id="jobFormCategory"
                label="Category"
                as="select"
                required
                error={errors.categoryId}
                options={categories.map((c) => ({ value: c.id, label: c.name }))}
                register={register('categoryId', { required: 'Category is required.' })}
              />
            </div>
            <div className="col-md-6">
              <FormInput
                id="jobFormLocation"
                label="Location"
                required
                placeholder="e.g., Bengaluru, Karnataka or Remote (India)"
                error={errors.location}
                register={register('location', {
                  required: 'Location is required.',
                  validate: (value) =>
                    String(value || '').trim().length >= 2 ||
                    'Enter a valid job location.',
                })}
              />
            </div>
            <div className="col-md-4">
              <FormInput
                id="jobFormWorkMode"
                label="Work Mode"
                as="select"
                options={[
                  { value: 'Remote', label: 'Remote' },
                  { value: 'Hybrid', label: 'Hybrid' },
                  { value: 'On-Site', label: 'On-Site' },
                ]}
                register={register('workMode')}
              />
            </div>
            <div className="col-md-4">
              <FormInput
                id="jobFormType"
                label="Job Type"
                as="select"
                options={[
                  { value: 'Full-Time', label: 'Full-Time' },
                  { value: 'Internship', label: 'Internship' },
                  { value: 'Contract', label: 'Contract' },
                  { value: 'Part-Time', label: 'Part-Time' },
                ]}
                register={register('jobType')}
              />
            </div>
            <div className="col-md-4">
              <FormInput
                id="jobFormExp"
                label="Experience Level"
                as="select"
                options={[
                  { value: 'Entry Level', label: 'Entry Level' },
                  { value: 'Mid-Level', label: 'Mid-Level' },
                  { value: 'Senior', label: 'Senior' },
                ]}
                register={register('experienceLevel')}
              />
            </div>
            <div className="col-md-4">
              <FormInput
                id="jobFormSalary"
                label="Display Salary"
                required
                placeholder="e.g., ₹14 – ₹19 LPA"
                error={errors.salary}
                register={register('salary', {
                  required: 'Salary label is required.',
                  validate: (value) =>
                    String(value || '').trim().length >= 2 ||
                    'Enter a clear compensation range.',
                })}
              />
            </div>
            <div className="col-md-4">
              <FormInput
                id="jobFormSalaryNum"
                label="Annual Salary (INR Numeric)"
                type="number"
                required
                placeholder="1600000"
                error={errors.salaryNumeric}
                register={register('salaryNumeric', {
                  required: 'Numeric salary is required.',
                  validate: (value) =>
                    Number(value) > 0 || 'Salary must be a positive number.',
                })}
              />
            </div>
            <div className="col-md-4">
              <FormInput
                id="jobFormDeadline"
                label="Application Deadline"
                type="date"
                required
                error={errors.deadline}
                register={register('deadline', {
                  required: 'Deadline date is required.',
                  validate: (value) => {
                    const chosen = new Date(`${value}T00:00:00Z`).getTime();
                    const todayIso = new Date().toISOString().split('T')[0];
                    const floorDate = editingJob ? '2026-01-01' : todayIso;
                    const floor = new Date(`${floorDate}T00:00:00Z`).getTime();
                    return (
                      chosen >= floor ||
                      (editingJob
                        ? 'Enter a valid deadline date.'
                        : 'Deadline must be today or a future date.')
                    );
                  },
                })}
              />
            </div>
            <div className="col-md-8">
              <FormInput
                id="jobFormSkills"
                label="Required Skills (comma separated)"
                required
                placeholder="React, JavaScript, REST APIs"
                error={errors.skillsText}
                register={register('skillsText', {
                  required: 'Enter at least one skill.',
                  validate: (value) =>
                    String(value || '')
                      .split(',')
                      .some((item) => item.trim().length > 0) ||
                    'Enter at least one skill.',
                })}
              />
            </div>
            <div className="col-md-4">
              <FormInput
                id="jobFormStatus"
                label="Status"
                as="select"
                options={[
                  { value: 'Active', label: 'Active' },
                  { value: 'Inactive', label: 'Inactive' },
                ]}
                register={register('status')}
              />
            </div>
            <div className="col-12">
              <FormInput
                id="jobFormDesc"
                label="Role Description"
                as="textarea"
                rows={3}
                required
                placeholder="Describe the team, product mission, and day-to-day focus..."
                error={errors.description}
                register={register('description', {
                  required: 'Job description is required.',
                  validate: (value) =>
                    String(value || '').trim().length >= 20 ||
                    'Description must be at least 20 characters.',
                })}
              />
            </div>
            <div className="col-md-6">
              <FormInput
                id="jobFormResp"
                label="Responsibilities (one per line)"
                as="textarea"
                rows={3}
                placeholder="Build reusable React components"
                error={errors.responsibilitiesText}
                register={register('responsibilitiesText')}
              />
            </div>
            <div className="col-md-6">
              <FormInput
                id="jobFormQual"
                label="Qualifications (one per line)"
                as="textarea"
                rows={3}
                placeholder="2+ years with modern JavaScript"
                error={errors.qualificationsText}
                register={register('qualificationsText')}
              />
            </div>
            <div className="col-12">
              <div className="form-check form-switch">
                <input
                  id="jobFormFeatured"
                  type="checkbox"
                  className="form-check-input"
                  {...register('featured')}
                />
                <label className="form-check-label" htmlFor="jobFormFeatured">
                  Feature this opening on the public homepage
                </label>
              </div>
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
              {isProcessing ? 'Saving...' : editingJob ? 'Save Job' : 'Publish Job'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        show={Boolean(deleteTarget)}
        title="Delete Job Posting"
        message={`Delete "${deleteTarget?.title}" at ${deleteTarget?.companyName}?`}
        confirmLabel="Delete Job"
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

export default ManageJobsPage;
