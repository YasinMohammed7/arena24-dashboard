import api from "@/api/axios-config";
import { CustomApiError } from "@/types/auth";
import type {
  Schedule,
  CreateScheduleData,
  UpdateScheduleData,
} from "@/types/schedule";
import { AxiosError } from "axios";

export async function createSchedule(
  data: CreateScheduleData
): Promise<Schedule> {
  try {
    const response = await api.post("/api/schedule", data);
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to create schedule";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 404:
          message = "Locația nu a fost găsită.";
          break;
        case 409:
          message =
            "Există deja un program pentru această locație în această zi.";
          break;
        default:
          message =
            "A apărut o eroare la crearea programului. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Create schedule failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function getSchedules(locationId?: number): Promise<Schedule[]> {
  try {
    const response = await api.get("/api/schedule", {
      params: locationId ? { locationId } : undefined,
    });
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      const message: string =
        error.response?.data?.message || "Failed to fetch schedules";
      const statusCode: number = error.response?.status || 0;
      const errorType = error.response?.data?.error || "Get schedules failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function getSchedulesByLocation(
  locationId: number
): Promise<Schedule[]> {
  try {
    const response = await api.get(`/api/schedule/location/${locationId}`);
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      const message: string =
        error.response?.data?.message || "Failed to fetch location schedules";
      const statusCode: number = error.response?.status || 0;
      const errorType =
        error.response?.data?.error || "Get location schedules failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function getScheduleById(id: number): Promise<Schedule> {
  try {
    const response = await api.get(`/api/schedule/${id}`);
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to fetch schedule";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 404:
          message = "Programul nu a fost găsit.";
          break;
        default:
          message =
            "A apărut o eroare la obținerea programului. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Get schedule failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function updateSchedule(
  id: number,
  data: UpdateScheduleData
): Promise<Schedule> {
  try {
    const response = await api.patch(`/api/schedule/${id}`, data);
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to update schedule";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 404:
          message = "Programul nu a fost găsit.";
          break;
        case 409:
          message =
            "Există deja un program pentru această locație în această zi.";
          break;
        default:
          message =
            "A apărut o eroare la actualizarea programului. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Update schedule failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function deleteSchedule(id: number): Promise<void> {
  try {
    await api.delete(`/api/schedule/${id}`);
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to delete schedule";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 404:
          message = "Programul nu a fost găsit.";
          break;
        default:
          message =
            "A apărut o eroare la ștergerea programului. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Delete schedule failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}
