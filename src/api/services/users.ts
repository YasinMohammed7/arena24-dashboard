import api from "@/api/axios-config";
import { CustomApiError } from "@/types/auth";
import type { TUser } from "@/schemas/user";
import { AxiosError } from "axios";

export interface UpdateUserData {
  name?: string;
  email?: string;
  phone?: string;
  password?: string;
  imageUrl?: string;
  picture?: File;
}

export async function getUsers(): Promise<TUser[]> {
  try {
    const response = await api.get("/api/users");
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      const message: string =
        error.response?.data?.message || "Failed to fetch users";
      const statusCode: number = error.response?.status || 0;
      const errorType = error.response?.data?.error || "Get users failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function getUserById(
  id: string,
  includeDeleted?: boolean
): Promise<TUser> {
  try {
    const response = await api.get(`/api/users/${id}`, {
      params: { includeDeleted },
    });
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to fetch user";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 404:
          message = "Utilizatorul nu a fost găsit.";
          break;
        default:
          message =
            "A apărut o eroare la obținerea utilizatorului. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Get user failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function updateMe(data: UpdateUserData): Promise<TUser> {
  try {
    const formData = new FormData();
    if (data.name) formData.append("name", data.name);
    if (data.email) formData.append("email", data.email);
    if (data.phone) formData.append("phone", data.phone);
    if (data.password) formData.append("password", data.password);
    if (data.imageUrl) formData.append("imageUrl", data.imageUrl);
    if (data.picture) formData.append("picture", data.picture);

    const response = await api.patch("/api/users", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to update profile";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 400:
          message = "Datele introduse sunt invalide.";
          break;
        case 404:
          message = "Utilizatorul nu a fost găsit.";
          break;
        default:
          message =
            "A apărut o eroare la actualizarea profilului. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Update me failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function deleteMe(): Promise<void> {
  try {
    await api.delete("/api/users");
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to delete account";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 404:
          message = "Utilizatorul nu a fost găsit.";
          break;
        default:
          message =
            "A apărut o eroare la ștergerea contului. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Delete me failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function updateUser(
  id: string,
  data: UpdateUserData
): Promise<TUser> {
  try {
    const formData = new FormData();
    if (data.name) formData.append("name", data.name);
    if (data.email) formData.append("email", data.email);
    if (data.phone) formData.append("phone", data.phone);
    if (data.password) formData.append("password", data.password);
    if (data.imageUrl) formData.append("imageUrl", data.imageUrl);
    if (data.picture) formData.append("picture", data.picture);

    const response = await api.patch(`/api/users/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to update user";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 400:
          message = "Datele introduse sunt invalide.";
          break;
        case 403:
          message = "Nu aveți permisiunea de a actualiza acest utilizator.";
          break;
        case 404:
          message = "Utilizatorul nu a fost găsit.";
          break;
        default:
          message =
            "A apărut o eroare la actualizarea utilizatorului. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Update user failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function deleteUser(id: string): Promise<void> {
  try {
    await api.delete(`/api/users/${id}`);
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to delete user";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 403:
          message = "Nu aveți permisiunea de a șterge acest utilizator.";
          break;
        case 404:
          message = "Utilizatorul nu a fost găsit.";
          break;
        default:
          message =
            "A apărut o eroare la ștergerea utilizatorului. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Delete user failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function activateUser(id: string): Promise<TUser> {
  try {
    const response = await api.patch(`/api/users/${id}/activate`);
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to activate user";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 400:
          message = "Utilizatorul este deja activ.";
          break;
        case 403:
          message = "Nu aveți permisiunea de a activa utilizatori.";
          break;
        case 404:
          message = "Utilizatorul nu a fost găsit.";
          break;
        default:
          message =
            "A apărut o eroare la activarea utilizatorului. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Activate user failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function deactivateUser(id: string): Promise<TUser> {
  try {
    const response = await api.patch(`/api/users/${id}/deactivate`);
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to deactivate user";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 400:
          message = "Utilizatorul este deja inactiv.";
          break;
        case 403:
          message = "Nu aveți permisiunea de a dezactiva utilizatori.";
          break;
        case 404:
          message = "Utilizatorul nu a fost găsit.";
          break;
        default:
          message =
            "A apărut o eroare la dezactivarea utilizatorului. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Deactivate user failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function softDeleteUser(id: string): Promise<void> {
  try {
    await api.delete(`/api/users/${id}/soft`);
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to soft-delete user";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 400:
          message = "Utilizatorul este deja șters.";
          break;
        case 403:
          message = "Nu aveți permisiunea de a șterge acest utilizator.";
          break;
        case 404:
          message = "Utilizatorul nu a fost găsit.";
          break;
        default:
          message =
            "A apărut o eroare la ștergerea utilizatorului. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType =
        error.response?.data?.error || "Soft-delete user failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function restoreUser(id: string): Promise<TUser> {
  try {
    const response = await api.patch(`/api/users/${id}/restore`);
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to restore user";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 400:
          message = "Utilizatorul nu este șters.";
          break;
        case 403:
          message = "Nu aveți permisiunea de a restaura acest utilizator.";
          break;
        case 404:
          message = "Utilizatorul nu a fost găsit.";
          break;
        default:
          message =
            "A apărut o eroare la restaurarea utilizatorului. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Restore user failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}
