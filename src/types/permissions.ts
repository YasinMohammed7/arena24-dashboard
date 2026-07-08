export interface Permission {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePermissionData {
  name: string;
}

export interface AssignPermissionData {
  roleId: string;
  permissionId: string;
}

export interface AssignUserPermissionData {
  userId: string;
  permissionId: string;
  assignedBy?: string;
}
