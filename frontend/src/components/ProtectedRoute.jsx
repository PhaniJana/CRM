import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { getDefaultPathForRole, getUserRole } from '../utils/auth';

const ProtectedRoute = ({ requiredRole = null }) => {
  const location = useLocation();
  const token = localStorage.getItem('crm_token');
  const role = getUserRole();

  if (!token) {
    return <Navigate to="/signin" replace state={{ from: location }} />;
  }

  if (requiredRole && role !== requiredRole) {
    return <Navigate to={getDefaultPathForRole(role)} replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
