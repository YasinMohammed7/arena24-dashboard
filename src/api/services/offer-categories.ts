import api from "@/api/axios-config";
import { CustomApiError } from "@/types/auth";
import type {
  OfferCategory,
  CreateOfferCategoryData,
  UpdateOfferCategoryData,
  OfferCategoryStats,
} from "@/types/offer-categories";
import { AxiosError } from "axios";

export async function getOfferCategories(
  name?: string,
  page?: number,
  limit?: number
): Promise<{
  data: OfferCategory[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}> {
  try {
    const response = await api.get("/api/offer-categories", {
      params: { name, page, limit },
    });
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      const message: string =
        error.response?.data?.message || "Failed to fetch offer categories";
      const statusCode: number = error.response?.status || 0;
      const errorType =
        error.response?.data?.error || "Get offer categories failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function getOfferCategoryById(id: number): Promise<OfferCategory> {
  try {
    const response = await api.get(`/api/offer-categories/${id}`);
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to fetch offer category";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 404:
          message = "Categoria nu a fost găsită.";
          break;
        default:
          message =
            "A apărut o eroare la obținerea categoriei. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType =
        error.response?.data?.error || "Get offer category failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function getOfferCategoryStats(): Promise<OfferCategoryStats> {
  try {
    const response = await api.get("/api/offer-categories/stats");
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      const message: string =
        error.response?.data?.message || "Failed to fetch category stats";
      const statusCode: number = error.response?.status || 0;
      const errorType =
        error.response?.data?.error || "Get category stats failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function getOfferCategoryWithOffers(
  id: number,
  includeInactive?: boolean
): Promise<{ category: OfferCategory; offers: any[] }> {
  try {
    const response = await api.get(`/api/offer-categories/${id}/offers`, {
      params: { includeInactive },
    });
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to fetch category with offers";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 404:
          message = "Categoria nu a fost găsită.";
          break;
        default:
          message =
            "A apărut o eroare la obținerea categoriei cu oferte. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType =
        error.response?.data?.error || "Get category with offers failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function createOfferCategory(
  data: CreateOfferCategoryData
): Promise<OfferCategory> {
  try {
    const response = await api.post("/api/offer-categories", data);
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to create offer category";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 400:
          message = "Datele introduse sunt invalide.";
          break;
        case 409:
          message = "O categorie cu acest nume există deja.";
          break;
        default:
          message =
            "A apărut o eroare la crearea categoriei. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType =
        error.response?.data?.error || "Create offer category failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function updateOfferCategory(
  id: number,
  data: UpdateOfferCategoryData
): Promise<OfferCategory> {
  try {
    const response = await api.patch(`/api/offer-categories/${id}`, data);
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to update offer category";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 400:
          message = "Datele introduse sunt invalide.";
          break;
        case 404:
          message = "Categoria nu a fost găsită.";
          break;
        case 409:
          message = "O categorie cu acest nume există deja.";
          break;
        default:
          message =
            "A apărut o eroare la actualizarea categoriei. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType =
        error.response?.data?.error || "Update offer category failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function deleteOfferCategory(id: number): Promise<void> {
  try {
    await api.delete(`/api/offer-categories/${id}`);
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to delete offer category";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 404:
          message = "Categoria nu a fost găsită.";
          break;
        case 409:
          message =
            "Nu se poate șterge categoria deoarece are oferte asociate.";
          break;
        default:
          message =
            "A apărut o eroare la ștergerea categoriei. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType =
        error.response?.data?.error || "Delete offer category failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}
