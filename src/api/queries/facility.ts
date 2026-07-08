import { useQuery, useMutation } from "@tanstack/react-query";
import { QUERY_KEYS } from "@/api/query-keys";
import {
  getFacilities,
  getFacilityById,
  createFacility,
  updateFacility,
  deleteFacility,
  toggleFacilityStatus,
} from "@/api/services/facility";
import type {
  Facility,
  CreateFacilityData,
  UpdateFacilityData,
} from "@/types/facility";
import { queryClient } from "@/lib/query-client";
import { showErrorToast } from "@/lib/toast-utils";

export function useFacilities(includeInactive?: boolean) {
  return useQuery<Facility[]>({
    queryKey: [QUERY_KEYS.GET_FACILITIES, { includeInactive }],
    queryFn: () => getFacilities(includeInactive),
  });
}

export function useFacilityById(id: number | undefined) {
  return useQuery<Facility>({
    queryKey: [QUERY_KEYS.GET_FACILITY_BY_ID, id],
    queryFn: () => getFacilityById(id!),
    enabled: !!id,
  });
}

export function useCreateFacility() {
  return useMutation({
    mutationFn: async (data: CreateFacilityData) => createFacility(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_FACILITIES] });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut crea facilitatea.");
    },
  });
}

export function useUpdateFacility() {
  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: number;
      data: UpdateFacilityData;
    }) => updateFacility(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_FACILITIES] });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.GET_FACILITY_BY_ID],
      });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut actualiza facilitatea.");
    },
  });
}

export function useDeleteFacility() {
  return useMutation({
    mutationFn: async (id: number) => deleteFacility(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_FACILITIES] });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut șterge facilitatea.");
    },
  });
}

export function useToggleFacilityStatus() {
  return useMutation({
    mutationFn: async (id: number) => toggleFacilityStatus(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_FACILITIES] });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.GET_FACILITY_BY_ID],
      });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut schimba statusul facilității.");
    },
  });
}
