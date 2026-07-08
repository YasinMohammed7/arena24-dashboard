import { useQuery, useMutation } from "@tanstack/react-query";
import { QUERY_KEYS } from "@/api/query-keys";
import {
  getOfferCategories,
  getOfferCategoryById,
  getOfferCategoryStats,
  getOfferCategoryWithOffers,
  createOfferCategory,
  updateOfferCategory,
  deleteOfferCategory,
} from "@/api/services/offer-categories";
import type {
  OfferCategory,
  CreateOfferCategoryData,
  UpdateOfferCategoryData,
  OfferCategoryStats,
} from "@/types/offer-categories";
import { queryClient } from "@/lib/query-client";
import { showErrorToast } from "@/lib/toast-utils";

export function useOfferCategories(params?: {
  name?: string;
  page?: number;
  limit?: number;
}) {
  return useQuery<{
    data: OfferCategory[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }>({
    queryKey: [QUERY_KEYS.GET_OFFER_CATEGORIES, params],
    queryFn: () =>
      getOfferCategories(params?.name, params?.page, params?.limit),
  });
}

export function useOfferCategoryById(id: number | undefined) {
  return useQuery<OfferCategory>({
    queryKey: [QUERY_KEYS.GET_OFFER_CATEGORY_BY_ID, id],
    queryFn: () => getOfferCategoryById(id!),
    enabled: !!id,
  });
}

export function useOfferCategoryStats() {
  return useQuery<OfferCategoryStats>({
    queryKey: [QUERY_KEYS.GET_OFFER_CATEGORY_STATS],
    queryFn: getOfferCategoryStats,
  });
}

export function useOfferCategoryWithOffers(
  id: number | undefined,
  includeInactive?: boolean
) {
  return useQuery<{ category: OfferCategory; offers: any[] }>({
    queryKey: [
      QUERY_KEYS.GET_OFFER_CATEGORY_BY_ID,
      id,
      "offers",
      { includeInactive },
    ],
    queryFn: () => getOfferCategoryWithOffers(id!, includeInactive),
    enabled: !!id,
  });
}

export function useCreateOfferCategory() {
  return useMutation({
    mutationFn: async (data: CreateOfferCategoryData) =>
      createOfferCategory(data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.GET_OFFER_CATEGORIES],
      });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut crea categoria.");
    },
  });
}

export function useUpdateOfferCategory() {
  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: number;
      data: UpdateOfferCategoryData;
    }) => updateOfferCategory(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.GET_OFFER_CATEGORIES],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.GET_OFFER_CATEGORY_BY_ID],
      });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut actualiza categoria.");
    },
  });
}

export function useDeleteOfferCategory() {
  return useMutation({
    mutationFn: async (id: number) => deleteOfferCategory(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.GET_OFFER_CATEGORIES],
      });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut șterge categoria.");
    },
  });
}
