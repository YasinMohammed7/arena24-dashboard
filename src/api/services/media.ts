import api from "@/api/axios-config";
import { CustomApiError } from "@/types/auth";
import type { Media, GetMediaParams, UploadMediaData } from "@/types/media";
import { AxiosError } from "axios";

export async function uploadMedia(data: UploadMediaData): Promise<Media> {
  try {
    const formData = new FormData();
    formData.append("file", data.file);
    formData.append("modelType", data.modelType);
    formData.append("modelId", data.modelId);
    formData.append("type", data.type);

    const response = await api.post("/api/media/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to upload media";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 400:
          message =
            "Fișierul trimis este invalid sau lipsesc câmpuri obligatorii.";
          break;
        default:
          message =
            "A apărut o eroare la încărcarea fișierului. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Upload media failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function getMedia(params: GetMediaParams): Promise<Media[]> {
  try {
    const response = await api.get("/api/media", { params });
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      const message: string =
        error.response?.data?.message || "Failed to fetch media";
      const statusCode: number = error.response?.status || 0;
      const errorType = error.response?.data?.error || "Get media failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}

export async function deleteMedia(id: string): Promise<void> {
  try {
    await api.delete(`/api/media/${id}`);
  } catch (error) {
    if (error instanceof AxiosError) {
      let message: string =
        error.response?.data?.message || "Failed to delete media";
      const statusCode: number = error.response?.status || 0;
      switch (statusCode) {
        case 404:
          message = "Fișierul media nu a fost găsit.";
          break;
        default:
          message =
            "A apărut o eroare la ștergerea fișierului. Vă rugăm să încercați din nou.";
          break;
      }
      const errorType = error.response?.data?.error || "Delete media failed";
      const details = error.response?.data;
      throw new CustomApiError(message, statusCode, errorType, details);
    } else {
      throw error;
    }
  }
}
