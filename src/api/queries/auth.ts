import { useMutation } from "@tanstack/react-query";
import { queryClient } from "../../lib/query-client";
import {
  register,
  login,
  logout,
  resetPassword,
  forgotPassword,
  sendVerificationEmail,
  verifyCode,
  refreshToken,
} from "../services/auth";
import type { TRegisterRequest, TResetPasswordRequest } from "@/schemas/auth";
import type { TLogin } from "@/schemas/auth";
import { tokenStorage } from "@/utils/auth";
import { showErrorToast } from "@/lib/toast-utils";

export function useRegisterUser() {
  return useMutation({
    mutationFn: async (credentials: TRegisterRequest) => register(credentials),
    onSuccess: () => {
      queryClient.invalidateQueries();
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut crea contul.");
    },
  });
}

export function useLoginUser() {
  return useMutation({
    mutationFn: async (credentials: TLogin) => login(credentials),
    onSuccess: () => {
      queryClient.invalidateQueries();
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut efectua autentificarea.");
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
        } catch (error) {
          console.error("Logout failed:", error);
        }
      }
      tokenStorage.clearAuth();
    },
    onSuccess: () => {
      queryClient.clear();
    },
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: async (credentials: TResetPasswordRequest) =>
      resetPassword(credentials),
    onSuccess: () => {
      queryClient.invalidateQueries();
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut reseta parola.");
    },
  });
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: async (email: string) => forgotPassword(email),
    onSuccess: () => {
      queryClient.invalidateQueries();
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut trimite email-ul de resetare.");
    },
  });
}

export function useSendVerificationEmail() {
  return useMutation({
    mutationFn: async (contact: string) => sendVerificationEmail(contact),
    onSuccess: () => {
      queryClient.invalidateQueries();
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut trimite codul de verificare.");
    },
  });
}

export function useVerifyCode() {
  return useMutation({
    mutationFn: async ({ contact, code }: { contact: string; code: string }) =>
      verifyCode(contact, code),
    onSuccess: () => {
      queryClient.invalidateQueries();
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut verifica codul.");
    },
  });
}

export function useRefreshToken() {
  return useMutation({
    mutationFn: async (refreshTokenValue: string) =>
      refreshToken(refreshTokenValue),
  });
}
