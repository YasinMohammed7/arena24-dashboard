export interface RolePermissionEntry {
  roleId: string;
  permissionId: string;
  permission: {
    id: string;
    name: string;
  };
}

export interface Role {
  id: string;
  name: string;
  rolePermissions: RolePermissionEntry[];
}

export interface CreateRoleData {
  name: string;
}

export interface AssignRoleData {
  userId: string;
  roleId: string;
}

export interface UserRoleAssignment {
  userId: string;
  roleId: string;
  role: Role;
}
