import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import JobCard from '../../components/cards/JobCard.jsx';
import StatCard from '../../components/cards/StatCard.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import SkeletonLoader from '../../components/loaders/SkeletonLoader.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { applicationService } from '../../services/applicationService.js';
import { jobService } from '../../services/jobService.js';
import { portalService } from '../../services/portalService.js';
import { STORAGE_KEYS } from '../../utils/constants.js';

function calculateProfileCompletion(user) {
  if (!user) return 0;
  const checks = [
    Boolean(user.fullName?.trim()),
    Boolean(user.email?.trim()),
    Boolean(user.phone?.trim()),
    Boolean(user.location?.trim()),
    Boolean(user.headline?.trim()),
    Boolean(user.summary?.trim()),
    Array.isArray(user.skills) && user.skills.length > 0,
    Boolean(user.education?.trim()),
    Boolean(user.experience?.trim()),
    Boolean(user.resumeName?.trim()),
  ];
  const completed = checks.filter(Boolean).length;
  return Math.round((completed / checks.length) * 100);
}

function readRecentlyViewedIds() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.RECENTLY_VIEWED);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function UserDashboardPage() {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [savedJobsCount, setSavedJobsCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const [recentIds] = useState(() => readRecentlyViewedIds());

  useEffect(() => {
    if (!user?.id) return undefined;
    let active = true;

    Promise.all([
      applicationService.getByUser(user.id),
      jobService.getAll(),
      portalService.getNotifications(user.id),
      applicationService.getSavedJobs(user.id),
    ])
      .then(([appList, jobList, notifList, savedList]) => {
        if (!active) return;
        setApplications(appList);
        setJobs(jobList.filter((item) => item.status !== 'Inactive'));
        setNotifications(notifList);
        setSavedJobsCount(savedList.length);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Failed to load dashboard data.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user?.id]);

  const profileCompletion = useMemo(() => calculateProfileCompletion(user), [user]);

  const stats = useMemo(() => {
    const total = applications.length;
    const pending = applications.filter((a) =>
      ['Pending', 'Under Review', 'Shortlisted', 'Interview Scheduled'].includes(a.status)
    ).length;
    const accepted = applications.filter((a) => a.status === 'Accepted').length;
    const rejected = applications.filter((a) => a.status === 'Rejected').length;
    return { total, pending, accepted, rejected };
  }, [applications]);

  const jobMap = useMemo(() => {
    const map = {};
    jobs.forEach((job) => {
      map[job.id] = job;
    });
    return map;
  }, [jobs]);

  const recommendedJobs = useMemo(() => {
    const userSkills = (user?.skills || []).map((s) => s.toLowerCase());
    if (userSkills.length === 0) {
      return jobs.slice(0, 4);
    }
    const scored = jobs.map((job) => {
      const jobSkills = (job.skills || []).map((s) => s.toLowerCase());
      const matches = jobSkills.filter((skill) =>
        userSkills.some((uSkill) => skill.includes(uSkill) || uSkill.includes(skill))
      ).length;
      return { job, score: matches + (job.featured ? 1 : 0) };
    });
    return scored
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
      .map((entry) => entry.job);
  }, [jobs, user?.skills]);

  const recentlyViewedJobs = useMemo(() => {
    return recentIds.map((id) => jobMap[id]).filter(Boolean).slice(0, 3);
  }, [recentIds, jobMap]);

  const recentActivity = useMemo(() => {
    const appItems = applications.map((app) => ({
      id: `act-${app.id}`,
      date: app.appliedDate,
      title: `Applied to ${jobMap[app.jobId]?.title || 'Role'}`,
      subtitle: jobMap[app.jobId]?.companyName || 'Employer',
      status: app.status,
      icon: 'bi-send-check',
      link: '/user/applications',
    }));

    const notifItems = notifications.map((n) => ({
      id: `act-${n.id}`,
      date: n.createdAt,
      title: n.title,
      subtitle: n.message,
      status: n.read ? 'Active' : 'Pending',
      badgeLabel: n.read ? 'Read' : 'New',
      icon: 'bi-bell',
      link: '/user/notifications',
    }));

    return [...appItems, ...notifItems]
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
      .slice(0, 5);
  }, [applications, notifications, jobMap]);

  return (
    <div className="container-fluid px-0">
      {/* Welcome Banner & Profile Completion */}
      <div className="cc-card p-4 mb-4">
        <div className="row align-items-center g-4">
          <div className="col-lg-7">
            <span className="badge rounded-pill cc-badge-soft-primary px-3 py-1 mb-2">
              Candidate Dashboard
            </span>
            <h1 className="h3 fw-bold mb-1">
              Welcome back, {user?.fullName || 'Candidate'}!
            </h1>
            <p className="cc-text-muted mb-3">
              {user?.headline || 'Track your applications, explore matching roles, and keep your profile updated.'}
            </p>
            <div className="d-flex flex-wrap gap-2">
              <Link to="/user/browse-jobs" className="btn btn-primary btn-sm px-3">
                <i className="bi bi-search me-1"></i>
                Browse Jobs
              </Link>
              <Link to="/user/profile" className="btn btn-outline-secondary btn-sm px-3">
                <i className="bi bi-person-badge me-1"></i>
                Update Profile
              </Link>
              <Link to="/user/tracker" className="btn btn-outline-secondary btn-sm px-3">
                <i className="bi bi-kanban me-1"></i>
                Application Tracker
              </Link>
              <Link to="/user/saved-jobs" className="btn btn-outline-secondary btn-sm px-3">
                <i className="bi bi-bookmark-heart me-1"></i>
                Saved Jobs ({savedJobsCount})
              </Link>
            </div>
          </div>

          <div className="col-lg-5">
            <div className="p-3 rounded-3 border" style={{ backgroundColor: 'var(--cc-bg-subtle)' }}>
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="small fw-semibold cc-text-strong">Profile Completion</span>
                <span className="small fw-bold text-primary">{profileCompletion}%</span>
              </div>
              <div className="progress mb-2" style={{ height: '10px' }} role="progressbar" aria-valuenow={profileCompletion} aria-valuemin="0" aria-valuemax="100">
                <div
                  className="progress-bar bg-primary"
                  style={{ width: `${profileCompletion}%` }}
                ></div>
              </div>
              <p className="small cc-text-muted mb-0">
                {profileCompletion === 100
                  ? 'Your profile is 100% complete and ready for top recruiters.'
                  : 'Complete your skills, summary, and resume to boost recruiter visibility.'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {error && <div className="alert alert-danger mb-4">{error}</div>}

      {/* Stats Grid */}
      {isLoading ? (
        <SkeletonLoader count={4} colClass="col-sm-6 col-xl-3" />
      ) : (
        <div className="row g-3 mb-4">
          <div className="col-sm-6 col-xl-3">
            <StatCard
              label="Total Applications"
              value={stats.total}
              icon="bi-file-earmark-text"
              tone="primary"
            />
          </div>
          <div className="col-sm-6 col-xl-3">
            <StatCard
              label="In Review / Pending"
              value={stats.pending}
              icon="bi-hourglass-split"
              tone="warning"
            />
          </div>
          <div className="col-sm-6 col-xl-3">
            <StatCard
              label="Accepted Offers"
              value={stats.accepted}
              icon="bi-check-circle"
              tone="success"
            />
          </div>
          <div className="col-sm-6 col-xl-3">
            <StatCard
              label="Rejected"
              value={stats.rejected}
              icon="bi-x-circle"
              tone="danger"
            />
          </div>
        </div>
      )}

      {/* Recommended Jobs & Recent Activity */}
      <div className="row g-4 mb-4">
        <div className="col-xl-8">
          <div className="d-flex align-items-center justify-content-between mb-3">
            <h2 className="h5 fw-bold mb-0">Recommended Jobs for You</h2>
            <Link to="/user/browse-jobs" className="small fw-semibold text-decoration-none">
              View All <i className="bi bi-arrow-right"></i>
            </Link>
          </div>

          {isLoading ? (
            <SkeletonLoader count={4} colClass="col-md-6" />
          ) : recommendedJobs.length === 0 ? (
            <EmptyState
              icon="bi-briefcase"
              title="No recommendations available"
              description="Explore the job board to discover active opportunities."
              actionLabel="Browse Jobs"
              actionTo="/user/browse-jobs"
            />
          ) : (
            <div className="row g-3">
              {recommendedJobs.map((job) => (
                <div className="col-md-6" key={job.id}>
                  <JobCard job={job} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="col-xl-4">
          <div className="d-flex align-items-center justify-content-between mb-3">
            <h2 className="h5 fw-bold mb-0">Recent Activity</h2>
            <Link to="/user/applications" className="small fw-semibold text-decoration-none">
              Applications
            </Link>
          </div>

          <div className="cc-card p-3">
            {isLoading ? (
              <p className="small cc-text-muted mb-0 p-2">Loading activity...</p>
            ) : recentActivity.length === 0 ? (
              <EmptyState
                icon="bi-activity"
                title="No recent activity"
                description="Your applications and notifications will appear here."
              />
            ) : (
              <div className="d-flex flex-column gap-3">
                {recentActivity.map((item) => (
                  <Link
                    key={item.id}
                    to={item.link}
                    className="p-2 rounded-3 border text-decoration-none d-flex align-items-start gap-2"
                    style={{ backgroundColor: 'var(--cc-bg-subtle)' }}
                  >
                    <span className="cc-icon-box cc-badge-soft-primary flex-shrink-0" style={{ width: '36px', height: '36px', fontSize: '0.95rem' }}>
                      <i className={`bi ${item.icon}`}></i>
                    </span>
                    <div className="min-w-0 flex-grow-1">
                      <div className="small fw-semibold cc-text-strong text-truncate">
                        {item.title}
                      </div>
                      <div className="small cc-text-muted text-truncate">{item.subtitle}</div>
                      <div className="d-flex align-items-center justify-content-between gap-2 mt-1">
                        <span className="small cc-text-muted">{item.date}</span>
                        {item.badgeLabel ? (
                          <span className="badge cc-badge-soft-accent">{item.badgeLabel}</span>
                        ) : (
                          <StatusBadge status={item.status} />
                        )}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recently Viewed Jobs */}
      <div className="mb-2">
        <div className="d-flex align-items-center justify-content-between mb-3">
          <h2 className="h5 fw-bold mb-0">Recently Viewed Jobs</h2>
          <Link to="/jobs" className="small fw-semibold text-decoration-none">
            Public Job Board
          </Link>
        </div>

        {isLoading ? (
          <SkeletonLoader count={3} colClass="col-md-4" />
        ) : recentlyViewedJobs.length === 0 ? (
          <EmptyState
            icon="bi-clock-history"
            title="No recently viewed jobs yet"
            description="Open any job posting to keep track of roles you want to revisit."
            actionLabel="Explore Roles"
            actionTo="/user/browse-jobs"
          />
        ) : (
          <div className="row g-3">
            {recentlyViewedJobs.map((job) => (
              <div className="col-md-4" key={job.id}>
                <JobCard job={job} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default UserDashboardPage;
