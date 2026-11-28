import { Navigate, Outlet, useLocation } from 'react-router-dom';
import Loader from '../components/loaders/Loader.jsx';
import { useAuth } from '../hooks/useAuth.js';

function AdminRoute() {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <Loader text="Verifying admin access..." fullHeight />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
}

export default AdminRoute;
