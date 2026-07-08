import { useQuery, useMutation } from "@tanstack/react-query";
import { QUERY_KEYS } from "@/api/query-keys";
import { getMedia, uploadMedia, deleteMedia } from "@/api/services/media";
import type { Media, GetMediaParams, UploadMediaData } from "@/types/media";
import { queryClient } from "@/lib/query-client";
import { showErrorToast } from "@/lib/toast-utils";

export function useMedia(params: GetMediaParams | undefined) {
  return useQuery<Media[]>({
    queryKey: [QUERY_KEYS.GET_MEDIA, params],
    queryFn: () => getMedia(params!),
    enabled: !!params,
  });
}

export function useUploadMedia() {
  return useMutation({
    mutationFn: async (data: UploadMediaData) => uploadMedia(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_MEDIA] });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut încărca fișierul.");
    },
  });
}

export function useDeleteMedia() {
  return useMutation({
    mutationFn: async (id: string) => deleteMedia(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_MEDIA] });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.GET_LOCATION_BY_ID],
      });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut șterge fișierul.");
    },
  });
}
