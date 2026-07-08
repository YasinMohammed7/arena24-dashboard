import { useQuery, useMutation } from "@tanstack/react-query";
import { QUERY_KEYS } from "@/api/query-keys";
import {
  getAmenities,
  getAmenityById,
  createAmenity,
  updateAmenity,
  deleteAmenity,
  toggleAmenityStatus,
} from "@/api/services/amenity";
import type {
  Amenity,
  CreateAmenityData,
  UpdateAmenityData,
} from "@/types/amenity";
import { queryClient } from "@/lib/query-client";
import { showErrorToast } from "@/lib/toast-utils";

export function useAmenities(includeInactive?: boolean) {
  return useQuery<Amenity[]>({
    queryKey: [QUERY_KEYS.GET_AMENITIES, { includeInactive }],
    queryFn: () => getAmenities(includeInactive),
  });
}

export function useAmenityById(id: number | undefined) {
  return useQuery<Amenity>({
    queryKey: [QUERY_KEYS.GET_AMENITY_BY_ID, id],
    queryFn: () => getAmenityById(id!),
    enabled: !!id,
  });
}

export function useCreateAmenity() {
  return useMutation({
    mutationFn: async (data: CreateAmenityData) => createAmenity(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_AMENITIES] });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut crea facilitatea.");
    },
  });
}

export function useUpdateAmenity() {
  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: UpdateAmenityData }) =>
      updateAmenity(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_AMENITIES] });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.GET_AMENITY_BY_ID],
      });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut actualiza facilitatea.");
    },
  });
}

export function useDeleteAmenity() {
  return useMutation({
    mutationFn: async (id: number) => deleteAmenity(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_AMENITIES] });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut șterge facilitatea.");
    },
  });
}

export function useToggleAmenityStatus() {
  return useMutation({
    mutationFn: async (id: number) => toggleAmenityStatus(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_AMENITIES] });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.GET_AMENITY_BY_ID],
      });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut schimba statusul facilității.");
    },
  });
}
