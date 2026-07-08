import api from "@/api/axios-config";
import {
  type AuthResponse,
  CustomApiError,
  type VerificationCodeResponse,
} from "@/types/auth";
import type { TRegisterRequest, TResetPasswordRequest } from "@/schemas/auth";
import { AxiosError } from "axios";

export async function register(
  credentials: TRegisterRequest
): Promise<AuthResponse> {
  try {
    const response = await api.post("/api/auth/register", credentials);
    return {
      status: response.status,
      message: response.data.message,
      data: response.data.data,
    };
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Registration failed";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 400:
          message =
            "Datele introduse sunt invalide. Vă rugăm să verificați informațiile.";
          break;
        case 409:
          message = "Un cont cu acest email sau număr de telefon există deja.";
          break;
        case 500:
          message =
            "Eroare de server. Vă rugăm să încercați din nou mai târziu.";
          break;
        default:
          message = "A apărut o eroare. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Registration failed";
      const details = error.response?.data;

      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function sendVerificationEmail(
  contact: string
): Promise<AuthResponse<VerificationCodeResponse>> {
  try {
    const response = await api.post("/api/auth/send-verification", { contact });
    return {
      status: response.status,
      message: response.data.message,
      data: response.data.data,
    };
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to send verification email";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 400:
          message =
            "Adresa de email introdusă este invalidă. Vă rugăm să verificați adresa.";
          break;
        case 404:
          message = "Adresa de email nu a fost găsită în sistem.";
          break;
        case 429:
          message =
            "Prea multe încercări. Vă rugăm să așteptați înainte de a încerca din nou.";
          break;
        case 500:
          message =
            "Eroare de server. Vă rugăm să încercați din nou mai târziu.";
          break;
        default:
          message =
            "A apărut o eroare la trimiterea codului prin email. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType =
        error.response?.data?.error || "Send verification failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function verifyCode(
  contact: string,
  code: string
): Promise<AuthResponse> {
  try {
    const response = await api.post("/api/auth/verify-code", { contact, code });
    return {
      status: response.status,
      message: response.data.message,
      data: response.data.data,
    };
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to verify code";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 400:
          message =
            "Codul introdus este invalid. Vă rugăm să verificați și să încercați din nou.";
          break;
        case 404:
          message = "Codul de verificare nu a fost găsit sau a expirat.";
          break;
        case 429:
          message =
            "Prea multe încercări. Vă rugăm să așteptați înainte de a încerca din nou.";
          break;
        case 500:
          message =
            "Eroare de server. Vă rugăm să încercați din nou mai târziu.";
          break;
        default:
          message =
            "A apărut o eroare la verificarea codului. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Verify code failed";
      const details = error.response?.data;

      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function login(credentials: {
  email: string;
  password: string;
}): Promise<AuthResponse & { access_token?: string; refresh_token?: string }> {
  try {
    const response = await api.post("/api/auth/login", credentials);
    return {
      status: response.status,
      message: response.data.message,
      data: response.data.data,
      access_token: response.data.access_token,
      refresh_token: response.data.refresh_token,
    };
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string = error.response?.data?.message || "Login failed";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 400:
          message = "Email-ul sau parola sunt incorecte.";
          break;
        case 401:
          message =
            "Credențiale invalide. Vă rugăm să verificați email-ul și parola.";
          break;
        case 404:
          message = "Contul nu a fost găsit.";
          break;
        case 500:
          message =
            "Eroare de server. Vă rugăm să încercați din nou mai târziu.";
          break;
        default:
          message =
            "A apărut o eroare la autentificare. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Login failed";
      const details = error.response?.data;

      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function refreshToken(
  refreshToken: string
): Promise<{ access_token: string; refresh_token: string }> {
  try {
    const response = await api.post("/api/auth/refresh-token", {
      refreshToken,
    });
    return {
      access_token: response.data.access_token,
      refresh_token: response.data.refresh_token,
    };
  } catch (error) {
    if (error instanceof AxiosError) {
      const statusCode: number = error.response?.status || 0;
      let message: string =
        error.response?.data?.message || "Refresh token failed";
      switch (statusCode) {
        case 400:
          message = "Refresh token invalid.";
          break;
        case 401:
          message = "Refresh token expirat sau invalid.";
          break;
        case 500:
          message = "Eroare de server la reîmprospătarea token-ului.";
          break;
        default:
          message = "A apărut o eroare la reîmprospătarea token-ului.";
          break;
      }
      const errorType = error.response?.data?.error || "Refresh token failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function logout(refreshToken: string): Promise<AuthResponse> {
  try {
    const response = await api.post("/api/auth/logout", { refreshToken });
    return {
      status: response.status,
      message: response.data?.message ?? "Logged out",
      data: response.data?.data,
    };
  } catch (error) {
    if (error instanceof AxiosError) {
      const statusCode: number = error.response?.status || 0;
      let message: string = error.response?.data?.message || "Logout failed";
      switch (statusCode) {
        case 400:
          message = "Solicitare de logout invalidă.";
          break;
        case 401:
          message = "Sesiune invalidă sau deja deconectat.";
          break;
        case 500:
          message = "Eroare de server la delogare.";
          break;
        default:
          message = "A apărut o eroare la delogare.";
          break;
      }
      const errorType = error.response?.data?.error || "Logout failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function resetPassword(
  credentials: TResetPasswordRequest
): Promise<AuthResponse> {
  try {
    const response = await api.post("/api/auth/reset-password", credentials);
    return {
      status: response.status,
      message: response.data.message,
      data: response.data.data,
    };
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Reset password failed";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 400:
          message = "Token invalid sau expirat.";
          break;
        case 401:
          message = "Token expirat sau invalid.";
          break;
        case 500:
          message = "Eroare de server la resetarea parolei.";
          break;
        default:
          message = "A apărut o eroare la resetarea parolei.";
          break;
      }
      const errorType = error.response?.data?.error || "Reset password failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function forgotPassword(
  email: string
): Promise<{ message: string }> {
  try {
    const response = await api.post("/api/auth/forgot-password", { email });
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to send reset link";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 400:
          message = "Email-ul introdus este invalid.";
          break;
        default:
          message =
            "A apărut o eroare la trimiterea link-ului de resetare. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Forgot password failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}
