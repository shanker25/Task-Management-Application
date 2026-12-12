import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function PublicOnlyRoute() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="page-center">
        <div className="spinner" aria-label="Checking session" />
      </div>
    );
  }

  if (user) {
    return <Navigate to="/tasks" replace />;
  }

  return <Outlet />;
}
