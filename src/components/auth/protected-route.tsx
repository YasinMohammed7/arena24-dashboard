import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/auth-context';
import { useUserRoles } from '@/api/queries/users';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated, loading, user } = useAuth();
  const location = useLocation();
  const { data: roles, isLoading: rolesLoading } = useUserRoles(user?.id as string | number);

  if (loading || rolesLoading) {
    // You can show a loading spinner here
    return (
      <div className="min-h-screen bg-zinc-800 flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    // Redirect to login page with the current location as return path
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Dacă userul are doar rolul CLIENT_USER (sau nu are roluri), blocăm accesul în dashboard
  const roleNames = (roles ?? []).map(r => r.name);
  const onlyClientUser = roleNames.length > 0 && roleNames.every(n => n === 'CLIENT_USER');
  const hasNoRoles = roleNames.length === 0; // fallback conservator
  if (onlyClientUser || hasNoRoles) {
    return <Navigate to="/no-access" replace />;
  }

  return <>{children}</>;
}; 