import { useQuery, useMutation } from "@tanstack/react-query";
import { QUERY_KEYS } from "@/api/query-keys";
import {
  getRoles,
  getRoleById,
  createRole,
  deleteRole,
  assignRole,
  removeRole,
  getUserRoles,
} from "@/api/services/roles";
import type {
  Role,
  CreateRoleData,
  AssignRoleData,
  UserRoleAssignment,
} from "@/types/roles";
import { queryClient } from "@/lib/query-client";
import { showErrorToast } from "@/lib/toast-utils";
import { toast } from "sonner";

export function useRoles() {
  return useQuery<Role[]>({
    queryKey: [QUERY_KEYS.GET_ALL_ROLES],
    queryFn: getRoles,
  });
}

export function useRoleById(id: string | undefined) {
  return useQuery<Role>({
    queryKey: [QUERY_KEYS.GET_ROLE_BY_ID, id],
    queryFn: () => getRoleById(id!),
    enabled: !!id,
  });
}

export function useUserRoles(userId: string | undefined) {
  return useQuery<UserRoleAssignment[]>({
    queryKey: [QUERY_KEYS.GET_USER_ROLES, userId],
    queryFn: () => getUserRoles(userId!),
    enabled: !!userId,
  });
}

export function useCreateRole() {
  return useMutation({
    mutationFn: async (data: CreateRoleData) => createRole(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_ALL_ROLES] });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut crea rolul.");
    },
  });
}

export function useDeleteRole() {
  return useMutation({
    mutationFn: async (id: string) => deleteRole(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_ALL_ROLES] });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut șterge rolul.");
    },
  });
}

export function useAssignRole() {
  return useMutation({
    mutationFn: async (data: AssignRoleData) => assignRole(data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.GET_USER_ROLES, variables.userId],
      });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_ALL_ROLES] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_USERS] });
      toast.success("Rolul a fost asignat cu succes!");
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut asigna rolul.");
    },
  });
}

export function useRemoveRole() {
  return useMutation({
    mutationFn: async ({
      userId,
      roleId,
    }: {
      userId: string;
      roleId: string;
    }) => removeRole(userId, roleId),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.GET_USER_ROLES, variables.userId],
      });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_ALL_ROLES] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_USERS] });
      toast.success("Rolul a fost eliminat cu succes!");
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut elimina rolul.");
    },
  });
}
