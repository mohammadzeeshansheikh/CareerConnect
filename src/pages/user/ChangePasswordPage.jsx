import { useState } from 'react';
import { useForm } from 'react-hook-form';
import Toast from '../../components/common/Toast.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { authService } from '../../services/authService.js';
import { VALIDATION_MESSAGES, VALIDATION_PATTERNS } from '../../utils/validators.js';

function ChangePasswordPage() {
  const { user } = useAuth();
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState({ show: false, message: '', variant: 'success' });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (data) => {
    if (!user?.id) return;
    setIsSubmitting(true);
    setError('');
    try {
      await authService.changePassword(user.id, data.currentPassword, data.newPassword);
      reset();
      setToast({
        show: true,
        message: 'Your password has been updated successfully.',
        variant: 'success',
      });
    } catch (err) {
      setError(err.message || 'Unable to change password.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container-fluid px-0">
      <div className="cc-card p-4 mb-4">
        <h1 className="h3 fw-bold mb-1">Change Password</h1>
        <p className="cc-text-muted mb-0">
          Keep your CareerConnect account secure with a strong, unique password.
        </p>
      </div>

      <div className="row">
        <div className="col-lg-7">
          <div className="cc-card p-4">
            {error && <div className="alert alert-danger mb-3">{error}</div>}

            <form onSubmit={handleSubmit(onSubmit)} noValidate>
              <div className="mb-3">
                <label htmlFor="currentPassword" className="form-label">
                  Current Password <span className="text-danger">*</span>
                </label>
                <div className="input-group">
                  <input
                    id="currentPassword"
                    type={showCurrent ? 'text' : 'password'}
                    className={`form-control ${errors.currentPassword ? 'is-invalid' : ''}`}
                    placeholder="Enter your current password"
                    {...register('currentPassword', {
                      required: 'Current password is required.',
                    })}
                  />
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setShowCurrent((prev) => !prev)}
                    aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
                  >
                    <i className={`bi ${showCurrent ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                  </button>
                </div>
                {errors.currentPassword && (
                  <div className="invalid-feedback d-block">
                    {errors.currentPassword.message}
                  </div>
                )}
              </div>

              <div className="mb-3">
                <label htmlFor="newPassword" className="form-label">
                  New Password <span className="text-danger">*</span>
                </label>
                <div className="input-group">
                  <input
                    id="newPassword"
                    type={showNew ? 'text' : 'password'}
                    className={`form-control ${errors.newPassword ? 'is-invalid' : ''}`}
                    placeholder="Minimum 8 chars with uppercase, lowercase, number & symbol"
                    {...register('newPassword', {
                      required: 'New password is required.',
                      pattern: {
                        value: VALIDATION_PATTERNS.STRONG_PASSWORD,
                        message: VALIDATION_MESSAGES.STRONG_PASSWORD,
                      },
                      validate: (value, formValues) =>
                        value !== formValues.currentPassword ||
                        'New password must be different from your current password.',
                    })}
                  />
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setShowNew((prev) => !prev)}
                    aria-label={showNew ? 'Hide new password' : 'Show new password'}
                  >
                    <i className={`bi ${showNew ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                  </button>
                </div>
                {errors.newPassword && (
                  <div className="invalid-feedback d-block">
                    {errors.newPassword.message}
                  </div>
                )}
              </div>

              <div className="mb-4">
                <label htmlFor="confirmNewPassword" className="form-label">
                  Confirm New Password <span className="text-danger">*</span>
                </label>
                <div className="input-group">
                  <input
                    id="confirmNewPassword"
                    type={showConfirm ? 'text' : 'password'}
                    className={`form-control ${errors.confirmPassword ? 'is-invalid' : ''}`}
                    placeholder="Re-enter your new password"
                    {...register('confirmPassword', {
                      required: 'Please confirm your new password.',
                      validate: (value, formValues) =>
                        value === formValues.newPassword || 'Passwords do not match.',
                    })}
                  />
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setShowConfirm((prev) => !prev)}
                    aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                  >
                    <i className={`bi ${showConfirm ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                  </button>
                </div>
                {errors.confirmPassword && (
                  <div className="invalid-feedback d-block">
                    {errors.confirmPassword.message}
                  </div>
                )}
              </div>

              <button type="submit" className="btn btn-primary px-4" disabled={isSubmitting}>
                {isSubmitting ? 'Updating Password...' : 'Update Password'}
              </button>
            </form>
          </div>
        </div>
      </div>

      <Toast
        show={toast.show}
        message={toast.message}
        variant={toast.variant}
        onClose={() => setToast((prev) => ({ ...prev, show: false }))}
      />
    </div>
  );
}

export default ChangePasswordPage;
