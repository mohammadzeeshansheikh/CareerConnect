import { useState } from 'react';
import ThemeToggle from '../../components/common/ThemeToggle.jsx';
import Toast from '../../components/common/Toast.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useTheme } from '../../hooks/useTheme.js';
import { userService } from '../../services/userService.js';

function UserSettingsPage() {
  const { user, updateCurrentUser } = useAuth();
  const { theme, setTheme } = useTheme();

  const [preferences, setPreferences] = useState(() => ({
    emailJobAlerts: user?.preferences?.emailJobAlerts ?? true,
    applicationUpdates: user?.preferences?.applicationUpdates ?? true,
    weeklyDigest: user?.preferences?.weeklyDigest ?? false,
  }));

  const [privacy, setPrivacy] = useState(() => ({
    profileVisible: user?.privacy?.profileVisible ?? true,
    showResumeToEmployers: user?.privacy?.showResumeToEmployers ?? true,
    allowRecruiterMessages: user?.privacy?.allowRecruiterMessages ?? true,
  }));

  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '', variant: 'success' });

  const handleSaveSettings = async (event) => {
    event.preventDefault();
    if (!user?.id) return;
    setIsSaving(true);
    try {
      const updated = await userService.patch(user.id, {
        preferences,
        privacy,
      });
      updateCurrentUser(updated);
      setToast({
        show: true,
        message: 'Account preferences and privacy settings saved.',
        variant: 'success',
      });
    } catch (err) {
      setToast({
        show: true,
        message: err.message || 'Unable to save settings.',
        variant: 'danger',
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="container-fluid px-0">
      <div className="cc-card p-4 mb-4">
        <h1 className="h3 fw-bold mb-1">Account Settings</h1>
        <p className="cc-text-muted mb-0">
          Manage your appearance theme, notification channels, and recruiter visibility.
        </p>
      </div>

      <form onSubmit={handleSaveSettings}>
        <div className="row g-4">
          <div className="col-lg-6">
            <div className="cc-card p-4 h-100">
              <h2 className="h5 fw-bold mb-3">Account Summary</h2>
              <div className="d-flex flex-column gap-2 small mb-4">
                <div className="d-flex justify-content-between py-2 border-bottom">
                  <span className="cc-text-muted">Full Name</span>
                  <span className="fw-semibold cc-text-strong">{user?.fullName}</span>
                </div>
                <div className="d-flex justify-content-between py-2 border-bottom">
                  <span className="cc-text-muted">Email</span>
                  <span className="fw-semibold cc-text-strong">{user?.email}</span>
                </div>
                <div className="d-flex justify-content-between py-2 border-bottom">
                  <span className="cc-text-muted">Account Role</span>
                  <span className="badge cc-badge-soft-primary text-uppercase">{user?.role}</span>
                </div>
                <div className="d-flex justify-content-between py-2">
                  <span className="cc-text-muted">Member Since</span>
                  <span className="fw-semibold cc-text-strong">{user?.registrationDate || '2026'}</span>
                </div>
              </div>

              <h2 className="h5 fw-bold mb-3">Theme Preference</h2>
              <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 p-3 rounded-3 border" style={{ backgroundColor: 'var(--cc-bg-subtle)' }}>
                <div>
                  <div className="fw-semibold small cc-text-strong">Appearance Mode</div>
                  <div className="small cc-text-muted">
                    Current theme: <strong className="text-capitalize">{theme}</strong>
                  </div>
                </div>
                <div className="d-flex align-items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setTheme('light')}
                    className={`btn btn-sm ${
                      theme === 'light' ? 'btn-primary' : 'btn-outline-secondary'
                    }`}
                  >
                    <i className="bi bi-sun me-1"></i>
                    Light
                  </button>
                  <button
                    type="button"
                    onClick={() => setTheme('dark')}
                    className={`btn btn-sm ${
                      theme === 'dark' ? 'btn-primary' : 'btn-outline-secondary'
                    }`}
                  >
                    <i className="bi bi-moon-stars me-1"></i>
                    Dark
                  </button>
                  <ThemeToggle />
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-6">
            <div className="cc-card p-4 mb-4">
              <h2 className="h5 fw-bold mb-3">Notification Preferences</h2>
              <div className="form-check form-switch mb-3">
                <input
                  id="prefJobAlerts"
                  className="form-check-input"
                  type="checkbox"
                  checked={preferences.emailJobAlerts}
                  onChange={(e) =>
                    setPreferences((prev) => ({ ...prev, emailJobAlerts: e.target.checked }))
                  }
                />
                <label className="form-check-label" htmlFor="prefJobAlerts">
                  Recommended job and internship alerts
                </label>
              </div>
              <div className="form-check form-switch mb-3">
                <input
                  id="prefAppUpdates"
                  className="form-check-input"
                  type="checkbox"
                  checked={preferences.applicationUpdates}
                  onChange={(e) =>
                    setPreferences((prev) => ({
                      ...prev,
                      applicationUpdates: e.target.checked,
                    }))
                  }
                />
                <label className="form-check-label" htmlFor="prefAppUpdates">
                  Real-time application status updates
                </label>
              </div>
              <div className="form-check form-switch">
                <input
                  id="prefWeeklyDigest"
                  className="form-check-input"
                  type="checkbox"
                  checked={preferences.weeklyDigest}
                  onChange={(e) =>
                    setPreferences((prev) => ({ ...prev, weeklyDigest: e.target.checked }))
                  }
                />
                <label className="form-check-label" htmlFor="prefWeeklyDigest">
                  Weekly career digest and hiring insights
                </label>
              </div>
            </div>

            <div className="cc-card p-4">
              <h2 className="h5 fw-bold mb-3">Privacy & Visibility</h2>
              <div className="form-check form-switch mb-3">
                <input
                  id="privProfileVisible"
                  className="form-check-input"
                  type="checkbox"
                  checked={privacy.profileVisible}
                  onChange={(e) =>
                    setPrivacy((prev) => ({ ...prev, profileVisible: e.target.checked }))
                  }
                />
                <label className="form-check-label" htmlFor="privProfileVisible">
                  Make candidate profile visible to verified employers
                </label>
              </div>
              <div className="form-check form-switch mb-3">
                <input
                  id="privResumeVisible"
                  className="form-check-input"
                  type="checkbox"
                  checked={privacy.showResumeToEmployers}
                  onChange={(e) =>
                    setPrivacy((prev) => ({
                      ...prev,
                      showResumeToEmployers: e.target.checked,
                    }))
                  }
                />
                <label className="form-check-label" htmlFor="privResumeVisible">
                  Allow employers to view uploaded resume filename
                </label>
              </div>
              <div className="form-check form-switch mb-4">
                <input
                  id="privRecruiterMessages"
                  className="form-check-input"
                  type="checkbox"
                  checked={privacy.allowRecruiterMessages}
                  onChange={(e) =>
                    setPrivacy((prev) => ({
                      ...prev,
                      allowRecruiterMessages: e.target.checked,
                    }))
                  }
                />
                <label className="form-check-label" htmlFor="privRecruiterMessages">
                  Allow verified recruiters to contact me about roles
                </label>
              </div>

              <button type="submit" className="btn btn-primary px-4" disabled={isSaving}>
                {isSaving ? 'Saving Preferences...' : 'Save Settings'}
              </button>
            </div>
          </div>
        </div>
      </form>

      <Toast
        show={toast.show}
        message={toast.message}
        variant={toast.variant}
        onClose={() => setToast((prev) => ({ ...prev, show: false }))}
      />
    </div>
  );
}

export default UserSettingsPage;
