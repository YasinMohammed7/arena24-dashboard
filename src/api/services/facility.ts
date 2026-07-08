import api from "@/api/axios-config";
import { CustomApiError } from "@/types/auth";
import type {
  Facility,
  CreateFacilityData,
  UpdateFacilityData,
} from "@/types/facility";
import { AxiosError } from "axios";

export async function createFacility(
  data: CreateFacilityData
): Promise<Facility> {
  try {
    const response = await api.post("/api/facility", data);
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to create facility";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 409:
          message = "O facilitate cu acest nume există deja.";
          break;
        default:
          message =
            "A apărut o eroare la crearea facilității. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Create facility failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function getFacilities(
  includeInactive?: boolean
): Promise<Facility[]> {
  try {
    const response = await api.get("/api/facility", {
      params: { includeInactive },
    });
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      const message: string =
        error.response?.data?.message || "Failed to fetch facilities";
      const statusCode: number = error.response?.status || 0;
      const errorType = error.response?.data?.error || "Get facilities failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function getFacilityById(id: number): Promise<Facility> {
  try {
    const response = await api.get(`/api/facility/${id}`);
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to fetch facility";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 404:
          message = "Facilitatea nu a fost găsită.";
          break;
        default:
          message =
            "A apărut o eroare la obținerea facilității. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Get facility failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function updateFacility(
  id: number,
  data: UpdateFacilityData
): Promise<Facility> {
  try {
    const response = await api.patch(`/api/facility/${id}`, data);
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to update facility";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 404:
          message = "Facilitatea nu a fost găsită.";
          break;
        case 409:
          message = "O facilitate cu acest nume există deja.";
          break;
        default:
          message =
            "A apărut o eroare la actualizarea facilității. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Update facility failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function deleteFacility(id: number): Promise<void> {
  try {
    await api.delete(`/api/facility/${id}`);
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to delete facility";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 404:
          message = "Facilitatea nu a fost găsită.";
          break;
        case 409:
          message = "Facilitatea este folosită de una sau mai multe locații.";
          break;
        default:
          message =
            "A apărut o eroare la ștergerea facilității. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Delete facility failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function getFacilityLocations(id: number): Promise<any[]> {
  try {
    const response = await api.get(`/api/facility/${id}/locations`);
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      const message: string =
        error.response?.data?.message || "Failed to fetch facility locations";
      const statusCode: number = error.response?.status || 0;
      const errorType =
        error.response?.data?.error || "Get facility locations failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function toggleFacilityStatus(id: number): Promise<void> {
  try {
    await api.patch(`/api/facility/${id}/toggle-status`);
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to toggle facility status";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 404:
          message = "Facilitatea nu a fost găsită.";
          break;
        default:
          message =
            "A apărut o eroare la modificarea statusului. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType =
        error.response?.data?.error || "Toggle facility status failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}
