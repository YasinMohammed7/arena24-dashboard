import { useMutation, useQuery } from '@tanstack/react-query';
import { queryClient } from '../../lib/query-client';
import { register, login, logout, getMe, resetPassword } from '../services/auth';
import type { TRegisterRequest, TResetPasswordRequest } from '@/schemas/auth';
import type { TLogin } from '@/schemas/auth';
import { tokenStorage } from '@/utils/auth';
import type { TUser } from '@/schemas/user';

export function useRegisterUser() {
  return useMutation({
    mutationFn: async (credentials: TRegisterRequest) => register(credentials),
    onSuccess: () => {
      queryClient.invalidateQueries();
    },
  });
}

export function useLoginUser() {
  return useMutation({
    mutationFn: async (credentials: TLogin) => login(credentials),
    onSuccess: () => {
      queryClient.invalidateQueries();
    },
  });
}

export function useLogoutUser() {
  return useMutation({
    mutationFn: async () => {
      const rt = tokenStorage.getRefreshToken();
      if (rt) {
        try {
          await logout(rt);
        } catch (_) {
          // ignore errors on logout
        }
      }
      tokenStorage.clearAuth();
    },
    onSuccess: () => {
      queryClient.clear();
    },
  });
}

export function useGetMe() {
  return useQuery<TUser | null>({
    queryKey: ['me'],
    queryFn: async () => {
      try {
        return await getMe();
      } catch (e) {
        // bubble up to show login
        throw e;
      }
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: async (credentials: TResetPasswordRequest) => resetPassword(credentials),
    onSuccess: () => {
      queryClient.invalidateQueries();
    },
  });
}
