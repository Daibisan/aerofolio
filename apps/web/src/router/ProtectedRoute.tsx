import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import type { UserRole } from '../types/aerofolio';
import { useApp } from '../context/AppContext';

interface ProtectedRouteProps {
  allowedRole: Exclude<UserRole, null>;
  children: ReactNode;
}

export function ProtectedRoute({
  allowedRole,
  children,
}: ProtectedRouteProps) {
  const { currentRole } = useApp();

  if (!currentRole) {
    return <Navigate to="/" replace />;
  }

  if (currentRole !== allowedRole) {
    return (
      <Navigate
        to={currentRole === 'admin' ? '/admin/dashboard' : '/student/dashboard'}
        replace
      />
    );
  }

  return <>{children}</>;
}