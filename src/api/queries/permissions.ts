import { useQuery, useMutation } from "@tanstack/react-query";
import { QUERY_KEYS } from "@/api/query-keys";
import {
  getPermissions,
  createPermission,
  assignPermissionToRole,
  removePermissionFromRole,
  assignPermissionToUser,
  removePermissionFromUser,
  getUserDirectPermissions,
  getUserPermissions,
} from "@/api/services/permissions";
import type {
  Permission,
  CreatePermissionData,
  AssignPermissionData,
  AssignUserPermissionData,
} from "@/types/permissions";
import { queryClient } from "@/lib/query-client";
import { showErrorToast } from "@/lib/toast-utils";

export function usePermissions() {
  return useQuery<Permission[]>({
    queryKey: [QUERY_KEYS.GET_PERMISSIONS],
    queryFn: getPermissions,
  });
}

export function useUserPermissions(userId: string | undefined) {
  return useQuery<Permission[]>({
    queryKey: [QUERY_KEYS.GET_USER_PERMISSIONS, userId],
    queryFn: () => getUserPermissions(userId!),
    enabled: !!userId,
  });
}

export function useUserDirectPermissions(userId: string | undefined) {
  return useQuery<Permission[]>({
    queryKey: [QUERY_KEYS.GET_USER_DIRECT_PERMISSIONS, userId],
    queryFn: () => getUserDirectPermissions(userId!),
    enabled: !!userId,
  });
}

export function useCreatePermission() {
  return useMutation({
    mutationFn: async (data: CreatePermissionData) => createPermission(data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.GET_PERMISSIONS],
      });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut crea permisiunea.");
    },
  });
}

export function useAssignPermissionToRole() {
  return useMutation({
    mutationFn: async (data: AssignPermissionData) =>
      assignPermissionToRole(data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.GET_PERMISSIONS],
      });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut asigna permisiunea rolului.");
    },
  });
}

export function useRemovePermissionFromRole() {
  return useMutation({
    mutationFn: async ({
      roleId,
      permissionId,
    }: {
      roleId: string;
      permissionId: string;
    }) => removePermissionFromRole(roleId, permissionId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.GET_PERMISSIONS],
      });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut elimina permisiunea.");
    },
  });
}

export function useAssignPermissionToUser() {
  return useMutation({
    mutationFn: async (data: AssignUserPermissionData) =>
      assignPermissionToUser(data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.GET_USER_DIRECT_PERMISSIONS, variables.userId],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.GET_USER_PERMISSIONS, variables.userId],
      });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut asigna permisiunea utilizatorului.");
    },
  });
}

export function useRemovePermissionFromUser() {
  return useMutation({
    mutationFn: async ({
      userId,
      permissionId,
    }: {
      userId: string;
      permissionId: string;
    }) => removePermissionFromUser(userId, permissionId),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.GET_USER_DIRECT_PERMISSIONS, variables.userId],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.GET_USER_PERMISSIONS, variables.userId],
      });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut elimina permisiunea utilizatorului.");
    },
  });
}
