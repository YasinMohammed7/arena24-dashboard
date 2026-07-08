import { useMutation, useQuery } from "@tanstack/react-query";
import { QUERY_KEYS } from "@/api/query-keys";
import {
  getUsers,
  getUserById,
  updateMe,
  deleteMe,
  updateUser,
  deleteUser,
  activateUser,
  deactivateUser,
  softDeleteUser,
  restoreUser,
} from "@/api/services/users";
import type { UpdateUserData } from "@/api/services/users";
import type { TUser } from "@/schemas/user";
import { queryClient } from "@/lib/query-client";
import { showErrorToast } from "@/lib/toast-utils";

export function useUsers() {
  return useQuery<TUser[]>({
    queryKey: [QUERY_KEYS.GET_USERS],
    queryFn: getUsers,
  });
}

export function useUserById(id: string | undefined) {
  return useQuery<TUser>({
    queryKey: [QUERY_KEYS.GET_USER_BY_ID, id],
    queryFn: () => getUserById(id!),
    enabled: !!id,
  });
}

export function useUpdateMe() {
  return useMutation({
    mutationFn: async (data: UpdateUserData) => updateMe(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_USERS] });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut actualiza profilul.");
    },
  });
}

export function useDeleteMe() {
  return useMutation({
    mutationFn: async () => deleteMe(),
    onSuccess: () => {
      queryClient.clear();
    },
  });
}

export function useUpdateUser() {
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateUserData }) =>
      updateUser(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_USERS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_USER_BY_ID] });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut actualiza utilizatorul.");
    },
  });
}

export function useDeleteUser() {
  return useMutation({
    mutationFn: async (id: string) => deleteUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_USERS] });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut șterge utilizatorul.");
    },
  });
}

export function useActivateUser() {
  return useMutation({
    mutationFn: async (id: string) => activateUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_USERS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_USER_BY_ID] });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut activa utilizatorul.");
    },
  });
}

export function useDeactivateUser() {
  return useMutation({
    mutationFn: async (id: string) => deactivateUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_USERS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_USER_BY_ID] });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut dezactiva utilizatorul.");
    },
  });
}

export function useSoftDeleteUser() {
  return useMutation({
    mutationFn: async (id: string) => softDeleteUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_USERS] });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut șterge utilizatorul.");
    },
  });
}

export function useRestoreUser() {
  return useMutation({
    mutationFn: async (id: string) => restoreUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_USERS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_USER_BY_ID] });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut restaura utilizatorul.");
    },
  });
}
