import { useUsers, useUserRoles } from "@/api/queries/users";
import { useAllRoles, useAssignRole } from "@/api/queries/users";
import { useUnassignRole } from "@/api/queries/users";
import { useMemo, useState } from "react";

export default function UsersPage() {
  const { data: users, isLoading, error } = useUsers();

  if (isLoading) return <div className="p-6">Se încarcă utilizatorii...</div>;
  if (error) return <div className="p-6 text-red-500">Eroare la încărcarea utilizatorilor.</div>;

  return (
    <div className="container mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-bold">Utilizatori</h1>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {(users ?? []).map((u) => (
          <UserCard key={u.id} userId={u.id} name={u.name ?? `User #${u.id}`} email={u.email ?? ''} />
        ))}
      </div>
    </div>
  );
}

function UserCard({ userId, name, email }: { userId: number | string; name: string; email: string }) {
  // const { user } = useAuth();
  const { data: roles, isLoading } = useUserRoles(userId);
  const { data: allRoles } = useAllRoles();
  const assignRoleMutation = useAssignRole();
  const unassignRoleMutation = useUnassignRole();
  const [selectedRole, setSelectedRole] = useState<string>("");

  const canAssign = useMemo(() => {
    const currentUserRolesPermissions = (allRoles ?? []).find(r => r.name === 'PLATFORM_ROOT') || (allRoles ?? []).find(r => r.name === 'BUSINESS_OWNER');
    return !!currentUserRolesPermissions;
  }, [allRoles]);

  const canUnassign = useMemo(() => {
    // conform cerinței: doar BUSINESS_OWNER
    const isBusinessOwner = (allRoles ?? []).some(r => r.name === 'BUSINESS_OWNER');
    return isBusinessOwner;
  }, [allRoles]);

  return (
    <div className="p-4 rounded-lg border border-border">
      <div className="text-lg font-semibold">{name}</div>
      {email && <div className="text-sm text-foreground/70">{email}</div>}
      <div className="mt-2">
        <div className="text-sm font-medium">Roluri</div>
        {isLoading ? (
          <div className="text-sm text-muted-foreground">Se încarcă...</div>
        ) : (
          <div className="space-y-3 mt-1">
            {(roles ?? []).length === 0 ? (
              <span className="text-sm text-muted-foreground">Fără roluri</span>
            ) : (
              (roles ?? []).map((r) => (
                <div key={r.id} className="border border-border rounded p-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-sm font-medium">{r.name}</div>
                    {canUnassign && (
                      <button
                        className="text-xs px-2 py-1 rounded border border-border hover:bg-rose-500/10 text-rose-600"
                        onClick={async ()=>{
                          if (!window.confirm(`Ștergi rolul ${r.name} pentru ${name}?`)) return;
                          try {
                            await unassignRoleMutation.mutateAsync({ userId, roleId: String(r.id) });
                          } catch (err: any) {
                            const msg = err?.response?.data?.message || err?.message || 'Nu s-a putut șterge rolul.';
                            window.alert(msg);
                          }
                        }}
                        disabled={unassignRoleMutation.isPending}
                        title="Dezasignează rol"
                      >
                        {unassignRoleMutation.isPending ? '...' : 'Șterge rol'}
                      </button>
                    )}
                  </div>
                  <PermissionsByCategory permissions={r.permissions} />
                </div>
              ))
            )}
          </div>
        )}
      </div>
      {canAssign && (
        <div className="mt-4 border-t border-border pt-3">
          <div className="text-sm font-medium mb-2">Asignează rol</div>
          <div className="flex items-center gap-2">
            <select className="border border-border rounded px-2 py-1 text-sm bg-background" value={selectedRole} onChange={(e)=> setSelectedRole(e.target.value)}>
              <option value="">Selectează rol</option>
              {(allRoles ?? []).map(r => (
                <option key={r.id} value={String(r.id)}>{r.name}</option>
              ))}
            </select>
            <button className="text-xs px-2 py-1 rounded border border-border hover:bg-accent" disabled={!selectedRole || assignRoleMutation.isPending} onClick={async ()=>{
              try {
                await assignRoleMutation.mutateAsync({ userId, roleId: selectedRole });
                setSelectedRole("");
              } catch (err: any) {
                const msg = err?.response?.data?.message || err?.message || 'Nu s-a putut asigna rolul.';
                window.alert(msg);
              }
            }}>{assignRoleMutation.isPending ? 'Se asignează...' : 'Asignează'}</button>
          </div>
        </div>
      )}
    </div>
  );
}

function PermissionsByCategory({ permissions }: { permissions: string[] }) {
  // Grupez permisiunile sub forma action:resource
  const grouped = (permissions || []).reduce((acc: Record<string, string[]>, p) => {
    const [actionRaw, resourceRaw] = (p || "").split(":");
    const action = (actionRaw || "other").toLowerCase();
    const resource = resourceRaw || p;
    acc[action] = acc[action] || [];
    if (!acc[action].includes(resource)) acc[action].push(resource);
    return acc;
  }, {});

  const order: Array<{ key: string; label: string; color: string }> = [
    { key: "read", label: "Read", color: "border-blue-500 bg-blue-500/10 text-blue-600" },
    { key: "create", label: "Create", color: "border-emerald-500 bg-emerald-500/10 text-emerald-600" },
    { key: "update", label: "Update", color: "border-amber-500 bg-amber-500/10 text-amber-700" },
    { key: "delete", label: "Delete", color: "border-rose-500 bg-rose-500/10 text-rose-600" },
  ];

  const others = Object.keys(grouped).filter((k) => !order.some((o) => o.key === k));

  if (!permissions?.length) {
    return <div className="text-xs text-muted-foreground mt-1">Fără permisiuni</div>;
  }

  return (
    <div className="mt-2 space-y-2">
      {order.map((o) =>
        (grouped[o.key]?.length ? (
          <div key={o.key}>
            <div className="text-xs font-semibold text-foreground/80 mb-1">{o.label}</div>
            <div className="flex flex-wrap gap-2">
              {grouped[o.key].map((res) => (
                <span key={o.key + res} className={`px-2 py-0.5 text-xs rounded border ${o.color}`}>
                  {res}
                </span>
              ))}
            </div>
          </div>
        ) : null)
      )}
      {others.map((k) => (
        <div key={k}>
          <div className="text-xs font-semibold text-foreground/80 mb-1">{k}</div>
          <div className="flex flex-wrap gap-2">
            {grouped[k].map((res) => (
              <span key={k + res} className="px-2 py-0.5 text-xs rounded border border-border bg-accent/20">
                {res}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
} 