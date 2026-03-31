
import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const AdminRoute = ({ children }) => {
  const { currentUser, isAdmin, loading } = useContext(AuthContext);

  if (loading) {
    // Show loading state while checking auth
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-pulse text-2xl">Loading...</div>
      </div>
    );
  }

  if (!currentUser || !isAdmin()) {
    // Redirect to login if not authenticated or not an admin
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default AdminRoute;
