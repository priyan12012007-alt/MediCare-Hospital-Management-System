import { Navigate, useLocation } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext';

/**
 * Strictly guards Admin-only routes.
 * Requires a verified JWT session and role === 'ADMIN'.
 * Patients and unauthenticated visitors are redirected to /admin/login.
 */
const AdminProtectedRoute = ({ children }) => {
  const { isAdminAuthenticated, adminUser, adminLoading } = useAdminAuth();
  const location = useLocation();

  if (adminLoading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.75rem',
          background: 'var(--bg-page)',
          color: 'var(--text-muted)',
        }}
      >
        <div className="spinner" />
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600 }}>
          <ShieldCheck size={18} color="#0f172a" />
          <span>Verifying administrator session...</span>
        </div>
      </div>
    );
  }

  if (!isAdminAuthenticated || adminUser?.role !== 'ADMIN') {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  return children;
};

export default AdminProtectedRoute;
