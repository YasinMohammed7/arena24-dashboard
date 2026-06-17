import { useMemo } from "react";
import { useAuth } from "@/context/auth-context";
import { useUserRoles } from "@/api/queries/users";

export function usePermissions() {
  const { user } = useAuth();
  const userId = user?.id;
  const { data: roles, isLoading } = useUserRoles(userId as string | number);

  const permissionsSet = useMemo(() => {
    const set = new Set<string>();
    for (const r of roles ?? []) {
      for (const p of r.permissions ?? []) {
        if (p) set.add(p);
      }
    }
    return set;
  }, [roles]);

  const has = (perm: string) => permissionsSet.has(perm) || permissionsSet.has(perm.replace(/:.+$/, ':any'));

  return { loading: isLoading, permissions: permissionsSet, has };
} 