import api from "@/api/axios-config";
import { CustomApiError } from "@/types/auth";
import type {
  BusinessEvent,
  CreateEventData,
  UpdateEventData,
} from "@/types/events";
import { AxiosError } from "axios";

export async function getEvents(): Promise<BusinessEvent[]> {
  try {
    const response = await api.get("/api/events");
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      const message: string =
        error.response?.data?.message || "Failed to fetch events";
      const statusCode: number = error.response?.status || 0;
      const errorType = error.response?.data?.error || "Get events failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function getEventsByLocation(
  locationId: number
): Promise<BusinessEvent[]> {
  try {
    const response = await api.get(`/api/events/location/${locationId}`);
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      const message: string =
        error.response?.data?.message || "Failed to fetch location events";
      const statusCode: number = error.response?.status || 0;
      const errorType =
        error.response?.data?.error || "Get location events failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function getEventById(id: number): Promise<BusinessEvent> {
  try {
    const response = await api.get(`/api/events/${id}`);
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to fetch event";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 404:
          message = "Evenimentul nu a fost găsit.";
          break;
        default:
          message =
            "A apărut o eroare la obținerea evenimentului. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Get event failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function createEvent(
  data: CreateEventData
): Promise<BusinessEvent> {
  try {
    const form = new FormData();
    form.append("name", data.name);
    form.append("description", data.description);
    form.append("date", data.date);
    form.append("startHour", data.startHour);
    form.append("endHour", data.endHour);
    form.append("address", data.address);
    form.append("price", data.price);
    form.append("maxPeople", String(data.maxPeople));
    if (data.cover) form.append("cover", data.cover);
    if (data.locationId != null)
      form.append("locationId", String(data.locationId));
    data.facilityIds?.forEach((id) => form.append("facilityIds[]", String(id)));
    data.includedOptions?.forEach((v) => form.append("includedOptions[]", v));
    data.requirements?.forEach((v) => form.append("requirements[]", v));

    const response = await api.post("/api/events", form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to create event";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 400:
          message =
            "Datele introduse sunt invalide, locația nu a fost găsită sau fișierul de copertă este invalid.";
          break;
        default:
          message =
            "A apărut o eroare la crearea evenimentului. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Create event failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function updateEvent(
  id: number,
  data: UpdateEventData
): Promise<BusinessEvent> {
  try {
    const form = new FormData();
    if (data.name !== undefined) form.append("name", data.name);
    if (data.description !== undefined)
      form.append("description", data.description);
    if (data.date !== undefined) form.append("date", data.date);
    if (data.startHour !== undefined) form.append("startHour", data.startHour);
    if (data.endHour !== undefined) form.append("endHour", data.endHour);
    if (data.address !== undefined) form.append("address", data.address);
    if (data.price !== undefined) form.append("price", data.price);
    if (data.maxPeople !== undefined)
      form.append("maxPeople", String(data.maxPeople));
    if (data.cover) form.append("cover", data.cover);
    if (data.locationId !== undefined)
      form.append("locationId", String(data.locationId));
    data.facilityIds?.forEach((id) => form.append("facilityIds[]", String(id)));
    data.includedOptions?.forEach((v) => form.append("includedOptions[]", v));
    data.requirements?.forEach((v) => form.append("requirements[]", v));

    const response = await api.patch(`/api/events/${id}`, form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to update event";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 400:
          message =
            "Datele introduse sunt invalide sau fișierul de copertă este invalid.";
          break;
        case 404:
          message = "Evenimentul nu a fost găsit.";
          break;
        default:
          message =
            "A apărut o eroare la actualizarea evenimentului. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Update event failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function deleteEvent(id: number): Promise<void> {
  try {
    await api.delete(`/api/events/${id}`);
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to delete event";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 400:
          message =
            "Nu se poate șterge evenimentul deoarece are rezervări existente.";
          break;
        case 404:
          message = "Evenimentul nu a fost găsit.";
          break;
        default:
          message =
            "A apărut o eroare la ștergerea evenimentului. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Delete event failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function toggleEventFacilityStatus(
  eventId: number,
  facilityId: number
): Promise<void> {
  try {
    await api.patch(
      `/api/events/${eventId}/facility/${facilityId}/toggle-status`
    );
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message ||
        "Failed to toggle event facility status";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 404:
          message = "Relația eveniment-facilitate nu a fost găsită.";
          break;
        default:
          message =
            "A apărut o eroare la modificarea statusului facilității. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType =
        error.response?.data?.error || "Toggle event facility status failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}
