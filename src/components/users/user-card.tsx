import { useMemo, useState } from "react";
import {
  useUserRoles,
  useRoles,
  useAssignRole,
  useRemoveRole,
} from "@/api/queries/roles";
import PermissionsByCategory from "./permissions-by-category";

interface UserCardProps {
  userId: number | string;
  name: string;
  email: string;
  roles: string[];
  permissions: string[];
}

export default function UserCard({
  userId,
  name,
  email,
  roles,
  permissions,
}: UserCardProps) {
  const { data: userRoles } = useUserRoles(String(userId));
  const { data: allRoles } = useRoles();
  const assignRoleMutation = useAssignRole();
  const unassignRoleMutation = useRemoveRole();
  const [selectedRole, setSelectedRole] = useState<string>("");

  const canAssign = useMemo(() => {
    return (allRoles ?? []).some(
      (role) => role.name === "PLATFORM_ROOT" || role.name === "BUSINESS_OWNER"
    );
  }, [allRoles]);

  const canUnassign = useMemo(() => {
    return (allRoles ?? []).some((role) => role.name === "BUSINESS_OWNER");
  }, [allRoles]);

  const handleAssignRole = async () => {
    await assignRoleMutation.mutateAsync({
      userId: String(userId),
      roleId: selectedRole,
    });
    setSelectedRole("");
  };

  const handleRemoveRole = async (roleId: string, roleName: string) => {
    if (!window.confirm(`Ștergi rolul ${roleName} pentru ${name}?`)) return;
    await unassignRoleMutation.mutateAsync({
      userId: String(userId),
      roleId,
    });
  };

  return (
    <div className="p-4 rounded-lg border border-border">
      <div className="text-lg font-semibold">{name}</div>
      {email && <div className="text-sm text-foreground/70">{email}</div>}

      <div className="mt-2">
        <div className="text-sm font-medium">Roluri</div>
        {roles.length === 0 ? (
          <span className="text-sm text-muted-foreground">Fără roluri</span>
        ) : (
          <div className="flex flex-wrap gap-2 mt-1">
            {roles.map((role) => (
              <span
                key={role}
                className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20"
              >
                {role}
              </span>
            ))}
          </div>
        )}

        <div className="text-sm font-medium mt-3">Permisiuni</div>
        {permissions.length === 0 ? (
          <span className="text-sm text-muted-foreground">Fără permisiuni</span>
        ) : (
          <PermissionsByCategory permissions={permissions} />
        )}

        {canUnassign && userRoles && userRoles.length > 0 && (
          <div className="mt-3 pt-3 border-t border-border">
            <div className="text-sm font-medium">Gestionare roluri</div>
            <div className="space-y-2 mt-2">
              {userRoles.map((ua) => (
                <div
                  key={ua.roleId}
                  className="flex items-center justify-between gap-2 text-sm"
                >
                  <span>{ua.role.name}</span>
                  <button
                    className="text-xs px-2 py-1 rounded border border-border hover:bg-rose-500/10 text-rose-600"
                    onClick={() => handleRemoveRole(ua.roleId, ua.role.name)}
                    disabled={unassignRoleMutation.isPending}
                  >
                    {unassignRoleMutation.isPending ? "..." : "Șterge rol"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {canAssign && (
        <div className="mt-4 border-t border-border pt-3">
          <div className="text-sm font-medium mb-2">Asignează rol</div>
          <div className="flex items-center gap-2">
            <select
              className="border border-border rounded px-2 py-1 text-sm bg-background"
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
            >
              <option value="">Selectează rol</option>
              {(allRoles ?? []).map((role, index) => (
                <option
                  key={role?.id ?? `all-role-${index}`}
                  value={String(role?.id ?? index)}
                >
                  {role?.name ?? `Rol #${index + 1}`}
                </option>
              ))}
            </select>
            <button
              className="text-xs px-2 py-1 rounded border border-border hover:bg-accent"
              disabled={!selectedRole || assignRoleMutation.isPending}
              onClick={handleAssignRole}
            >
              {assignRoleMutation.isPending ? "Se asignează..." : "Asignează"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
