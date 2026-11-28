import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import Breadcrumb from '../../components/common/Breadcrumb.jsx';
import { useAuth } from '../../hooks/useAuth.js';

const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

function RegisterPage() {
  const navigate = useNavigate();
  const { register: registerUser } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
      terms: false,
    },
  });

  const onSubmit = async (data) => {
    setServerError('');
    try {
      await registerUser({
        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
        password: data.password,
      });
      navigate('/user/dashboard', { replace: true });
    } catch (err) {
      setServerError(err.message || 'Unable to complete registration.');
    }
  };

  return (
    <section className="cc-section">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-9 col-lg-6">
            <Breadcrumb items={[{ label: 'Register' }]} />

            <div className="cc-card p-4 p-md-5">
              <div className="text-center mb-4">
                <div
                  className="cc-icon-box cc-badge-soft-accent mx-auto mb-3"
                  style={{ width: '56px', height: '56px' }}
                >
                  <i className="bi bi-person-plus-fill fs-4"></i>
                </div>
                <h1 className="h3 fw-bold mb-1">Create Candidate Account</h1>
                <p className="small cc-text-muted mb-0">
                  Join CareerConnect to apply for jobs, save listings, and track applications
                </p>
              </div>

              {serverError && (
                <div className="alert alert-danger small d-flex align-items-center gap-2 mb-3">
                  <i className="bi bi-exclamation-triangle-fill"></i>
                  <span>{serverError}</span>
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <div className="mb-3">
                  <label htmlFor="regFullName" className="form-label">
                    Full Name <span className="text-danger">*</span>
                  </label>
                  <input
                    id="regFullName"
                    type="text"
                    className={`form-control ${errors.fullName ? 'is-invalid' : ''}`}
                    placeholder="Enter your full name"
                    {...register('fullName', {
                      required: 'Full name is required.',
                      validate: (value) =>
                        String(value || '').trim().length >= 3 ||
                        'Full name must be at least 3 characters.',
                    })}
                  />
                  {errors.fullName && (
                    <div className="invalid-feedback d-block">{errors.fullName.message}</div>
                  )}
                </div>

                <div className="row g-3">
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label htmlFor="regEmail" className="form-label">
                        Email Address <span className="text-danger">*</span>
                      </label>
                      <input
                        id="regEmail"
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
                  </div>

                  <div className="col-md-6">
                    <div className="mb-3">
                      <label htmlFor="regPhone" className="form-label">
                        Phone Number <span className="text-danger">*</span>
                      </label>
                      <input
                        id="regPhone"
                        type="tel"
                        className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
                        placeholder="10-digit mobile number"
                        {...register('phone', {
                          required: 'Phone number is required.',
                          pattern: {
                            value: /^\d{10}$/,
                            message: 'Phone number must be exactly 10 digits.',
                          },
                        })}
                      />
                      {errors.phone && (
                        <div className="invalid-feedback d-block">{errors.phone.message}</div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mb-3">
                  <label htmlFor="regPassword" className="form-label">
                    Password <span className="text-danger">*</span>
                  </label>
                  <div className="input-group">
                    <input
                      id="regPassword"
                      type={showPassword ? 'text' : 'password'}
                      className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                      placeholder="Min 8 chars, upper, lower, number & special"
                      {...register('password', {
                        required: 'Password is required.',
                        pattern: {
                          value: PASSWORD_REGEX,
                          message:
                            'Password must be 8+ chars with uppercase, lowercase, number, and special character.',
                        },
                      })}
                    />
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                    </button>
                  </div>
                  {errors.password && (
                    <div className="invalid-feedback d-block">{errors.password.message}</div>
                  )}
                </div>

                <div className="mb-3">
                  <label htmlFor="regConfirmPassword" className="form-label">
                    Confirm Password <span className="text-danger">*</span>
                  </label>
                  <div className="input-group">
                    <input
                      id="regConfirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      className={`form-control ${errors.confirmPassword ? 'is-invalid' : ''}`}
                      placeholder="Re-enter your password"
                      {...register('confirmPassword', {
                        required: 'Please confirm your password.',
                        validate: (val, formValues) =>
                          val === formValues.password || 'Passwords do not match.',
                      })}
                    />
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    >
                      <i className={`bi ${showConfirmPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <div className="invalid-feedback d-block">{errors.confirmPassword.message}</div>
                  )}
                </div>

                <div className="form-check mb-4">
                  <input
                    id="regTerms"
                    type="checkbox"
                    className={`form-check-input ${errors.terms ? 'is-invalid' : ''}`}
                    {...register('terms', {
                      required: 'You must accept the terms and conditions.',
                    })}
                  />
                  <label htmlFor="regTerms" className="form-check-label small cc-text-muted">
                    I agree to the CareerConnect Terms &amp; Conditions and Privacy Policy (demo account).
                  </label>
                  {errors.terms && (
                    <div className="invalid-feedback d-block">{errors.terms.message}</div>
                  )}
                </div>

                <button
                  type="submit"
                  className="btn btn-primary w-100 py-2 mb-3"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                      Creating Account...
                    </>
                  ) : (
                    'Create Candidate Account'
                  )}
                </button>
              </form>

              <div className="text-center small cc-text-muted">
                Already have an account?{' '}
                <Link to="/login" className="fw-semibold text-decoration-none">
                  Sign In
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default RegisterPage;
