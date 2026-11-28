import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import AdminLayout from '../layouts/AdminLayout.jsx';
import PublicLayout from '../layouts/PublicLayout.jsx';
import UserLayout from '../layouts/UserLayout.jsx';
import AdminDashboardPage from '../pages/admin/AdminDashboardPage.jsx';
import AdminProfilePage from '../pages/admin/AdminProfilePage.jsx';
import AdminSettingsPage from '../pages/admin/AdminSettingsPage.jsx';
import ManageApplicationsPage from '../pages/admin/ManageApplicationsPage.jsx';
import ManageCategoriesPage from '../pages/admin/ManageCategoriesPage.jsx';
import ManageCompaniesPage from '../pages/admin/ManageCompaniesPage.jsx';
import ManageJobsPage from '../pages/admin/ManageJobsPage.jsx';
import ManageMessagesPage from '../pages/admin/ManageMessagesPage.jsx';
import ManageTestimonialsPage from '../pages/admin/ManageTestimonialsPage.jsx';
import ManageUsersPage from '../pages/admin/ManageUsersPage.jsx';
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage.jsx';
import LoginPage from '../pages/auth/LoginPage.jsx';
import RegisterPage from '../pages/auth/RegisterPage.jsx';
import NotFoundPage from '../pages/errors/NotFoundPage.jsx';
import UnauthorizedPage from '../pages/errors/UnauthorizedPage.jsx';
import AboutPage from '../pages/public/AboutPage.jsx';
import CompaniesPage from '../pages/public/CompaniesPage.jsx';
import CompanyDetailsPage from '../pages/public/CompanyDetailsPage.jsx';
import ContactPage from '../pages/public/ContactPage.jsx';
import HomePage from '../pages/public/HomePage.jsx';
import JobDetailsPage from '../pages/public/JobDetailsPage.jsx';
import JobsPage from '../pages/public/JobsPage.jsx';
import ApplicationTrackerPage from '../pages/user/ApplicationTrackerPage.jsx';
import BrowseJobsUserPage from '../pages/user/BrowseJobsUserPage.jsx';
import ChangePasswordPage from '../pages/user/ChangePasswordPage.jsx';
import MyApplicationsPage from '../pages/user/MyApplicationsPage.jsx';
import MyProfilePage from '../pages/user/MyProfilePage.jsx';
import NotificationsPage from '../pages/user/NotificationsPage.jsx';
import SavedJobsPage from '../pages/user/SavedJobsPage.jsx';
import UserDashboardPage from '../pages/user/UserDashboardPage.jsx';
import UserSettingsPage from '../pages/user/UserSettingsPage.jsx';
import { ROLES } from '../utils/constants.js';
import AdminRoute from './AdminRoute.jsx';
import ProtectedRoute from './ProtectedRoute.jsx';

function GuestOnlyRoute({ children }) {
  const { isAuthenticated, isAdmin } = useAuth();
  if (isAuthenticated) {
    return <Navigate to={isAdmin ? '/admin/dashboard' : '/user/dashboard'} replace />;
  }
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/jobs" element={<JobsPage />} />
        <Route path="/jobs/:id" element={<JobDetailsPage />} />
        <Route path="/companies" element={<CompaniesPage />} />
        <Route path="/companies/:id" element={<CompanyDetailsPage />} />
        <Route path="/contact" element={<ContactPage />} />

        <Route
          path="/login"
          element={
            <GuestOnlyRoute>
              <LoginPage />
            </GuestOnlyRoute>
          }
        />
        <Route
          path="/register"
          element={
            <GuestOnlyRoute>
              <RegisterPage />
            </GuestOnlyRoute>
          }
        />
        <Route
          path="/forgot-password"
          element={
            <GuestOnlyRoute>
              <ForgotPasswordPage />
            </GuestOnlyRoute>
          }
        />

        <Route path="/unauthorized" element={<UnauthorizedPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {/* Protected User Dashboard Routes */}
      <Route element={<ProtectedRoute allowedRoles={[ROLES.USER]} />}>
        <Route path="/user" element={<UserLayout />}>
          <Route index element={<Navigate to="/user/dashboard" replace />} />
          <Route path="dashboard" element={<UserDashboardPage />} />
          <Route path="browse-jobs" element={<BrowseJobsUserPage />} />
          <Route path="applications" element={<MyApplicationsPage />} />
          <Route path="tracker" element={<ApplicationTrackerPage />} />
          <Route path="saved-jobs" element={<SavedJobsPage />} />
          <Route path="profile" element={<MyProfilePage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="change-password" element={<ChangePasswordPage />} />
          <Route path="settings" element={<UserSettingsPage />} />
        </Route>
      </Route>

      {/* Protected Admin Dashboard Routes */}
      <Route element={<AdminRoute />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboardPage />} />
          <Route path="users" element={<ManageUsersPage />} />
          <Route path="jobs" element={<ManageJobsPage />} />
          <Route path="companies" element={<ManageCompaniesPage />} />
          <Route path="categories" element={<ManageCategoriesPage />} />
          <Route path="applications" element={<ManageApplicationsPage />} />
          <Route path="testimonials" element={<ManageTestimonialsPage />} />
          <Route path="messages" element={<ManageMessagesPage />} />
          <Route path="profile" element={<AdminProfilePage />} />
          <Route path="settings" element={<AdminSettingsPage />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default AppRoutes;
