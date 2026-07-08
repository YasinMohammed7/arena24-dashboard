import api from "@/api/axios-config";
import { CustomApiError } from "@/types/auth";
import type {
  Offer,
  CreateOfferData,
  UpdateOfferData,
  OfferStats,
} from "@/types/offers";
import { AxiosError } from "axios";

export async function getOffers(
  locationId?: number,
  categoryId?: number,
  name?: string,
  startDate?: string,
  endDate?: string,
  minDiscount?: number,
  activeOnly?: boolean,
  globalOnly?: boolean,
  page?: number,
  limit?: number
): Promise<{
  data: Offer[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}> {
  try {
    const response = await api.get("/api/offers", {
      params: {
        locationId,
        categoryId,
        name,
        startDate,
        endDate,
        minDiscount,
        activeOnly,
        globalOnly,
        page,
        limit,
      },
    });
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      const message: string =
        error.response?.data?.message || "Failed to fetch offers";
      const statusCode: number = error.response?.status || 0;
      const errorType = error.response?.data?.error || "Get offers failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function getOfferById(id: number): Promise<Offer> {
  try {
    const response = await api.get(`/api/offers/${id}`);
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to fetch offer";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 404:
          message = "Oferta nu a fost găsită.";
          break;
        default:
          message =
            "A apărut o eroare la obținerea ofertei. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Get offer failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function getOffersByLocation(
  locationId: number,
  categoryId?: number,
  name?: string,
  startDate?: string,
  endDate?: string,
  minDiscount?: number,
  activeOnly?: boolean,
  globalOnly?: boolean,
  page?: number,
  limit?: number
): Promise<{ data: Offer[]; total: number; activeOffers: number }> {
  try {
    const response = await api.get(`/api/offers/location/${locationId}`, {
      params: {
        categoryId,
        name,
        startDate,
        endDate,
        minDiscount,
        activeOnly,
        globalOnly,
        page,
        limit,
      },
    });
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      const message: string =
        error.response?.data?.message || "Failed to fetch location offers";
      const statusCode: number = error.response?.status || 0;
      const errorType =
        error.response?.data?.error || "Get location offers failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function getOffersByCategory(
  categoryId: number,
  locationId?: number,
  name?: string,
  startDate?: string,
  endDate?: string,
  minDiscount?: number,
  activeOnly?: boolean,
  globalOnly?: boolean,
  page?: number,
  limit?: number
): Promise<{ data: Offer[]; total: number; activeOffers: number }> {
  try {
    const response = await api.get(`/api/offers/category/${categoryId}`, {
      params: {
        locationId,
        name,
        startDate,
        endDate,
        minDiscount,
        activeOnly,
        globalOnly,
        page,
        limit,
      },
    });
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      const message: string =
        error.response?.data?.message || "Failed to fetch category offers";
      const statusCode: number = error.response?.status || 0;
      const errorType =
        error.response?.data?.error || "Get category offers failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function getOfferStats(): Promise<OfferStats> {
  try {
    const response = await api.get("/api/offers/stats");
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      const message: string =
        error.response?.data?.message || "Failed to fetch offer stats";
      const statusCode: number = error.response?.status || 0;
      const errorType = error.response?.data?.error || "Get offer stats failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function createOffer(data: CreateOfferData): Promise<Offer> {
  try {
    const form = new FormData();
    form.append("name", data.name);
    if (data.description) form.append("description", data.description);
    form.append("startDate", data.startDate);
    form.append("endDate", data.endDate);
    if (data.discount !== undefined)
      form.append("discount", String(data.discount));
    if (data.locationId !== undefined)
      form.append("locationId", String(data.locationId));
    form.append("categoryId", String(data.categoryId));
    if (data.cover) form.append("cover", data.cover);

    const response = await api.post("/api/offers", form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to create offer";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 400:
          message =
            "Datele introduse sunt invalide, categoria nu a fost găsită, locația nu a fost găsită sau intervalul de date este invalid.";
          break;
        default:
          message =
            "A apărut o eroare la crearea ofertei. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Create offer failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function updateOffer(
  id: number,
  data: UpdateOfferData
): Promise<Offer> {
  try {
    const hasFile = data.cover !== undefined;
    const response = await api.patch(
      `/api/offers/${id}`,
      hasFile ? buildOfferFormData(data) : data,
      hasFile
        ? { headers: { "Content-Type": "multipart/form-data" } }
        : undefined
    );
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to update offer";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 400:
          message =
            "Datele introduse sunt invalide, categoria nu a fost găsită, locația nu a fost găsită sau intervalul de date este invalid.";
          break;
        case 404:
          message = "Oferta nu a fost găsită.";
          break;
        default:
          message =
            "A apărut o eroare la actualizarea ofertei. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Update offer failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

function buildOfferFormData(data: UpdateOfferData): FormData {
  const form = new FormData();
  if (data.name !== undefined) form.append("name", data.name);
  if (data.description !== undefined)
    form.append("description", data.description);
  if (data.startDate !== undefined) form.append("startDate", data.startDate);
  if (data.endDate !== undefined) form.append("endDate", data.endDate);
  if (data.discount !== undefined)
    form.append("discount", String(data.discount));
  if (data.locationId !== undefined)
    form.append("locationId", String(data.locationId));
  if (data.categoryId !== undefined)
    form.append("categoryId", String(data.categoryId));
  if (data.cover) form.append("cover", data.cover);
  return form;
}

export async function deleteOffer(id: number): Promise<void> {
  try {
    await api.delete(`/api/offers/${id}`);
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to delete offer";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 404:
          message = "Oferta nu a fost găsită.";
          break;
        default:
          message =
            "A apărut o eroare la ștergerea ofertei. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Delete offer failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}
