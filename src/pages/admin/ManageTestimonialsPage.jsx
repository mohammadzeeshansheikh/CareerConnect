import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import EmptyState from '../../components/common/EmptyState.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import Toast from '../../components/common/Toast.jsx';
import FormInput from '../../components/forms/FormInput.jsx';
import SkeletonLoader from '../../components/loaders/SkeletonLoader.jsx';
import ConfirmDialog from '../../components/modals/ConfirmDialog.jsx';
import Modal from '../../components/modals/Modal.jsx';
import { portalService } from '../../services/portalService.js';
import { trimmedMinLengthRule } from '../../utils/validators.js';

function ManageTestimonialsPage() {
  const [testimonials, setTestimonials] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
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
    portalService
      .getTestimonials()
      .then((list) => {
        if (!active) return;
        setTestimonials(list);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Failed to load testimonials.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    if (statusFilter === 'approved') return testimonials.filter((t) => t.approved);
    if (statusFilter === 'pending') return testimonials.filter((t) => !t.approved);
    return testimonials;
  }, [testimonials, statusFilter]);

  const openCreateModal = () => {
    setEditingItem(null);
    reset({
      name: '',
      role: '',
      rating: '5',
      quote: '',
      approved: true,
    });
    setFormModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    reset({
      name: item.name || '',
      role: item.role || '',
      rating: String(item.rating || 5),
      quote: item.quote || '',
      approved: Boolean(item.approved),
    });
    setFormModalOpen(true);
  };

  const onSubmitTestimonial = async (data) => {
    setIsProcessing(true);
    try {
      const payload = {
        name: data.name.trim(),
        role: data.role.trim(),
        rating: Number(data.rating) || 5,
        quote: data.quote.trim(),
        approved: Boolean(data.approved),
      };

      if (editingItem) {
        const updated = await portalService.updateTestimonial(editingItem.id, {
          ...editingItem,
          ...payload,
        });
        setTestimonials((prev) =>
          prev.map((item) => (item.id === editingItem.id ? updated : item))
        );
        setToast({
          show: true,
          message: `Updated testimonial by ${updated.name}.`,
          variant: 'success',
        });
      } else {
        const created = await portalService.createTestimonial(payload);
        setTestimonials((prev) => [created, ...prev]);
        setToast({
          show: true,
          message: `Added testimonial by ${created.name}.`,
          variant: 'success',
        });
      }
      setFormModalOpen(false);
    } catch (err) {
      setToast({
        show: true,
        message: err.message || 'Unable to save testimonial.',
        variant: 'danger',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleToggleApproval = async (item) => {
    const nextApproved = !item.approved;
    try {
      const updated = await portalService.patchTestimonial(item.id, {
        approved: nextApproved,
      });
      setTestimonials((prev) =>
        prev.map((t) => (t.id === item.id ? { ...t, ...updated } : t))
      );
      setToast({
        show: true,
        message: nextApproved
          ? `Approved testimonial by ${item.name}.`
          : `Unpublished testimonial by ${item.name}.`,
        variant: 'success',
      });
    } catch (err) {
      setToast({
        show: true,
        message: err.message || 'Unable to update testimonial.',
        variant: 'danger',
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsProcessing(true);
    try {
      await portalService.removeTestimonial(deleteTarget.id);
      setTestimonials((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      setToast({
        show: true,
        message: 'Testimonial deleted.',
        variant: 'info',
      });
      setDeleteTarget(null);
    } catch (err) {
      setToast({
        show: true,
        message: err.message || 'Failed to delete testimonial.',
        variant: 'danger',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="container-fluid px-0">
      <div className="cc-card p-4 mb-4">
        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
          <div>
            <h1 className="h3 fw-bold mb-1">Manage Testimonials</h1>
            <p className="cc-text-muted mb-0">
              Create, edit, approve, or remove candidate success stories displayed on the homepage.
            </p>
          </div>
          <button type="button" className="btn btn-primary btn-sm px-3" onClick={openCreateModal}>
            <i className="bi bi-plus-lg me-1"></i>
            Add Testimonial
          </button>
        </div>
      </div>

      {error && <div className="alert alert-danger mb-4">{error}</div>}

      <div className="d-flex flex-wrap gap-2 mb-4">
        {[
          { id: 'all', label: 'All Testimonials' },
          { id: 'approved', label: 'Approved' },
          { id: 'pending', label: 'Pending' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setStatusFilter(tab.id)}
            className={`btn btn-sm ${
              statusFilter === tab.id ? 'btn-primary' : 'btn-outline-secondary'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <SkeletonLoader count={3} colClass="col-md-4" />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="bi-chat-quote"
          title="No testimonials found"
          description="No candidate testimonials match this status filter."
        />
      ) : (
        <div className="row g-4">
          {filtered.map((item) => (
            <div className="col-md-6 col-xl-4" key={item.id}>
              <div className="cc-card p-4 h-100 d-flex flex-column">
                <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
                  <div className="text-warning small">
                    {Array.from({ length: item.rating || 5 }).map((_, idx) => (
                      <i key={idx} className="bi bi-star-fill me-1"></i>
                    ))}
                  </div>
                  <StatusBadge status={item.approved ? 'Approved' : 'Pending'} />
                </div>
                <p className="small cc-text-muted flex-grow-1 mb-3">“{item.quote}”</p>
                <div className="mb-3">
                  <div className="fw-semibold cc-text-strong small">{item.name}</div>
                  <div className="small cc-text-muted">{item.role}</div>
                </div>
                <div className="pt-3 border-top d-flex flex-wrap justify-content-between gap-2">
                  <div className="d-flex gap-1">
                    <button
                      type="button"
                      className="btn btn-outline-primary btn-sm"
                      onClick={() => openEditModal(item)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm ${
                        item.approved ? 'btn-outline-secondary' : 'btn-outline-success'
                      }`}
                      onClick={() => handleToggleApproval(item)}
                    >
                      {item.approved ? 'Unpublish' : 'Approve'}
                    </button>
                  </div>
                  <button
                    type="button"
                    className="btn btn-outline-danger btn-sm"
                    onClick={() => setDeleteTarget(item)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        show={formModalOpen}
        title={editingItem ? `Edit Testimonial: ${editingItem.name}` : 'Add Testimonial'}
        size="md"
        onClose={() => setFormModalOpen(false)}
        disableClose={isProcessing}
      >
        <form onSubmit={handleSubmit(onSubmitTestimonial)} noValidate>
          <FormInput
            id="testName"
            label="Candidate Name"
            required
            error={errors.name}
            register={register('name', trimmedMinLengthRule(3, 'Candidate name'))}
          />
          <FormInput
            id="testRole"
            label="Role & Company"
            required
            placeholder="e.g., Frontend Engineer at VayuCloud Labs, Bengaluru"
            error={errors.role}
            register={register('role', trimmedMinLengthRule(3, 'Role and company'))}
          />
          <FormInput
            id="testRating"
            label="Rating"
            as="select"
            options={[
              { value: '5', label: '5 Stars' },
              { value: '4', label: '4 Stars' },
              { value: '3', label: '3 Stars' },
            ]}
            register={register('rating')}
          />
          <FormInput
            id="testQuote"
            label="Quote"
            as="textarea"
            rows={4}
            required
            error={errors.quote}
            register={register('quote', trimmedMinLengthRule(15, 'Quote'))}
          />
          <div className="form-check form-switch mb-3">
            <input
              id="testApproved"
              type="checkbox"
              className="form-check-input"
              {...register('approved')}
            />
            <label className="form-check-label" htmlFor="testApproved">
              Publish on public homepage
            </label>
          </div>
          <div className="d-flex justify-content-end gap-2">
            <button
              type="button"
              className="btn btn-outline-secondary"
              disabled={isProcessing}
              onClick={() => setFormModalOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isProcessing}>
              {isProcessing ? 'Saving...' : editingItem ? 'Save Testimonial' : 'Create Testimonial'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        show={Boolean(deleteTarget)}
        title="Delete Testimonial"
        message={`Delete the testimonial by ${deleteTarget?.name}?`}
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

export default ManageTestimonialsPage;
