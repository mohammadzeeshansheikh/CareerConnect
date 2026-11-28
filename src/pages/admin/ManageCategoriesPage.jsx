import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import SearchBar from '../../components/common/SearchBar.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import Toast from '../../components/common/Toast.jsx';
import FormInput from '../../components/forms/FormInput.jsx';
import ConfirmDialog from '../../components/modals/ConfirmDialog.jsx';
import Modal from '../../components/modals/Modal.jsx';
import DataTable from '../../components/tables/DataTable.jsx';
import { categoryService } from '../../services/categoryService.js';
import { jobService } from '../../services/jobService.js';
import { trimmedMinLengthRule } from '../../utils/validators.js';

const ICON_OPTIONS = [
  { value: 'bi-code-slash', label: 'Code (Frontend / Dev)' },
  { value: 'bi-hdd-stack', label: 'Server (Backend)' },
  { value: 'bi-layers', label: 'Layers (Full Stack)' },
  { value: 'bi-cup-hot', label: 'Java / Engineering' },
  { value: 'bi-terminal', label: 'Terminal (Python / CLI)' },
  { value: 'bi-palette', label: 'Design & UI/UX' },
  { value: 'bi-megaphone', label: 'Marketing & Growth' },
  { value: 'bi-bar-chart-line', label: 'Analytics & Data' },
  { value: 'bi-briefcase', label: 'General Business' },
];

function ManageCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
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
    Promise.all([categoryService.getAll(), jobService.getAll()])
      .then(([catList, jobList]) => {
        if (!active) return;
        setCategories(catList);
        setJobs(jobList);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Failed to load categories.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const enrichedCategories = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return categories
      .map((cat) => ({
        ...cat,
        jobCount: jobs.filter(
          (job) => job.categoryId === cat.id || job.category === cat.name
        ).length,
      }))
      .filter((cat) => {
        if (!term) return true;
        return `${cat.name} ${cat.description || ''}`.toLowerCase().includes(term);
      });
  }, [categories, jobs, searchTerm]);

  const openCreateModal = () => {
    setEditingCategory(null);
    reset({
      name: '',
      icon: 'bi-code-slash',
      description: '',
      status: 'Active',
    });
    setFormModalOpen(true);
  };

  const openEditModal = (category) => {
    setEditingCategory(category);
    reset({
      name: category.name || '',
      icon: category.icon || 'bi-code-slash',
      description: category.description || '',
      status: category.status || 'Active',
    });
    setFormModalOpen(true);
  };

  const onSubmitCategory = async (data) => {
    setIsProcessing(true);
    try {
      const payload = {
        name: data.name.trim(),
        icon: data.icon,
        description: data.description.trim(),
        status: data.status,
      };

      if (editingCategory) {
        const updated = await categoryService.update(editingCategory.id, {
          ...editingCategory,
          ...payload,
        });
        setCategories((prev) =>
          prev.map((item) => (item.id === editingCategory.id ? updated : item))
        );
        setToast({
          show: true,
          message: `Updated category "${updated.name}".`,
          variant: 'success',
        });
      } else {
        const created = await categoryService.create(payload);
        setCategories((prev) => [created, ...prev]);
        setToast({
          show: true,
          message: `Added category "${created.name}".`,
          variant: 'success',
        });
      }
      setFormModalOpen(false);
    } catch (err) {
      setToast({
        show: true,
        message: err.message || 'Unable to save category.',
        variant: 'danger',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleToggleStatus = async (cat) => {
    const nextStatus = cat.status === 'Active' ? 'Inactive' : 'Active';
    try {
      const updated = await categoryService.patch(cat.id, { status: nextStatus });
      setCategories((prev) =>
        prev.map((item) => (item.id === cat.id ? { ...item, ...updated } : item))
      );
      setToast({
        show: true,
        message: `Category "${cat.name}" marked ${nextStatus}.`,
        variant: 'success',
      });
    } catch (err) {
      setToast({
        show: true,
        message: err.message || 'Could not update category status.',
        variant: 'danger',
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsProcessing(true);
    try {
      await categoryService.remove(deleteTarget.id);
      setCategories((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      setToast({
        show: true,
        message: `Category "${deleteTarget.name}" deleted.`,
        variant: 'info',
      });
      setDeleteTarget(null);
    } catch (err) {
      setToast({
        show: true,
        message: err.message || 'Failed to delete category.',
        variant: 'danger',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Category',
      render: (row) => (
        <div className="d-flex align-items-center gap-2">
          <span
            className="cc-icon-box cc-badge-soft-primary flex-shrink-0"
            style={{ width: '36px', height: '36px', fontSize: '0.95rem' }}
          >
            <i className={`bi ${row.icon || 'bi-tag'}`}></i>
          </span>
          <div>
            <div className="fw-semibold cc-text-strong">{row.name}</div>
            <div className="small cc-text-muted">{row.description}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'jobCount',
      label: 'Open Roles',
      render: (row) => (
        <span className="badge cc-badge-soft-accent">{row.jobCount} jobs</span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status || 'Active'} />,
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
            {row.status === 'Inactive' ? 'Activate' : 'Deactivate'}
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
            <h1 className="h3 fw-bold mb-1">Manage Categories</h1>
            <p className="cc-text-muted mb-0">
              Create, edit, or organize job classifications across CareerConnect.
            </p>
          </div>
          <button type="button" className="btn btn-primary btn-sm px-3" onClick={openCreateModal}>
            <i className="bi bi-plus-lg me-1"></i>
            Add Category
          </button>
        </div>
      </div>

      {error && <div className="alert alert-danger mb-4">{error}</div>}

      <div className="cc-surface p-3 mb-4">
        <SearchBar
          value={searchTerm}
          onChange={setSearchTerm}
          onClear={() => setSearchTerm('')}
          placeholder="Search category name or description..."
          ariaLabel="Search categories"
        />
      </div>

      <DataTable
        columns={columns}
        data={enrichedCategories}
        isLoading={isLoading}
        emptyIcon="bi-tags"
        emptyTitle="No matching categories"
        emptyDescription="No job categories match your search query."
      />

      <Modal
        show={formModalOpen}
        title={editingCategory ? `Edit Category: ${editingCategory.name}` : 'Add Job Category'}
        size="md"
        onClose={() => setFormModalOpen(false)}
        disableClose={isProcessing}
      >
        <form onSubmit={handleSubmit(onSubmitCategory)} noValidate>
          <FormInput
            id="catFormName"
            label="Category Name"
            required
            placeholder="e.g., DevOps & Cloud"
            error={errors.name}
            register={register('name', trimmedMinLengthRule(3, 'Category name'))}
          />

          <FormInput
            id="catFormIcon"
            label="Bootstrap Icon"
            as="select"
            options={ICON_OPTIONS}
            register={register('icon')}
          />

          <FormInput
            id="catFormDescription"
            label="Description"
            as="textarea"
            rows={3}
            required
            placeholder="Short summary of roles under this category..."
            error={errors.description}
            register={register('description', trimmedMinLengthRule(10, 'Description'))}
          />

          <FormInput
            id="catFormStatus"
            label="Status"
            as="select"
            options={[
              { value: 'Active', label: 'Active' },
              { value: 'Inactive', label: 'Inactive' },
            ]}
            register={register('status')}
          />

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
              {isProcessing ? 'Saving...' : editingCategory ? 'Save Category' : 'Create Category'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        show={Boolean(deleteTarget)}
        title="Delete Category"
        message={`Delete category "${deleteTarget?.name}"?`}
        confirmLabel="Delete Category"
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

export default ManageCategoriesPage;
