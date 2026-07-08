import api from "@/api/axios-config";
import { CustomApiError } from "@/types/auth";
import type {
  Reservation,
  CreateReservationData,
  UpdateReservationData,
} from "@/types/reservations";
import { AxiosError } from "axios";

export async function createReservation(
  data: CreateReservationData
): Promise<Reservation> {
  try {
    const response = await api.post("/api/reservations", data);
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to create reservation";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 400:
          message =
            "Datele introduse sunt invalide sau capacitatea este insuficientă.";
          break;
        case 404:
          message = "Utilizatorul, evenimentul sau locația nu a fost găsită.";
          break;
        default:
          message =
            "A apărut o eroare la crearea rezervării. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType =
        error.response?.data?.error || "Create reservation failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function getReservations(): Promise<Reservation[]> {
  try {
    const response = await api.get("/api/reservations");
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      const message: string =
        error.response?.data?.message || "Failed to fetch reservations";
      const statusCode: number = error.response?.status || 0;
      const errorType =
        error.response?.data?.error || "Get reservations failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function getReservationsByEvent(
  eventId: number
): Promise<Reservation[]> {
  try {
    const response = await api.get(`/api/reservations/by-event/${eventId}`);
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      const message: string =
        error.response?.data?.message || "Failed to fetch event reservations";
      const statusCode: number = error.response?.status || 0;
      const errorType =
        error.response?.data?.error || "Get event reservations failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function getReservationsByLocation(
  locationId: number
): Promise<Reservation[]> {
  try {
    const response = await api.get(
      `/api/reservations/by-location/${locationId}`
    );
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      const message: string =
        error.response?.data?.message ||
        "Failed to fetch location reservations";
      const statusCode: number = error.response?.status || 0;
      const errorType =
        error.response?.data?.error || "Get location reservations failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function getReservationsByUser(
  userId: string
): Promise<Reservation[]> {
  try {
    const response = await api.get(`/api/reservations/by-user/${userId}`);
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      const message: string =
        error.response?.data?.message || "Failed to fetch user reservations";
      const statusCode: number = error.response?.status || 0;
      const errorType =
        error.response?.data?.error || "Get user reservations failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function getReservationById(id: number): Promise<Reservation> {
  try {
    const response = await api.get(`/api/reservations/${id}`);
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to fetch reservation";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 404:
          message = "Rezervarea nu a fost găsită.";
          break;
        default:
          message =
            "A apărut o eroare la obținerea rezervării. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Get reservation failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function updateReservation(
  id: number,
  data: UpdateReservationData
): Promise<Reservation> {
  try {
    const response = await api.patch(`/api/reservations/${id}`, data);
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to update reservation";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 400:
          message = "Datele introduse sunt invalide.";
          break;
        case 404:
          message = "Rezervarea nu a fost găsită.";
          break;
        default:
          message =
            "A apărut o eroare la actualizarea rezervării. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType =
        error.response?.data?.error || "Update reservation failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function deleteReservation(id: number): Promise<void> {
  try {
    await api.delete(`/api/reservations/${id}`);
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to delete reservation";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 404:
          message = "Rezervarea nu a fost găsită.";
          break;
        default:
          message =
            "A apărut o eroare la ștergerea rezervării. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType =
        error.response?.data?.error || "Delete reservation failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}
