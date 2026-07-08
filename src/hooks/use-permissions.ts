import { useMemo } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useUserRoles } from "@/api/queries/roles";

export function usePermissions() {
  const { user } = useAuth();
  const { data: roles, isLoading } = useUserRoles(
    user?.id ? String(user.id) : undefined
  );

  const permissionsSet = useMemo(() => {
    const set = new Set<string>();
    for (const r of roles ?? []) {
      for (const p of r.permissions ?? []) {
        if (p) set.add(p);
      }
    }
    return set;
  }, [roles]);

  const has = (perm: string) =>
    permissionsSet.has(perm) ||
    permissionsSet.has(perm.replace(/:.+$/, ":any"));

  return { loading: isLoading, permissions: permissionsSet, has };
}
