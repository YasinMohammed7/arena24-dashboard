import api from "@/api/axios-config";
import { CustomApiError } from "@/types/auth";
import type {
  Permission,
  CreatePermissionData,
  AssignPermissionData,
  AssignUserPermissionData,
} from "@/types/permissions";
import { AxiosError } from "axios";

export async function createPermission(
  data: CreatePermissionData
): Promise<Permission> {
  try {
    const response = await api.post("/api/permissions", data);
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to create permission";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 400:
          message = "Datele introduse pentru permisiune sunt invalide.";
          break;
        case 409:
          message = "O permisiune cu acest nume există deja.";
          break;
        default:
          message =
            "A apărut o eroare la crearea permisiunii. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType =
        error.response?.data?.error || "Create permission failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function getPermissions(): Promise<Permission[]> {
  try {
    const response = await api.get("/api/permissions");
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      const message: string =
        error.response?.data?.message || "Failed to fetch permissions";
      const statusCode: number = error.response?.status || 0;
      const errorType = error.response?.data?.error || "Get permissions failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function assignPermissionToRole(
  data: AssignPermissionData
): Promise<void> {
  try {
    await api.post("/api/permissions/assign-permission", data);
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to assign permission to role";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 400:
          message = "Datele de asignare sunt invalide.";
          break;
        case 404:
          message = "Rolul sau permisiunea nu a fost găsită.";
          break;
        case 409:
          message = "Rolul are deja această permisiune asignată.";
          break;
        default:
          message =
            "A apărut o eroare la asignarea permisiunii. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType =
        error.response?.data?.error || "Assign permission failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function removePermissionFromRole(
  roleId: string,
  permissionId: string
): Promise<void> {
  try {
    await api.delete(
      `/api/permissions/assign-permission/${roleId}/${permissionId}`
    );
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message ||
        "Failed to remove permission from role";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 404:
          message = "Atribuirea permisiunii nu a fost găsită.";
          break;
        default:
          message =
            "A apărut o eroare la eliminarea permisiunii. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType =
        error.response?.data?.error || "Remove permission failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function assignPermissionToUser(
  data: AssignUserPermissionData
): Promise<void> {
  try {
    await api.post("/api/permissions/assign-user-permission", data);
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to assign permission to user";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 400:
          message = "Datele de asignare sunt invalide.";
          break;
        case 404:
          message = "Utilizatorul sau permisiunea nu a fost găsită.";
          break;
        case 409:
          message = "Utilizatorul are deja această permisiune asignată.";
          break;
        default:
          message =
            "A apărut o eroare la asignarea permisiunii utilizatorului. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType =
        error.response?.data?.error || "Assign user permission failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function removePermissionFromUser(
  userId: string,
  permissionId: string
): Promise<void> {
  try {
    await api.delete(
      `/api/permissions/assign-user-permission/${userId}/${permissionId}`
    );
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message ||
        "Failed to remove permission from user";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 404:
          message = "Atribuirea permisiunii utilizatorului nu a fost găsită.";
          break;
        default:
          message =
            "A apărut o eroare la eliminarea permisiunii utilizatorului. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType =
        error.response?.data?.error || "Remove user permission failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function getUserDirectPermissions(
  userId: string
): Promise<Permission[]> {
  try {
    const response = await api.get(
      `/api/permissions/users/${userId}/direct-permissions`
    );
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      const message: string =
        error.response?.data?.message ||
        "Failed to fetch user direct permissions";
      const statusCode: number = error.response?.status || 0;
      const errorType =
        error.response?.data?.error || "Get user direct permissions failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function getUserPermissions(
  userId: string
): Promise<Permission[]> {
  try {
    const response = await api.get(
      `/api/permissions/users/${userId}/permissions`
    );
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      const message: string =
        error.response?.data?.message || "Failed to fetch user permissions";
      const statusCode: number = error.response?.status || 0;
      const errorType =
        error.response?.data?.error || "Get user permissions failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}
