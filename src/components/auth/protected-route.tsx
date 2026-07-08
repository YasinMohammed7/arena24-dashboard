import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/use-auth";
import { useUserById } from "@/api/queries/users";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated, loading, user } = useAuth();
  const location = useLocation();
  const { data: userData, isLoading: userLoading } = useUserById(
    user?.id ? String(user.id) : undefined
  );

  if (loading || userLoading) {
    return (
      <div className="min-h-screen bg-zinc-800 flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Check roles from GET /api/users/{id} which returns roles: string[]
  const roleNames = userData?.roles ?? [];
  const onlyClientUser =
    roleNames.length > 0 && roleNames.every((name) => name === "CLIENT_USER");
  const hasNoRoles = roleNames.length === 0;
  if (onlyClientUser || hasNoRoles) {
    return <Navigate to="/no-access" replace />;
  }

  return <>{children}</>;
};
