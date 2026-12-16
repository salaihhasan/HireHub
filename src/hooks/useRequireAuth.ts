import { useEffect } from "react";
import { router } from "expo-router";
import { useAuth } from "../context/AuthContext";
import { getDashboardRoute, UserRole } from "../services/authService";

// Protects screens by requiring a logged-in user and optionally specific roles
export function useRequireAuth(allowedRoles?: UserRole[]) {
  const { user, profile, loading } = useAuth();

  const isRoleAllowed =
    !allowedRoles || (profile ? allowedRoles.includes(profile.role) : false);

  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (profile && allowedRoles && !allowedRoles.includes(profile.role)) {
      router.replace(getDashboardRoute(profile.role));
    }
  }, [loading, user, profile, allowedRoles]);

  return {
    user,
    profile,
    loading: loading || (Boolean(user) && !profile),
    isAuthorized: Boolean(user && profile && isRoleAllowed),
  };
}
