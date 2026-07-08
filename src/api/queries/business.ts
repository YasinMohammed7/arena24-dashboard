import { useQuery, useMutation } from "@tanstack/react-query";
import { QUERY_KEYS } from "@/api/query-keys";
import {
  getBusinesses,
  getMyBusinesses,
  getBusinessById,
  getBusinessStats,
  createBusiness,
  updateBusiness,
  deleteBusiness,
} from "@/api/services/business";
import type {
  Business,
  CreateBusinessData,
  UpdateBusinessData,
  BusinessStats,
  PaginatedBusinesses,
} from "@/types/business";
import { queryClient } from "@/lib/query-client";
import { showErrorToast } from "@/lib/toast-utils";

export function useBusinesses(page?: number, limit?: number) {
  return useQuery<PaginatedBusinesses>({
    queryKey: [QUERY_KEYS.GET_BUSINESSES, { page, limit }],
    queryFn: () => getBusinesses(page, limit),
  });
}

export function useMyBusinesses() {
  return useQuery<Business[]>({
    queryKey: [QUERY_KEYS.GET_MY_BUSINESSES],
    queryFn: getMyBusinesses,
  });
}

export function useBusinessById(id: number | undefined) {
  return useQuery<Business>({
    queryKey: [QUERY_KEYS.GET_BUSINESS_BY_ID, id],
    queryFn: () => getBusinessById(id!),
    enabled: !!id,
  });
}

export function useBusinessStats(id: number | undefined) {
  return useQuery<BusinessStats>({
    queryKey: [QUERY_KEYS.GET_BUSINESS_STATS, id],
    queryFn: () => getBusinessStats(id!),
    enabled: !!id,
  });
}

export function useCreateBusiness() {
  return useMutation({
    mutationFn: async (data: CreateBusinessData) => createBusiness(data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.GET_BUSINESSES],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.GET_MY_BUSINESSES],
      });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut crea business-ul.");
    },
  });
}

export function useUpdateBusiness() {
  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: number;
      data: UpdateBusinessData;
    }) => updateBusiness(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.GET_BUSINESSES],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.GET_MY_BUSINESSES],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.GET_BUSINESS_BY_ID],
      });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut actualiza business-ul.");
    },
  });
}

export function useDeleteBusiness() {
  return useMutation({
    mutationFn: async (id: number) => deleteBusiness(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.GET_BUSINESSES],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.GET_MY_BUSINESSES],
      });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut șterge business-ul.");
    },
  });
}
