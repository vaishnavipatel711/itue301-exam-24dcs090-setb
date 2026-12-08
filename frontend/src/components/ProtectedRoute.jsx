
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Protects pages from users who are not logged in
function ProtectedRoute({ children, role }) {
  const { token, user } = useAuth();

  // If there is no login token, redirect to Login page
  if (!token) {
    return <Navigate to="/" replace />;
  }

  // If a specific role is required but user has another role
  if (role && user?.role !== role) {
    return <Navigate to="/my-appointments" replace />;
  }

  // If all checks pass, display the requested page
  return children;
}

export default ProtectedRoute;
