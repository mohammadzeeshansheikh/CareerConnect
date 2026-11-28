import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import ThemeToggle from '../../components/common/ThemeToggle.jsx';
import Toast from '../../components/common/Toast.jsx';
import FormInput from '../../components/forms/FormInput.jsx';
import Loader from '../../components/loaders/Loader.jsx';
import { useTheme } from '../../hooks/useTheme.js';
import { portalService } from '../../services/portalService.js';
import { emailRules, trimmedMinLengthRule } from '../../utils/validators.js';

function AdminSettingsPage() {
  const { theme, setTheme } = useTheme();
  const [settingsId, setSettingsId] = useState('setting-1');
  const [isLoading, setIsLoading] = useState(true);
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
      siteName: 'CareerConnect',
      tagline: 'Connecting Indian Talent with Opportunities',
      supportEmail: 'support@careerconnect.in',
      supportPhone: '+91 80 4123 5678',
      defaultTheme: 'light',
      allowRegistrations: true,
    },
  });

  useEffect(() => {
    let active = true;
    portalService
      .getSettings()
      .then((data) => {
        if (!active || !data) return;
        setSettingsId(data.id || 'setting-1');
        reset({
          siteName: data.siteName || 'CareerConnect',
          tagline: data.tagline || 'Connecting Indian Talent with Opportunities',
          supportEmail: data.supportEmail || 'support@careerconnect.in',
          supportPhone: data.supportPhone || '+91 80 4123 5678',
          defaultTheme: data.defaultTheme || 'light',
          allowRegistrations: Boolean(data.allowRegistrations),
        });
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Failed to load portal settings.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reset]);

  const onSubmit = async (data) => {
    setIsSaving(true);
    setError('');
    try {
      await portalService.updateSettings(settingsId, {
        siteName: data.siteName.trim(),
        tagline: data.tagline.trim(),
        supportEmail: data.supportEmail.trim(),
        supportPhone: data.supportPhone.trim(),
        defaultTheme: data.defaultTheme,
        allowRegistrations: Boolean(data.allowRegistrations),
      });
      setToast({
        show: true,
        message: 'Portal settings updated successfully.',
        variant: 'success',
      });
    } catch (err) {
      setError(err.message || 'Unable to save portal settings.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="container-fluid px-0">
      <div className="cc-card p-4 mb-4">
        <h1 className="h3 fw-bold mb-1">Portal Settings</h1>
        <p className="cc-text-muted mb-0">
          Configure global portal branding, support channels, and registration controls.
        </p>
      </div>

      {error && <div className="alert alert-danger mb-4">{error}</div>}

      {isLoading ? (
        <Loader text="Loading portal configuration..." />
      ) : (
        <div className="row g-4">
          <div className="col-lg-8">
            <div className="cc-card p-4">
              <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <FormInput
                  id="settingSiteName"
                  label="Portal Name"
                  required
                  error={errors.siteName}
                  register={register('siteName', trimmedMinLengthRule(3, 'Portal name'))}
                />

                <FormInput
                  id="settingTagline"
                  label="Tagline"
                  required
                  error={errors.tagline}
                  register={register('tagline', trimmedMinLengthRule(5, 'Tagline'))}
                />

                <div className="row g-3">
                  <div className="col-md-6">
                    <FormInput
                      id="settingEmail"
                      label="Support Email"
                      type="email"
                      required
                      error={errors.supportEmail}
                      register={register('supportEmail', emailRules('Support email'))}
                    />
                  </div>
                  <div className="col-md-6">
                    <FormInput
                      id="settingPhone"
                      label="Support Phone"
                      required
                      error={errors.supportPhone}
                      register={register('supportPhone', trimmedMinLengthRule(7, 'Support phone'))}
                    />
                  </div>
                </div>

                <FormInput
                  id="settingDefaultTheme"
                  label="Default Portal Theme"
                  as="select"
                  options={[
                    { value: 'light', label: 'Light Mode' },
                    { value: 'dark', label: 'Dark Mode' },
                  ]}
                  register={register('defaultTheme')}
                />

                <div className="form-check form-switch mb-4">
                  <input
                    id="settingAllowReg"
                    type="checkbox"
                    className="form-check-input"
                    {...register('allowRegistrations')}
                  />
                  <label className="form-check-label" htmlFor="settingAllowReg">
                    Allow new candidate self-registrations
                  </label>
                </div>

                <button type="submit" className="btn btn-primary px-4" disabled={isSaving}>
                  {isSaving ? 'Saving Settings...' : 'Save Portal Settings'}
                </button>
              </form>
            </div>
          </div>

          <div className="col-lg-4">
            <div className="cc-card p-4">
              <h2 className="h5 fw-bold mb-3">Preview Theme</h2>
              <p className="small cc-text-muted mb-3">
                Switch your active session theme (<strong className="text-capitalize">{theme}</strong>):
              </p>
              <div className="d-flex align-items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTheme('light')}
                  className={`btn btn-sm ${
                    theme === 'light' ? 'btn-primary' : 'btn-outline-secondary'
                  }`}
                >
                  Light
                </button>
                <button
                  type="button"
                  onClick={() => setTheme('dark')}
                  className={`btn btn-sm ${
                    theme === 'dark' ? 'btn-primary' : 'btn-outline-secondary'
                  }`}
                >
                  Dark
                </button>
                <ThemeToggle />
              </div>
            </div>
          </div>
        </div>
      )}

      <Toast
        show={toast.show}
        message={toast.message}
        variant={toast.variant}
        onClose={() => setToast((prev) => ({ ...prev, show: false }))}
      />
    </div>
  );
}

export default AdminSettingsPage;
