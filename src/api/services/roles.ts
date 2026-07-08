import api from "@/api/axios-config";
import { CustomApiError } from "@/types/auth";
import type {
  Role,
  CreateRoleData,
  AssignRoleData,
  UserRoleAssignment,
} from "@/types/roles";
import { AxiosError } from "axios";

export async function createRole(data: CreateRoleData): Promise<Role> {
  try {
    const response = await api.post("/api/roles", data);
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to create role";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 400:
          message = "Datele introduse pentru rol sunt invalide.";
          break;
        case 409:
          message = "Un rol cu acest nume există deja.";
          break;
        default:
          message =
            "A apărut o eroare la crearea rolului. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Create role failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function getRoles(): Promise<Role[]> {
  try {
    const response = await api.get("/api/roles");
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      const message: string =
        error.response?.data?.message || "Failed to fetch roles";
      const statusCode: number = error.response?.status || 0;
      const errorType = error.response?.data?.error || "Get roles failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function getRoleById(id: string): Promise<Role> {
  try {
    const response = await api.get(`/api/roles/${id}`);
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to fetch role";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 404:
          message = "Rolul nu a fost găsit.";
          break;
        default:
          message =
            "A apărut o eroare la obținerea rolului. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Get role failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function deleteRole(id: string): Promise<void> {
  try {
    await api.delete(`/api/roles/${id}`);
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to delete role";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 404:
          message = "Rolul nu a fost găsit.";
          break;
        case 409:
          message =
            "Nu se poate șterge rolul deoarece are utilizatori asignați.";
          break;
        default:
          message =
            "A apărut o eroare la ștergerea rolului. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Delete role failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function assignRole(data: AssignRoleData): Promise<void> {
  try {
    await api.post("/api/roles/assign-role", data);
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to assign role";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 400:
          message = "Datele de asignare sunt invalide.";
          break;
        case 404:
          message = "Utilizatorul sau rolul nu a fost găsit.";
          break;
        case 409:
          message = "Utilizatorul are deja acest rol asignat.";
          break;
        default:
          message =
            "A apărut o eroare la asignarea rolului. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Assign role failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function removeRole(
  userId: string,
  roleId: string
): Promise<void> {
  try {
    await api.delete(`/api/roles/assign-role/${userId}/${roleId}`);
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to remove role";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 404:
          message = "Atribuirea rolului nu a fost găsită.";
          break;
        default:
          message =
            "A apărut o eroare la eliminarea rolului. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Remove role failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function getUserRoles(
  userId: string
): Promise<UserRoleAssignment[]> {
  try {
    const response = await api.get(`/api/roles/users/${userId}/roles`);
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      const message: string =
        error.response?.data?.message || "Failed to fetch user roles";
      const statusCode: number = error.response?.status || 0;
      const errorType = error.response?.data?.error || "Get user roles failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}
