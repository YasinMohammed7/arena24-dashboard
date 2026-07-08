import api from "@/api/axios-config";
import { CustomApiError } from "@/types/auth";
import type {
  Amenity,
  CreateAmenityData,
  UpdateAmenityData,
} from "@/types/amenity";
import { AxiosError } from "axios";

export async function createAmenity(data: CreateAmenityData): Promise<Amenity> {
  try {
    const formData = new FormData();
    formData.append("name", data.name);
    if (data.description) formData.append("description", data.description);
    if (data.isActive !== undefined)
      formData.append("isActive", String(data.isActive));
    if (data.icon) formData.append("icon", data.icon);

    const response = await api.post("/api/amenity", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to create amenity";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 409:
          message = "O amenitate cu acest nume există deja.";
          break;
        default:
          message =
            "A apărut o eroare la crearea amenității. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Create amenity failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function getAmenities(
  includeInactive?: boolean
): Promise<Amenity[]> {
  try {
    const response = await api.get("/api/amenity", {
      params: { includeInactive },
    });
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      const message: string =
        error.response?.data?.message || "Failed to fetch amenities";
      const statusCode: number = error.response?.status || 0;
      const errorType = error.response?.data?.error || "Get amenities failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function getAmenityById(id: number): Promise<Amenity> {
  try {
    const response = await api.get(`/api/amenity/${id}`);
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to fetch amenity";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 404:
          message = "Amenitatea nu a fost găsită.";
          break;
        default:
          message =
            "A apărut o eroare la obținerea amenității. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Get amenity failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function updateAmenity(
  id: number,
  data: UpdateAmenityData
): Promise<Amenity> {
  try {
    const formData = new FormData();
    if (data.name !== undefined) formData.append("name", data.name);
    if (data.description !== undefined)
      formData.append("description", data.description);
    if (data.isActive !== undefined)
      formData.append("isActive", String(data.isActive));
    if (data.icon) formData.append("icon", data.icon);

    const response = await api.patch(`/api/amenity/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to update amenity";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 404:
          message = "Amenitatea nu a fost găsită.";
          break;
        case 409:
          message = "O amenitate cu acest nume există deja.";
          break;
        default:
          message =
            "A apărut o eroare la actualizarea amenității. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Update amenity failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function deleteAmenity(id: number): Promise<void> {
  try {
    await api.delete(`/api/amenity/${id}`);
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to delete amenity";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 404:
          message = "Amenitatea nu a fost găsită.";
          break;
        case 409:
          message = "Amenitatea este folosită de una sau mai multe locații.";
          break;
        default:
          message =
            "A apărut o eroare la ștergerea amenității. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Delete amenity failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function getAmenityLocations(id: number) {
  try {
    const response = await api.get(`/api/amenity/${id}/locations`);
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      const message: string =
        error.response?.data?.message || "Failed to fetch amenity locations";
      const statusCode: number = error.response?.status || 0;
      const errorType =
        error.response?.data?.error || "Get amenity locations failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function toggleAmenityStatus(id: number): Promise<void> {
  try {
    await api.patch(`/api/amenity/${id}/toggle-status`);
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to toggle amenity status";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 404:
          message = "Amenitatea nu a fost găsită.";
          break;
        default:
          message =
            "A apărut o eroare la modificarea statusului. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType =
        error.response?.data?.error || "Toggle amenity status failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}
