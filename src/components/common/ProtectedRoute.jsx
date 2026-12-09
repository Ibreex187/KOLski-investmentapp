import { useSelector } from 'react-redux';
import { Navigate, Outlet } from 'react-router-dom';
import PageSkeleton from './PageSkeleton';

function ProtectedRoute({ children }) {
  const { token, refreshToken, loading, user } = useSelector((state) => state.auth);

  // Only while the first user load is in flight. A later refresh (Profile reloads the user)
  // must not unmount the page, or the page remounts, refetches and loops.
  if (loading && !user) {
    return <PageSkeleton variant="dashboard" />;
  }

  if (!token && !refreshToken) {
    return <Navigate to="/login" replace />;
  }

  return children ?? <Outlet />;
}

export default ProtectedRoute;