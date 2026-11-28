import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import Toast from '../../components/common/Toast.jsx';
import FormInput from '../../components/forms/FormInput.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { userService } from '../../services/userService.js';
import { emailRules, phoneRules, trimmedMinLengthRule } from '../../utils/validators.js';

function AdminProfilePage() {
  const { user, updateCurrentUser } = useAuth();
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState({ show: false, message: '', variant: 'success' });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      fullName: user?.fullName || '',
      email: user?.email || '',
      phone: user?.phone || '',
      location: user?.location || '',
      headline: user?.headline || '',
      summary: user?.summary || '',
    },
  });

  useEffect(() => {
    if (!user?.id) return undefined;
    let active = true;
    userService
      .getById(user.id)
      .then((fresh) => {
        if (!active || !fresh) return;
        reset({
          fullName: fresh.fullName || '',
          email: fresh.email || '',
          phone: fresh.phone || '',
          location: fresh.location || '',
          headline: fresh.headline || '',
          summary: fresh.summary || '',
        });
      })
      .catch(() => {
        // Keep cached auth user if offline
      });
    return () => {
      active = false;
    };
  }, [user?.id, reset]);

  const onSubmit = async (data) => {
    if (!user?.id) return;
    setIsSaving(true);
    setError('');
    try {
      const updated = await userService.update(user.id, {
        fullName: data.fullName.trim(),
        email: data.email.trim().toLowerCase(),
        phone: data.phone.trim(),
        location: data.location.trim(),
        headline: data.headline.trim(),
        summary: data.summary.trim(),
      });
      updateCurrentUser(updated);
      setToast({
        show: true,
        message: 'Administrator profile updated.',
        variant: 'success',
      });
    } catch (err) {
      setError(err.message || 'Unable to update admin profile.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="container-fluid px-0">
      <div className="cc-card p-4 mb-4">
        <h1 className="h3 fw-bold mb-1">Administrator Profile</h1>
        <p className="cc-text-muted mb-0">
          Update your administrator contact information and operational bio.
        </p>
      </div>

      {error && <div className="alert alert-danger mb-4">{error}</div>}

      <div className="row">
        <div className="col-lg-8">
          <div className="cc-card p-4">
            <form onSubmit={handleSubmit(onSubmit)} noValidate>
              <div className="row g-3">
                <div className="col-md-6">
                  <FormInput
                    id="adminFullName"
                    label="Full Name"
                    required
                    error={errors.fullName}
                    register={register('fullName', trimmedMinLengthRule(3, 'Full name'))}
                  />
                </div>
                <div className="col-md-6">
                  <FormInput
                    id="adminEmail"
                    label="Email Address"
                    type="email"
                    required
                    error={errors.email}
                    register={register('email', emailRules())}
                  />
                </div>
                <div className="col-md-6">
                  <FormInput
                    id="adminPhone"
                    label="Phone Number"
                    type="tel"
                    required
                    error={errors.phone}
                    register={register('phone', phoneRules())}
                  />
                </div>
                <div className="col-md-6">
                  <FormInput
                    id="adminLocation"
                    label="Location"
                    required
                    error={errors.location}
                    register={register('location', trimmedMinLengthRule(2, 'Location'))}
                  />
                </div>
                <div className="col-12">
                  <FormInput
                    id="adminHeadline"
                    label="Operational Role Title"
                    required
                    error={errors.headline}
                    register={register('headline', trimmedMinLengthRule(3, 'Role title'))}
                  />
                </div>
                <div className="col-12">
                  <FormInput
                    id="adminSummary"
                    label="Bio / Responsibilities"
                    as="textarea"
                    rows={4}
                    error={errors.summary}
                    register={register('summary')}
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary px-4" disabled={isSaving}>
                {isSaving ? 'Saving Profile...' : 'Save Admin Profile'}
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

export default AdminProfilePage;
