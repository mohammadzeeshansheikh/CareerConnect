import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import StatCard from '../../components/cards/StatCard.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import SkeletonLoader from '../../components/loaders/SkeletonLoader.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { applicationService } from '../../services/applicationService.js';
import { categoryService } from '../../services/categoryService.js';
import { companyService } from '../../services/companyService.js';
import { jobService } from '../../services/jobService.js';
import { portalService } from '../../services/portalService.js';
import { userService } from '../../services/userService.js';

function AdminDashboardPage() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [categories, setCategories] = useState([]);
  const [applications, setApplications] = useState([]);
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([
      userService.getAll(),
      jobService.getAll(),
      companyService.getAll(),
      categoryService.getAll(),
      applicationService.getAll(),
      portalService.getMessages(),
    ])
      .then(([userList, jobList, compList, catList, appList, msgList]) => {
        if (!active) return;
        setUsers(userList);
        setJobs(jobList);
        setCompanies(compList);
        setCategories(catList);
        setApplications(appList);
        setMessages(msgList);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Failed to load portal analytics.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    const activeJobs = jobs.filter((j) => j.status === 'Active').length;
    const pendingApps = applications.filter((a) =>
      ['Pending', 'Under Review'].includes(a.status)
    ).length;
    const unreadMessages = messages.filter((m) => !m.read).length;

    return {
      totalUsers: users.length,
      totalJobs: jobs.length,
      totalCompanies: companies.length,
      totalApplications: applications.length,
      activeJobs,
      pendingApps,
      totalCategories: categories.length,
      unreadMessages,
    };
  }, [users, jobs, companies, categories, applications, messages]);

  const userMap = useMemo(() => {
    const map = {};
    users.forEach((item) => {
      map[item.id] = item;
    });
    return map;
  }, [users]);

  const jobMap = useMemo(() => {
    const map = {};
    jobs.forEach((item) => {
      map[item.id] = item;
    });
    return map;
  }, [jobs]);

  const recentApplications = useMemo(() => {
    return [...applications]
      .sort((a, b) => (b.appliedDate || '').localeCompare(a.appliedDate || ''))
      .slice(0, 5);
  }, [applications]);

  const latestUsers = useMemo(() => {
    return [...users]
      .sort((a, b) => (b.registrationDate || '').localeCompare(a.registrationDate || ''))
      .slice(0, 5);
  }, [users]);

  const categoryBreakdown = useMemo(() => {
    const total = Math.max(1, jobs.length);
    return categories
      .map((cat) => {
        const count = jobs.filter(
          (job) => job.categoryId === cat.id || job.category === cat.name
        ).length;
        return {
          ...cat,
          count,
          percent: Math.round((count / total) * 100),
        };
      })
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [categories, jobs]);

  return (
    <div className="container-fluid px-0">
      <div className="cc-card p-4 mb-4">
        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
          <div>
            <span className="badge rounded-pill cc-badge-soft-accent px-3 py-1 mb-2">
              Portal Analytics & Operations
            </span>
            <h1 className="h3 fw-bold mb-1">
              Welcome, {user?.fullName || 'Admin'}
            </h1>
            <p className="cc-text-muted mb-0">
              Monitor live candidate activity, open positions, employers, and incoming inquiries.
            </p>
          </div>
          <div className="d-flex flex-wrap gap-2">
            <Link to="/admin/jobs" className="btn btn-primary btn-sm px-3">
              <i className="bi bi-briefcase me-1"></i>
              Manage Jobs
            </Link>
            <Link to="/admin/applications" className="btn btn-outline-secondary btn-sm px-3">
              <i className="bi bi-file-earmark-check me-1"></i>
              Review Applications
            </Link>
          </div>
        </div>
      </div>

      {error && <div className="alert alert-danger mb-4">{error}</div>}

      {isLoading ? (
        <SkeletonLoader count={8} colClass="col-sm-6 col-xl-3" />
      ) : (
        <div className="row g-3 mb-4">
          <div className="col-sm-6 col-xl-3">
            <StatCard label="Total Users" value={stats.totalUsers} icon="bi-people" tone="primary" />
          </div>
          <div className="col-sm-6 col-xl-3">
            <StatCard label="Total Jobs" value={stats.totalJobs} icon="bi-briefcase" tone="accent" />
          </div>
          <div className="col-sm-6 col-xl-3">
            <StatCard label="Companies" value={stats.totalCompanies} icon="bi-buildings" tone="success" />
          </div>
          <div className="col-sm-6 col-xl-3">
            <StatCard label="Applications" value={stats.totalApplications} icon="bi-send-check" tone="warning" />
          </div>
          <div className="col-sm-6 col-xl-3">
            <StatCard label="Active Openings" value={stats.activeJobs} icon="bi-lightning-charge" tone="success" />
          </div>
          <div className="col-sm-6 col-xl-3">
            <StatCard label="Pending Review" value={stats.pendingApps} icon="bi-hourglass-split" tone="warning" />
          </div>
          <div className="col-sm-6 col-xl-3">
            <StatCard label="Categories" value={stats.totalCategories} icon="bi-tags" tone="primary" />
          </div>
          <div className="col-sm-6 col-xl-3">
            <StatCard label="Unread Messages" value={stats.unreadMessages} icon="bi-envelope-exclamation" tone="danger" />
          </div>
        </div>
      )}

      <div className="row g-4 mb-4">
        <div className="col-xl-7">
          <div className="cc-card p-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h2 className="h5 fw-bold mb-0">Recent Applications</h2>
              <Link to="/admin/applications" className="small fw-semibold text-decoration-none">
                View All <i className="bi bi-arrow-right"></i>
              </Link>
            </div>

            {recentApplications.length === 0 ? (
              <EmptyState
                icon="bi-file-earmark-x"
                title="No applications yet"
                description="Candidate submissions will show up here automatically."
              />
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Candidate</th>
                      <th>Role</th>
                      <th>Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentApplications.map((app) => (
                      <tr key={app.id}>
                        <td className="fw-semibold cc-text-strong">
                          {userMap[app.userId]?.fullName || 'Candidate'}
                        </td>
                        <td className="small cc-text-muted">
                          {jobMap[app.jobId]?.title || 'Role'}
                        </td>
                        <td className="small cc-text-muted">{app.appliedDate}</td>
                        <td>
                          <StatusBadge status={app.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <div className="col-xl-5">
          <div className="cc-card p-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h2 className="h5 fw-bold mb-0">Jobs by Category</h2>
              <Link to="/admin/categories" className="small fw-semibold text-decoration-none">
                Manage <i className="bi bi-arrow-right"></i>
              </Link>
            </div>

            {categoryBreakdown.length === 0 ? (
              <EmptyState
                icon="bi-tags"
                title="No categories configured"
                description="Add job categories to organize portal roles."
              />
            ) : (
              <div className="d-flex flex-column gap-3">
                {categoryBreakdown.map((cat) => (
                  <div key={cat.id}>
                    <div className="d-flex justify-content-between small mb-1">
                      <span className="fw-semibold cc-text-strong">{cat.name}</span>
                      <span className="cc-text-muted">{cat.count} roles</span>
                    </div>
                    <div className="progress" style={{ height: '8px' }}>
                      <div
                        className="progress-bar bg-primary"
                        style={{ width: `${Math.max(8, cat.percent)}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-xl-7">
          <div className="cc-card p-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h2 className="h5 fw-bold mb-0">Latest Registered Users</h2>
              <Link to="/admin/users" className="small fw-semibold text-decoration-none">
                Manage Users <i className="bi bi-arrow-right"></i>
              </Link>
            </div>
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {latestUsers.map((account) => (
                    <tr key={account.id}>
                      <td className="fw-semibold cc-text-strong">{account.fullName}</td>
                      <td className="small cc-text-muted">{account.email}</td>
                      <td>
                        <span className="badge cc-badge-soft-primary text-uppercase">
                          {account.role}
                        </span>
                      </td>
                      <td>
                        <StatusBadge status={account.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="col-xl-5">
          <div className="cc-card p-4 h-100">
            <h2 className="h5 fw-bold mb-3">Quick Administration</h2>
            <div className="row g-2">
              {[
                { to: '/admin/users', label: 'Users', icon: 'bi-people' },
                { to: '/admin/jobs', label: 'Jobs', icon: 'bi-briefcase' },
                { to: '/admin/companies', label: 'Companies', icon: 'bi-buildings' },
                { to: '/admin/categories', label: 'Categories', icon: 'bi-tags' },
                { to: '/admin/testimonials', label: 'Testimonials', icon: 'bi-chat-quote' },
                { to: '/admin/messages', label: 'Messages', icon: 'bi-envelope' },
                { to: '/admin/profile', label: 'Admin Profile', icon: 'bi-person-badge' },
                { to: '/admin/settings', label: 'Settings', icon: 'bi-sliders' },
              ].map((shortcut) => (
                <div className="col-6" key={shortcut.to}>
                  <Link
                    to={shortcut.to}
                    className="btn btn-outline-secondary w-100 text-start d-flex align-items-center gap-2 py-2"
                  >
                    <i className={`bi ${shortcut.icon} text-primary`}></i>
                    <span className="small fw-semibold">{shortcut.label}</span>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboardPage;
