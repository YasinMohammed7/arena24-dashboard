import api from "@/api/axios-config";

export interface UserSummary {
  id: number | string;
  name?: string;
  email?: string;
}

export interface RoleSummary {
  id: string | number;
  name: string;
  permissions: string[];
}

export async function getUsers(): Promise<UserSummary[]> {
  const res = await api.get("/api/users");
  const payload = res.data?.data ?? res.data;
  return payload as UserSummary[];
}

export async function getUserRoles(userId: number | string): Promise<RoleSummary[]> {
  const res = await api.get(`/api/roles/users/${userId}/roles`);
  const payload = res.data?.data ?? res.data;
  const roles: RoleSummary[] = (payload ?? []).map((assignment: any) => {
    const role = assignment?.role ?? assignment;
    const permissions: string[] = Array.isArray(role?.rolePermissions)
      ? role.rolePermissions.map((rp: any) => rp?.permission?.name).filter(Boolean)
      : [];
    return {
      id: role?.id ?? assignment?.roleId,
      name: role?.name ?? "",
      permissions,
    } as RoleSummary;
  });
  return roles;
}

export async function getAllRoles(): Promise<RoleSummary[]> {
  const res = await api.get("/api/roles/roles");
  const payload = res.data?.data ?? res.data;
  const roles: RoleSummary[] = (payload ?? []).map((role: any) => {
    const permissions: string[] = Array.isArray(role?.rolePermissions)
      ? role.rolePermissions.map((rp: any) => rp?.permission?.name).filter(Boolean)
      : [];
    return { id: role?.id, name: role?.name, permissions } as RoleSummary;
  });
  return roles;
}

export async function assignRole(payload: { userId: string | number; roleId: string }): Promise<void> {
  await api.post("/api/roles/assign-role", payload);
}

export async function unassignRole(params: { userId: string | number; roleId: string }): Promise<void> {
  const { userId, roleId } = params;
  await api.delete(`/api/roles/assign-role/${userId}/${roleId}`);
} 