import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import SearchBar from '../../components/common/SearchBar.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import Toast from '../../components/common/Toast.jsx';
import FormInput from '../../components/forms/FormInput.jsx';
import ConfirmDialog from '../../components/modals/ConfirmDialog.jsx';
import Modal from '../../components/modals/Modal.jsx';
import DataTable from '../../components/tables/DataTable.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { userService } from '../../services/userService.js';
import { emailRules, phoneRules, trimmedMinLengthRule } from '../../utils/validators.js';

function ManageUsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [viewUser, setViewUser] = useState(null);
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
    userService
      .getAll()
      .then((list) => {
        if (!active) return;
        setUsers(list);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Failed to load users.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredUsers = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return users.filter((account) => {
      if (roleFilter && account.role !== roleFilter) return false;
      if (statusFilter && account.status !== statusFilter) return false;
      if (term) {
        const haystack = `${account.fullName} ${account.email} ${account.location || ''} ${account.headline || ''}`.toLowerCase();
        if (!haystack.includes(term)) return false;
      }
      return true;
    });
  }, [users, searchTerm, roleFilter, statusFilter]);

  const openCreateModal = () => {
    setEditingUser(null);
    reset({
      fullName: '',
      email: '',
      phone: '',
      role: 'user',
      status: 'Active',
      location: '',
      headline: '',
      skillsText: '',
      password: '',
    });
    setFormModalOpen(true);
  };

  const openEditModal = (account) => {
    setEditingUser(account);
    reset({
      fullName: account.fullName || '',
      email: account.email || '',
      phone: account.phone || '',
      role: account.role || 'user',
      status: account.status || 'Active',
      location: account.location || '',
      headline: account.headline || '',
      skillsText: Array.isArray(account.skills) ? account.skills.join(', ') : '',
      password: '',
    });
    setFormModalOpen(true);
  };

  const onSubmitUser = async (data) => {
    setIsProcessing(true);
    try {
      const skills = data.skillsText
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);

      if (editingUser) {
        const isSelf = editingUser.id === currentUser?.id;
        const updated = await userService.update(editingUser.id, {
          fullName: data.fullName.trim(),
          email: data.email.trim().toLowerCase(),
          phone: data.phone.trim(),
          role: isSelf ? editingUser.role : data.role,
          status: isSelf ? editingUser.status : data.status,
          location: data.location.trim(),
          headline: data.headline.trim(),
          skills,
        });
        setUsers((prev) =>
          prev.map((item) => (item.id === editingUser.id ? updated : item))
        );
        setToast({
          show: true,
          message: `Updated user "${updated.fullName}".`,
          variant: 'success',
        });
      } else {
        const normalizedEmail = data.email.trim().toLowerCase();
        if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
          setToast({
            show: true,
            message: 'A user with this email already exists.',
            variant: 'danger',
          });
          setIsProcessing(false);
          return;
        }
        const created = await userService.create({
          fullName: data.fullName.trim(),
          email: normalizedEmail,
          phone: data.phone.trim(),
          role: data.role,
          status: data.status,
          location: data.location.trim(),
          headline: data.headline.trim() || 'Job Seeker',
          skills,
          password: data.password,
        });
        setUsers((prev) => [created, ...prev]);
        setToast({
          show: true,
          message: `Created account for "${created.fullName}".`,
          variant: 'success',
        });
      }
      setFormModalOpen(false);
    } catch (err) {
      setToast({
        show: true,
        message: err.message || 'Unable to save user record.',
        variant: 'danger',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleToggleStatus = async (account) => {
    const nextStatus = account.status === 'Active' ? 'Inactive' : 'Active';
    try {
      const updated = await userService.patch(account.id, { status: nextStatus });
      setUsers((prev) =>
        prev.map((item) => (item.id === account.id ? { ...item, ...updated } : item))
      );
      setToast({
        show: true,
        message: `${account.fullName} is now ${nextStatus}.`,
        variant: 'success',
      });
    } catch (err) {
      setToast({
        show: true,
        message: err.message || 'Could not update user status.',
        variant: 'danger',
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsProcessing(true);
    try {
      await userService.remove(deleteTarget.id);
      setUsers((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      setToast({
        show: true,
        message: `User "${deleteTarget.fullName}" deleted.`,
        variant: 'info',
      });
      setDeleteTarget(null);
    } catch (err) {
      setToast({
        show: true,
        message: err.message || 'Failed to delete user.',
        variant: 'danger',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const columns = [
    {
      key: 'fullName',
      label: 'User',
      render: (row) => (
        <div>
          <div className="fw-semibold cc-text-strong">{row.fullName}</div>
          <div className="small cc-text-muted">{row.email}</div>
        </div>
      ),
    },
    {
      key: 'role',
      label: 'Role',
      render: (row) => (
        <span className="badge cc-badge-soft-primary text-uppercase">{row.role}</span>
      ),
    },
    {
      key: 'location',
      label: 'Location',
      render: (row) => <span className="small">{row.location || '—'}</span>,
    },
    {
      key: 'registrationDate',
      label: 'Registered',
      render: (row) => <span className="small">{row.registrationDate || '—'}</span>,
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
        const isSelf = row.id === currentUser?.id;
        return (
          <div className="d-inline-flex flex-wrap justify-content-end gap-1">
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={() => setViewUser(row)}
              aria-label={`View ${row.fullName}`}
            >
              View
            </button>
            <button
              type="button"
              className="btn btn-outline-primary btn-sm"
              onClick={() => openEditModal(row)}
              aria-label={`Edit ${row.fullName}`}
            >
              Edit
            </button>
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              disabled={isSelf}
              onClick={() => handleToggleStatus(row)}
            >
              {row.status === 'Active' ? 'Deactivate' : 'Activate'}
            </button>
            <button
              type="button"
              className="btn btn-outline-danger btn-sm"
              disabled={isSelf}
              onClick={() => setDeleteTarget(row)}
            >
              Delete
            </button>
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
            <h1 className="h3 fw-bold mb-1">Manage Users</h1>
            <p className="cc-text-muted mb-0">
              Create, edit, inspect, activate/deactivate, or remove candidate and admin accounts.
            </p>
          </div>
          <button type="button" className="btn btn-primary btn-sm px-3" onClick={openCreateModal}>
            <i className="bi bi-person-plus me-1"></i>
            Add User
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
              placeholder="Search by name, email, or location..."
              ariaLabel="Search users"
            />
          </div>
          <div className="col-sm-6 col-lg-3">
            <select
              className="form-select"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              aria-label="Filter by role"
            >
              <option value="">All Roles</option>
              <option value="user">Candidate (User)</option>
              <option value="admin">Admin</option>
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
        data={filteredUsers}
        isLoading={isLoading}
        emptyIcon="bi-people"
        emptyTitle="No matching users"
        emptyDescription="Try adjusting your search query or filters."
      />

      {/* Create / Edit User Modal */}
      <Modal
        show={formModalOpen}
        title={editingUser ? `Edit User: ${editingUser.fullName}` : 'Add New User'}
        onClose={() => setFormModalOpen(false)}
        disableClose={isProcessing}
      >
        <form onSubmit={handleSubmit(onSubmitUser)} noValidate>
          <div className="row g-3">
            <div className="col-md-6">
              <FormInput
                id="adminUserFullName"
                label="Full Name"
                required
                error={errors.fullName}
                register={register('fullName', trimmedMinLengthRule(3, 'Full name'))}
              />
            </div>
            <div className="col-md-6">
              <FormInput
                id="adminUserEmail"
                label="Email Address"
                type="email"
                required
                error={errors.email}
                register={register('email', emailRules())}
              />
            </div>
            <div className="col-md-6">
              <FormInput
                id="adminUserPhone"
                label="Phone Number"
                type="tel"
                required
                placeholder="10-digit number"
                error={errors.phone}
                register={register('phone', phoneRules())}
              />
            </div>
            <div className="col-md-6">
              <FormInput
                id="adminUserLocation"
                label="Location"
                placeholder="City, State"
                error={errors.location}
                register={register('location')}
              />
            </div>
            <div className="col-md-6">
              <FormInput
                id="adminUserRole"
                label="Role"
                as="select"
                disabled={editingUser?.id === currentUser?.id}
                options={[
                  { value: 'user', label: 'Candidate (User)' },
                  { value: 'admin', label: 'Administrator' },
                ]}
                register={register('role')}
              />
            </div>
            <div className="col-md-6">
              <FormInput
                id="adminUserStatus"
                label="Status"
                as="select"
                disabled={editingUser?.id === currentUser?.id}
                options={[
                  { value: 'Active', label: 'Active' },
                  { value: 'Inactive', label: 'Inactive' },
                ]}
                register={register('status')}
              />
            </div>
            <div className="col-12">
              <FormInput
                id="adminUserHeadline"
                label="Headline"
                placeholder="e.g., Frontend React Developer"
                error={errors.headline}
                register={register('headline')}
              />
            </div>
            <div className="col-12">
              <FormInput
                id="adminUserSkills"
                label="Skills (comma separated)"
                placeholder="React, JavaScript, SQL"
                error={errors.skillsText}
                register={register('skillsText')}
              />
            </div>
            {!editingUser && (
              <div className="col-12">
                <FormInput
                  id="adminUserPassword"
                  label="Initial Password"
                  type="password"
                  required
                  placeholder="Min 8 chars with upper, lower, number & symbol"
                  error={errors.password}
                  register={register('password', {
                    required: 'Initial password is required.',
                    pattern: {
                      value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/,
                      message:
                        'Must be 8+ chars with uppercase, lowercase, number, and special character.',
                    },
                  })}
                />
              </div>
            )}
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
              {isProcessing ? 'Saving...' : editingUser ? 'Save Changes' : 'Create User'}
            </button>
          </div>
        </form>
      </Modal>

      {/* View User Details Modal */}
      <Modal
        show={Boolean(viewUser)}
        title={viewUser?.fullName || 'User Details'}
        size="md"
        onClose={() => setViewUser(null)}
        footer={
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={() => setViewUser(null)}
          >
            Close
          </button>
        }
      >
        {viewUser && (
          <div className="d-flex flex-column gap-2 small">
            <div><strong>Email:</strong> {viewUser.email}</div>
            <div><strong>Phone:</strong> {viewUser.phone || '—'}</div>
            <div><strong>Location:</strong> {viewUser.location || '—'}</div>
            <div><strong>Role:</strong> {viewUser.role}</div>
            <div><strong>Status:</strong> <StatusBadge status={viewUser.status} /></div>
            <div><strong>Headline:</strong> {viewUser.headline || '—'}</div>
            <div><strong>Education:</strong> {viewUser.education || '—'}</div>
            <div><strong>Experience:</strong> {viewUser.experience || '—'}</div>
            <div><strong>Resume:</strong> {viewUser.resumeName || 'None uploaded'}</div>
            {Array.isArray(viewUser.skills) && viewUser.skills.length > 0 && (
              <div>
                <strong>Skills:</strong>{' '}
                {viewUser.skills.join(', ')}
              </div>
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        show={Boolean(deleteTarget)}
        title="Delete User Account"
        message={`Permanently delete "${deleteTarget?.fullName}" (${deleteTarget?.email})?`}
        confirmLabel="Delete User"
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

export default ManageUsersPage;
