import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Breadcrumb from '../../components/common/Breadcrumb.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { ROLES } from '../../utils/constants.js';

function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      email: '',
      password: '',
      rememberMe: true,
    },
  });

  const fillDemoAccount = (email, password) => {
    setValue('email', email, { shouldValidate: true });
    setValue('password', password, { shouldValidate: true });
    setAuthError('');
  };

  const onSubmit = async (data) => {
    setAuthError('');
    try {
      const authenticatedUser = await login(data.email, data.password, data.rememberMe);
      const fromPath = location.state?.from?.pathname;
      if (fromPath) {
        navigate(fromPath, { replace: true });
      } else if (authenticatedUser.role === ROLES.ADMIN) {
        navigate('/admin/dashboard', { replace: true });
      } else {
        navigate('/user/dashboard', { replace: true });
      }
    } catch (err) {
      setAuthError(err.message || 'Invalid email or password.');
    }
  };

  return (
    <section className="cc-section">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-8 col-lg-5">
            <Breadcrumb items={[{ label: 'Login' }]} />

            <div className="cc-card p-4 p-md-5">
              <div className="text-center mb-4">
                <div
                  className="cc-icon-box cc-badge-soft-primary mx-auto mb-3"
                  style={{ width: '56px', height: '56px' }}
                >
                  <i className="bi bi-box-arrow-in-right fs-4"></i>
                </div>
                <h1 className="h3 fw-bold mb-1">Welcome Back</h1>
                <p className="small cc-text-muted mb-0">
                  Sign in to access your CareerConnect portal
                </p>
              </div>

              {authError && (
                <div className="alert alert-danger small d-flex align-items-center gap-2 mb-3">
                  <i className="bi bi-exclamation-triangle-fill"></i>
                  <span>{authError}</span>
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <div className="mb-3">
                  <label htmlFor="loginEmail" className="form-label">
                    Email Address <span className="text-danger">*</span>
                  </label>
                  <input
                    id="loginEmail"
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
                  <div className="d-flex justify-content-between align-items-center">
                    <label htmlFor="loginPassword" className="form-label">
                      Password <span className="text-danger">*</span>
                    </label>
                    <Link to="/forgot-password" className="small text-decoration-none">
                      Forgot Password?
                    </Link>
                  </div>
                  <div className="input-group">
                    <input
                      id="loginPassword"
                      type={showPassword ? 'text' : 'password'}
                      className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                      placeholder="Enter your password"
                      {...register('password', {
                        required: 'Password is required.',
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

                <div className="form-check mb-4">
                  <input
                    id="rememberMe"
                    type="checkbox"
                    className="form-check-input"
                    {...register('rememberMe')}
                  />
                  <label htmlFor="rememberMe" className="form-check-label small cc-text-muted">
                    Remember me on this browser (demonstration session)
                  </label>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary w-100 py-2 mb-3"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                      Signing In...
                    </>
                  ) : (
                    'Sign In'
                  )}
                </button>
              </form>

              <div className="p-3 rounded-3 border mb-3" style={{ backgroundColor: 'var(--cc-bg-subtle)' }}>
                <div className="small fw-semibold cc-text-strong mb-2">
                  <i className="bi bi-info-circle text-primary me-1"></i>
                  Demo Accounts (Demonstration Only)
                </div>
                <div className="d-flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="btn btn-outline-secondary btn-sm"
                    onClick={() => fillDemoAccount('aarav@example.com', 'User@1234')}
                  >
                    Fill Job Seeker
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-secondary btn-sm"
                    onClick={() => fillDemoAccount('admin@careerconnect.com', 'Admin@123')}
                  >
                    Fill Admin
                  </button>
                </div>
              </div>

              <div className="text-center small cc-text-muted">
                Don&apos;t have an account?{' '}
                <Link to="/register" className="fw-semibold text-decoration-none">
                  Create Account
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default LoginPage;
