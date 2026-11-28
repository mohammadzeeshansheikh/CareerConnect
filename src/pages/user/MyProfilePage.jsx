import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import Toast from '../../components/common/Toast.jsx';
import FormInput from '../../components/forms/FormInput.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { userService } from '../../services/userService.js';
import { emailRules, phoneRules, trimmedMinLengthRule } from '../../utils/validators.js';

function MyProfilePage() {
  const { user, updateCurrentUser } = useAuth();
  const [resumeName, setResumeName] = useState(user?.resumeName || '');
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
      skillsText: Array.isArray(user?.skills) ? user.skills.join(', ') : '',
      education: user?.education || '',
      experience: user?.experience || '',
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
          skillsText: Array.isArray(fresh.skills) ? fresh.skills.join(', ') : '',
          education: fresh.education || '',
          experience: fresh.experience || '',
        });
        setResumeName(fresh.resumeName || '');
      })
      .catch(() => {
        // Retain context defaults if offline refresh fails
      });
    return () => {
      active = false;
    };
  }, [user?.id, reset]);

  const initials = useMemo(() => {
    return (user?.fullName || 'CC')
      .split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  }, [user?.fullName]);

  const handleResumeSelect = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setResumeName(file.name);
    setToast({
      show: true,
      message: `Selected "${file.name}". Click Save Profile to apply changes.`,
      variant: 'info',
    });
  };

  const onSubmit = async (data) => {
    if (!user?.id) return;
    setIsSaving(true);
    setError('');
    try {
      const parsedSkills = data.skillsText
        .split(',')
        .map((skill) => skill.trim())
        .filter(Boolean);

      const updated = await userService.update(user.id, {
        fullName: data.fullName.trim(),
        email: data.email.trim().toLowerCase(),
        phone: data.phone.trim(),
        location: data.location.trim(),
        headline: data.headline.trim(),
        summary: data.summary.trim(),
        skills: parsedSkills,
        education: data.education.trim(),
        experience: data.experience.trim(),
        resumeName: resumeName.trim(),
      });

      updateCurrentUser(updated);
      setToast({
        show: true,
        message: 'Your candidate profile has been saved.',
        variant: 'success',
      });
    } catch (err) {
      setError(err.message || 'Unable to update profile.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="container-fluid px-0">
      <div className="cc-card p-4 mb-4">
        <div className="d-flex flex-column flex-sm-row align-items-sm-center gap-3">
          <div
            className="rounded-circle d-inline-flex align-items-center justify-content-center fw-bold text-white fs-3 flex-shrink-0"
            style={{ width: '72px', height: '72px', backgroundColor: 'var(--cc-primary)' }}
          >
            {initials}
          </div>
          <div className="flex-grow-1">
            <h1 className="h3 fw-bold mb-1">{user?.fullName || 'Candidate Profile'}</h1>
            <p className="cc-text-muted mb-1">{user?.headline || 'Job Seeker'}</p>
            <div className="d-flex flex-wrap gap-3 small cc-text-muted">
              <span>
                <i className="bi bi-envelope me-1"></i>
                {user?.email}
              </span>
              {user?.location && (
                <span>
                  <i className="bi bi-geo-alt me-1"></i>
                  {user.location}
                </span>
              )}
              <span>
                <i className="bi bi-calendar3 me-1"></i>
                Joined {user?.registrationDate || '2026'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {error && <div className="alert alert-danger mb-4">{error}</div>}

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="row g-4">
          <div className="col-lg-8">
            <div className="cc-card p-4 mb-4">
              <h2 className="h5 fw-bold mb-3">Personal & Contact Details</h2>
              <div className="row g-3">
                <div className="col-md-6">
                  <FormInput
                    id="profileFullName"
                    label="Full Name"
                    required
                    placeholder="Your full name"
                    error={errors.fullName}
                    register={register('fullName', trimmedMinLengthRule(3, 'Full name'))}
                  />
                </div>
                <div className="col-md-6">
                  <FormInput
                    id="profileEmail"
                    label="Email Address"
                    type="email"
                    required
                    placeholder="you@example.com"
                    error={errors.email}
                    register={register('email', emailRules())}
                  />
                </div>
                <div className="col-md-6">
                  <FormInput
                    id="profilePhone"
                    label="Phone Number"
                    type="tel"
                    required
                    placeholder="10-digit phone number"
                    error={errors.phone}
                    register={register('phone', phoneRules())}
                  />
                </div>
                <div className="col-md-6">
                  <FormInput
                    id="profileLocation"
                    label="Location"
                    required
                    placeholder="e.g., Bengaluru, Karnataka"
                    error={errors.location}
                    register={register('location', trimmedMinLengthRule(2, 'Location'))}
                  />
                </div>
                <div className="col-12">
                  <FormInput
                    id="profileHeadline"
                    label="Professional Headline"
                    required
                    placeholder="e.g., Frontend React Developer"
                    error={errors.headline}
                    register={register('headline', trimmedMinLengthRule(3, 'Headline'))}
                  />
                </div>
                <div className="col-12">
                  <FormInput
                    id="profileSummary"
                    label="Professional Summary"
                    as="textarea"
                    rows={4}
                    placeholder="Summarize your core strengths, projects, and career focus..."
                    error={errors.summary}
                    register={register('summary')}
                  />
                </div>
              </div>
            </div>

            <div className="cc-card p-4">
              <h2 className="h5 fw-bold mb-3">Qualifications & Skills</h2>
              <FormInput
                id="profileSkills"
                label="Skills (comma separated)"
                placeholder="React, JavaScript, Bootstrap 5, REST APIs"
                error={errors.skillsText}
                register={register('skillsText')}
              />
              <FormInput
                id="profileEducation"
                label="Education"
                placeholder="e.g., B.Tech Computer Science, NIT / IIT"
                error={errors.education}
                register={register('education')}
              />
              <FormInput
                id="profileExperience"
                label="Experience Summary"
                placeholder="e.g., 3 years building responsive SaaS applications"
                error={errors.experience}
                register={register('experience')}
              />
            </div>
          </div>

          <div className="col-lg-4">
            <div className="cc-card p-4 mb-4">
              <h2 className="h5 fw-bold mb-3">Resume / CV</h2>
              <div
                className="p-3 rounded-3 border text-center mb-3"
                style={{ backgroundColor: 'var(--cc-bg-subtle)' }}
              >
                <i className="bi bi-file-earmark-pdf fs-1 text-primary d-block mb-2"></i>
                {resumeName ? (
                  <>
                    <div className="fw-semibold small cc-text-strong text-break">{resumeName}</div>
                    <button
                      type="button"
                      className="btn btn-link btn-sm text-danger text-decoration-none mt-1 p-0"
                      onClick={() => setResumeName('')}
                    >
                      Remove Resume
                    </button>
                  </>
                ) : (
                  <div className="small cc-text-muted">No resume uploaded yet</div>
                )}
              </div>

              <label htmlFor="resumeUploadInput" className="form-label small fw-semibold">
                Upload PDF or DOCX
              </label>
              <input
                id="resumeUploadInput"
                type="file"
                accept=".pdf,.doc,.docx"
                className="form-control form-control-sm"
                onChange={handleResumeSelect}
              />
              <div className="form-text small">
                Accepted formats: .pdf, .doc, .docx (stored as file metadata in your profile).
              </div>
            </div>

            <div className="cc-card p-4">
              <h2 className="h6 fw-bold mb-2">Save Changes</h2>
              <p className="small cc-text-muted mb-3">
                Updates immediately sync with your applications and recruiter profile preview.
              </p>
              <button
                type="submit"
                className="btn btn-primary w-100"
                disabled={isSaving}
              >
                {isSaving ? 'Saving Profile...' : 'Save Profile'}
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

export default MyProfilePage;
