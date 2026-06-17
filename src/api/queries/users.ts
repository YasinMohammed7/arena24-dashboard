import { useMutation, useQuery } from "@tanstack/react-query";
import { QUERY_KEYS } from "@/api/query-keys";
import { assignRole, getAllRoles, getUsers, getUserRoles, unassignRole } from "@/api/services/users";
import type { RoleSummary, UserSummary } from "@/api/services/users";
import { queryClient } from "@/lib/query-client";

export function useUsers() {
  return useQuery<UserSummary[]>({
    queryKey: [QUERY_KEYS.GET_USERS],
    queryFn: getUsers,
  });
}

export function useUserRoles(userId: number | string | null | undefined) {
  return useQuery<RoleSummary[]>({
    queryKey: [QUERY_KEYS.GET_USER_ROLES, userId],
    queryFn: () => getUserRoles(userId as number | string),
    enabled: !!userId,
  });
}

export function useAllRoles() {
  return useQuery<RoleSummary[]>({
    queryKey: [QUERY_KEYS.GET_ALL_ROLES],
    queryFn: getAllRoles,
  });
}

export function useAssignRole() {
  return useMutation({
    mutationFn: assignRole,
    onSuccess: (_data, variables) => {
      const { userId } = variables;
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_USER_ROLES, userId] });
    },
  });
}

export function useUnassignRole() {
  return useMutation({
    mutationFn: unassignRole,
    onSuccess: (_data, variables) => {
      const { userId } = variables;
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_USER_ROLES, userId] });
    },
  });
} 