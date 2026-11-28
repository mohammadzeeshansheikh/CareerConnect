import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import Breadcrumb from '../../components/common/Breadcrumb.jsx';
import { authService } from '../../services/authService.js';

const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

function ForgotPasswordPage() {
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      email: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (data) => {
    setErrorMessage('');
    setSuccessMessage('');
    try {
      await authService.resetDemoPassword(data.email, data.newPassword);
      setSuccessMessage('Demo password updated successfully. You can now sign in with your new password.');
      reset();
    } catch (err) {
      setErrorMessage(err.message || 'Unable to reset password.');
    }
  };

  return (
    <section className="cc-section">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-8 col-lg-5">
            <Breadcrumb
              items={[
                { label: 'Login', to: '/login' },
                { label: 'Forgot Password' },
              ]}
            />

            <div className="cc-card p-4 p-md-5">
              <div className="text-center mb-4">
                <div
                  className="cc-icon-box cc-badge-soft-warning mx-auto mb-3"
                  style={{ width: '56px', height: '56px' }}
                >
                  <i className="bi bi-key-fill fs-4"></i>
                </div>
                <h1 className="h3 fw-bold mb-1">Reset Demo Password</h1>
                <p className="small cc-text-muted mb-0">
                  Demonstration-only password reset for mock JSON Server accounts
                </p>
              </div>

              {errorMessage && (
                <div className="alert alert-danger small mb-3">{errorMessage}</div>
              )}

              {successMessage && (
                <div className="alert alert-success small mb-3">
                  <i className="bi bi-check-circle-fill me-2"></i>
                  {successMessage}
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <div className="mb-3">
                  <label htmlFor="forgotEmail" className="form-label">
                    Registered Email <span className="text-danger">*</span>
                  </label>
                  <input
                    id="forgotEmail"
                    type="email"
                    className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                    placeholder="you@example.com"
                    {...register('email', {
                      required: 'Email address is required.',
                      pattern: {
                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message: 'Please enter a valid email address.',
                      },
                    })}
                  />
                  {errors.email && (
                    <div className="invalid-feedback d-block">{errors.email.message}</div>
                  )}
                </div>

                <div className="mb-3">
                  <label htmlFor="forgotNewPassword" className="form-label">
                    New Password <span className="text-danger">*</span>
                  </label>
                  <input
                    id="forgotNewPassword"
                    type="password"
                    className={`form-control ${errors.newPassword ? 'is-invalid' : ''}`}
                    placeholder="Min 8 chars, upper, lower, number & special"
                    {...register('newPassword', {
                      required: 'New password is required.',
                      pattern: {
                        value: PASSWORD_REGEX,
                        message:
                          'Password must be 8+ chars with uppercase, lowercase, number, and special character.',
                      },
                    })}
                  />
                  {errors.newPassword && (
                    <div className="invalid-feedback d-block">{errors.newPassword.message}</div>
                  )}
                </div>

                <div className="mb-4">
                  <label htmlFor="forgotConfirmPassword" className="form-label">
                    Confirm New Password <span className="text-danger">*</span>
                  </label>
                  <input
                    id="forgotConfirmPassword"
                    type="password"
                    className={`form-control ${errors.confirmPassword ? 'is-invalid' : ''}`}
                    placeholder="Re-enter new password"
                    {...register('confirmPassword', {
                      required: 'Please confirm your new password.',
                      validate: (val, formValues) =>
                        val === formValues.newPassword || 'Passwords do not match.',
                    })}
                  />
                  {errors.confirmPassword && (
                    <div className="invalid-feedback d-block">{errors.confirmPassword.message}</div>
                  )}
                </div>

                <button
                  type="submit"
                  className="btn btn-primary w-100 py-2 mb-3"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Updating Password...' : 'Reset Password'}
                </button>
              </form>

              <div className="text-center small cc-text-muted">
                Remembered your password?{' '}
                <Link to="/login" className="fw-semibold text-decoration-none">
                  Back to Login
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ForgotPasswordPage;
