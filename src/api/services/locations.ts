import api from "@/api/axios-config";
import { CustomApiError } from "@/types/auth";
import type {
  BusinessLocation,
  CreateLocationRequest,
} from "@/types/locations";
import { AxiosError } from "axios";

export async function getLocations(): Promise<BusinessLocation[]> {
  try {
    const response = await api.get("/api/locations");
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      const message: string =
        error.response?.data?.message || "Failed to fetch locations";
      const statusCode: number = error.response?.status || 0;
      const errorType = error.response?.data?.error || "Get locations failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function getLocationById(id: number): Promise<BusinessLocation> {
  try {
    const response = await api.get(`/api/locations/${id}`);
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to fetch location";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 404:
          message = "Locația nu a fost găsită.";
          break;
        default:
          message =
            "A apărut o eroare la obținerea locației. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Get location failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function createLocation(
  data: CreateLocationRequest
): Promise<BusinessLocation> {
  try {
    const formData = new FormData();
    formData.append("type", data.type);
    formData.append("name", data.name);
    formData.append("address", data.address);
    formData.append("contact", data.contact);
    formData.append("capacity", data.capacity.toString());
    formData.append("latitude", data.latitude.toString());
    formData.append("longitude", data.longitude.toString());
    formData.append("experience", data.experience);
    formData.append("cover_image", data.cover_image);
    formData.append("description", data.description);
    formData.append("businessId", data.businessId.toString());
    formData.append("ownerId", data.ownerId);
    if (data.meniuUrl) formData.append("meniuUrl", data.meniuUrl);
    data.facilityIds.forEach((id) =>
      formData.append("facilityIds[]", id.toString())
    );
    data.amenityIds.forEach((id) =>
      formData.append("amenityIds[]", id.toString())
    );

    const response = await api.post("/api/locations", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to create location";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 400:
          message =
            "Datele introduse sunt invalide sau imaginea de copertă este invalidă.";
          break;
        default:
          message =
            "A apărut o eroare la crearea locației. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Create location failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function updateLocation(
  id: number,
  data: {
    meniuUrl?: string;
    name?: string;
    type?: string;
    address?: string;
    contact?: string;
    capacity?: number;
    latitude?: number;
    longitude?: number;
    experience?: string;
    description?: string;
    imageUrl?: string;
    facilityIds?: number[];
    amenityIds?: number[];
  }
): Promise<BusinessLocation> {
  try {
    const response = await api.patch(`/api/locations/${id}`, data);
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to update location";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 400:
          message = "Datele introduse sunt invalide.";
          break;
        case 404:
          message = "Locația nu a fost găsită.";
          break;
        default:
          message =
            "A apărut o eroare la actualizarea locației. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Update location failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function deleteLocation(id: number): Promise<void> {
  try {
    await api.delete(`/api/locations/${id}`);
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to delete location";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 404:
          message = "Locația nu a fost găsită.";
          break;
        default:
          message =
            "A apărut o eroare la ștergerea locației. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Delete location failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function uploadLocationGallery(
  id: number,
  images: File[]
): Promise<void> {
  try {
    const form = new FormData();
    images.forEach((file) => form.append("images", file, file.name));
    await api.post(`/api/locations/${id}/gallery`, form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to upload gallery";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 400:
          message = "Fișierele imagine sunt invalide.";
          break;
        case 404:
          message = "Locația nu a fost găsită.";
          break;
        default:
          message =
            "A apărut o eroare la încărcarea imaginilor. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Upload gallery failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function toggleLocationFacilityStatus(
  locationId: number,
  facilityId: number
): Promise<void> {
  try {
    await api.patch(
      `/api/locations/${locationId}/facility/${facilityId}/toggle-status`
    );
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to toggle facility status";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 404:
          message = "Relația locație-facilitate nu a fost găsită.";
          break;
        default:
          message =
            "A apărut o eroare la modificarea statusului facilității. Vă rugăm să încercați din nou.";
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

export async function toggleLocationAmenityStatus(
  locationId: number,
  amenityId: number
): Promise<void> {
  try {
    await api.patch(
      `/api/locations/${locationId}/amenity/${amenityId}/toggle-status`
    );
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to toggle amenity status";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 404:
          message = "Relația locație-amenitate nu a fost găsită.";
          break;
        default:
          message =
            "A apărut o eroare la modificarea statusului amenității. Vă rugăm să încercați din nou.";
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
