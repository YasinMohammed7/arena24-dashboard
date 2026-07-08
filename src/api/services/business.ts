import api from "@/api/axios-config";
import { CustomApiError } from "@/types/auth";
import type {
  Business,
  CreateBusinessData,
  UpdateBusinessData,
  BusinessStats,
  PaginatedBusinesses,
} from "@/types/business";
import { AxiosError } from "axios";

export async function createBusiness(
  data: CreateBusinessData
): Promise<Business> {
  try {
    const response = await api.post("/api/business", data);
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to create business";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 400:
          message = "Datele introduse sunt invalide.";
          break;
        case 409:
          message = "O afacere cu acest nume există deja.";
          break;
        default:
          message =
            "A apărut o eroare la crearea afacerii. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Create business failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function getBusinesses(
  page?: number,
  limit?: number
): Promise<PaginatedBusinesses> {
  try {
    const response = await api.get("/api/business", {
      params: { page, limit },
    });
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      const message: string =
        error.response?.data?.message || "Failed to fetch businesses";
      const statusCode: number = error.response?.status || 0;
      const errorType = error.response?.data?.error || "Get businesses failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function getMyBusinesses(): Promise<Business[]> {
  try {
    const response = await api.get("/api/business/my-businesses");
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      const message: string =
        error.response?.data?.message || "Failed to fetch your businesses";
      const statusCode: number = error.response?.status || 0;
      const errorType =
        error.response?.data?.error || "Get my businesses failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function getBusinessById(id: number): Promise<Business> {
  try {
    const response = await api.get(`/api/business/${id}`);
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to fetch business";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 404:
          message = "Afacerea nu a fost găsită.";
          break;
        default:
          message =
            "A apărut o eroare la obținerea afacerii. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Get business failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function updateBusiness(
  id: number,
  data: UpdateBusinessData
): Promise<Business> {
  try {
    const response = await api.patch(`/api/business/${id}`, data);
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to update business";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 400:
          message = "Datele introduse sunt invalide.";
          break;
        case 404:
          message = "Afacerea nu a fost găsită.";
          break;
        case 409:
          message = "O afacere cu acest nume există deja.";
          break;
        default:
          message =
            "A apărut o eroare la actualizarea afacerii. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Update business failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function deleteBusiness(id: number): Promise<void> {
  try {
    await api.delete(`/api/business/${id}`);
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to delete business";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 404:
          message = "Afacerea nu a fost găsită.";
          break;
        default:
          message =
            "A apărut o eroare la ștergerea afacerii. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Delete business failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function getBusinessStats(id: number): Promise<BusinessStats> {
  try {
    const response = await api.get(`/api/business/${id}/stats`);
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to fetch business stats";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 404:
          message = "Afacerea nu a fost găsită.";
          break;
        default:
          message =
            "A apărut o eroare la obținerea statisticilor. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType =
        error.response?.data?.error || "Get business stats failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}
