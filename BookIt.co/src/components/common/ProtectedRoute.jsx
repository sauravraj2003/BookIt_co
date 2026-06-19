import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/lib/store';

/**
 * Route guard that checks authentication and role.
 * - Unauthenticated → /signin
 * - Wrong role → /unauthorized
 * - Merchant pending/rejected → /signin with state message
 *
 * @param {{ allowedRoles?: string[], children: React.ReactNode }} props
 */
export function ProtectedRoute({ children, allowedRoles }) {
  const { user } = useAuth();
  const location = useLocation();

  // Not signed in at all
  if (!user) {
    return <Navigate to="/signin" state={{ from: location }} replace />;
  }

  // Merchant pending — show sign-in page with message
  if (user.role === 'merchant_pending' || user.role === 'merchant_rejected') {
    return <Navigate to="/signin" state={{ from: location, pendingRole: user.role }} replace />;
  }

  // Role check
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
}
