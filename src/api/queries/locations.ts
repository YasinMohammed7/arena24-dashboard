import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { QUERY_KEYS } from "@/api/query-keys";
import {
  getLocations,
  createLocation,
  deleteLocation,
  toggleLocationFacilityStatus,
  toggleLocationAmenityStatus,
  updateLocation,
  getLocationById,
  uploadLocationGallery,
} from "@/api/services/locations";
import type {
  BusinessLocation,
  CreateLocationRequest,
} from "@/types/locations";
import { showErrorToast } from "@/lib/toast-utils";

export function useLocations() {
  return useQuery<BusinessLocation[]>({
    queryKey: [QUERY_KEYS.GET_LOCATIONS],
    queryFn: getLocations,
  });
}

export function useLocationById(id: number | undefined) {
  return useQuery<BusinessLocation>({
    queryKey: [QUERY_KEYS.GET_LOCATION_BY_ID, id],
    queryFn: () => getLocationById(id!),
    enabled: !!id,
  });
}

export function useCreateLocation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateLocationRequest) => createLocation(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_LOCATIONS] });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut crea locația.");
    },
  });
}

export function useUpdateLocation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vars: {
      id: number;
      data: Parameters<typeof updateLocation>[1];
    }) => updateLocation(vars.id, vars.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_LOCATIONS] });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.GET_LOCATION_BY_ID],
      });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut actualiza locația.");
    },
  });
}

export function useDeleteLocation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteLocation(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_LOCATIONS] });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut șterge locația.");
    },
  });
}

export function useUploadLocationGallery() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vars: { id: number; images: File[] }) =>
      uploadLocationGallery(vars.id, vars.images),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_LOCATIONS] });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.GET_LOCATION_BY_ID],
      });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-au putut încărca imaginile.");
    },
  });
}

export function useToggleLocationFacilityStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vars: { locationId: number; facilityId: number }) =>
      toggleLocationFacilityStatus(vars.locationId, vars.facilityId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_LOCATIONS] });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut schimba statusul facilității.");
    },
  });
}

export function useToggleLocationAmenityStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vars: { locationId: number; amenityId: number }) =>
      toggleLocationAmenityStatus(vars.locationId, vars.amenityId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_LOCATIONS] });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut schimba statusul facilității.");
    },
  });
}
