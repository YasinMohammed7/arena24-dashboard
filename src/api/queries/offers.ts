import { useQuery, useMutation } from "@tanstack/react-query";
import { QUERY_KEYS } from "@/api/query-keys";
import {
  getOffers,
  getOfferById,
  getOffersByLocation,
  getOffersByCategory,
  getOfferStats,
  createOffer,
  updateOffer,
  deleteOffer,
} from "@/api/services/offers";
import type {
  Offer,
  CreateOfferData,
  UpdateOfferData,
  OfferStats,
} from "@/types/offers";
import { queryClient } from "@/lib/query-client";
import { showErrorToast } from "@/lib/toast-utils";

export function useOffers(params?: {
  locationId?: number;
  categoryId?: number;
  name?: string;
  startDate?: string;
  endDate?: string;
  minDiscount?: number;
  activeOnly?: boolean;
  globalOnly?: boolean;
  page?: number;
  limit?: number;
}) {
  return useQuery<{
    data: Offer[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }>({
    queryKey: [QUERY_KEYS.GET_OFFERS, params],
    queryFn: () =>
      getOffers(
        params?.locationId,
        params?.categoryId,
        params?.name,
        params?.startDate,
        params?.endDate,
        params?.minDiscount,
        params?.activeOnly,
        params?.globalOnly,
        params?.page,
        params?.limit
      ),
  });
}

export function useOfferById(id: number | undefined) {
  return useQuery<Offer>({
    queryKey: [QUERY_KEYS.GET_OFFER_BY_ID, id],
    queryFn: () => getOfferById(id!),
    enabled: !!id,
  });
}

export function useOffersByLocation(
  locationId: number | undefined,
  params?: {
    categoryId?: number;
    name?: string;
    activeOnly?: boolean;
    page?: number;
    limit?: number;
  }
) {
  return useQuery<{ data: Offer[]; total: number; activeOffers: number }>({
    queryKey: [QUERY_KEYS.GET_OFFERS_BY_LOCATION, locationId, params],
    queryFn: () =>
      getOffersByLocation(
        locationId!,
        params?.categoryId,
        params?.name,
        undefined,
        undefined,
        undefined,
        params?.activeOnly,
        undefined,
        params?.page,
        params?.limit
      ),
    enabled: !!locationId,
  });
}

export function useOffersByCategory(
  categoryId: number | undefined,
  params?: {
    locationId?: number;
    name?: string;
    activeOnly?: boolean;
    page?: number;
    limit?: number;
  }
) {
  return useQuery<{ data: Offer[]; total: number; activeOffers: number }>({
    queryKey: [QUERY_KEYS.GET_OFFERS_BY_CATEGORY, categoryId, params],
    queryFn: () =>
      getOffersByCategory(
        categoryId!,
        params?.locationId,
        params?.name,
        undefined,
        undefined,
        undefined,
        params?.activeOnly,
        undefined,
        params?.page,
        params?.limit
      ),
    enabled: !!categoryId,
  });
}

export function useOfferStats() {
  return useQuery<OfferStats>({
    queryKey: [QUERY_KEYS.GET_OFFER_STATS],
    queryFn: getOfferStats,
  });
}

export function useCreateOffer() {
  return useMutation({
    mutationFn: async (data: CreateOfferData) => createOffer(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_OFFERS] });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.GET_OFFERS_BY_CATEGORY],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.GET_OFFERS_BY_LOCATION],
      });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_OFFER_STATS] });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut crea oferta.");
    },
  });
}

export function useUpdateOffer() {
  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: UpdateOfferData }) =>
      updateOffer(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_OFFERS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_OFFER_BY_ID] });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.GET_OFFERS_BY_CATEGORY],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.GET_OFFERS_BY_LOCATION],
      });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_OFFER_STATS] });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut actualiza oferta.");
    },
  });
}

export function useDeleteOffer() {
  return useMutation({
    mutationFn: async (id: number) => deleteOffer(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_OFFERS] });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.GET_OFFERS_BY_CATEGORY],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.GET_OFFERS_BY_LOCATION],
      });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_OFFER_STATS] });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut șterge oferta.");
    },
  });
}
