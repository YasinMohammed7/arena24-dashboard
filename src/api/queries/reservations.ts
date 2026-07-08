import { useQuery, useMutation } from "@tanstack/react-query";
import { QUERY_KEYS } from "@/api/query-keys";
import {
  getReservations,
  getReservationsByEvent,
  getReservationsByLocation,
  getReservationsByUser,
  getReservationById,
  createReservation,
  updateReservation,
  deleteReservation,
} from "@/api/services/reservations";
import type {
  Reservation,
  CreateReservationData,
  UpdateReservationData,
} from "@/types/reservations";
import { queryClient } from "@/lib/query-client";
import { showErrorToast } from "@/lib/toast-utils";

export function useReservations() {
  return useQuery<Reservation[]>({
    queryKey: [QUERY_KEYS.GET_RESERVATIONS],
    queryFn: getReservations,
  });
}

export function useReservationsByEvent(eventId: number | undefined) {
  return useQuery<Reservation[]>({
    queryKey: [QUERY_KEYS.GET_RESERVATIONS_BY_EVENT, eventId],
    queryFn: () => getReservationsByEvent(eventId!),
    enabled: !!eventId,
  });
}

export function useReservationsByLocation(locationId: number | undefined) {
  return useQuery<Reservation[]>({
    queryKey: [QUERY_KEYS.GET_RESERVATIONS, "by-location", locationId],
    queryFn: () => getReservationsByLocation(locationId!),
    enabled: !!locationId,
  });
}

export function useReservationsByUser(userId: string | undefined) {
  return useQuery<Reservation[]>({
    queryKey: [QUERY_KEYS.GET_RESERVATIONS, "by-user", userId],
    queryFn: () => getReservationsByUser(userId!),
    enabled: !!userId,
  });
}

export function useReservationById(id: number | undefined) {
  return useQuery<Reservation>({
    queryKey: [QUERY_KEYS.GET_RESERVATIONS, id],
    queryFn: () => getReservationById(id!),
    enabled: !!id,
  });
}

export function useCreateReservation() {
  return useMutation({
    mutationFn: async (data: CreateReservationData) => createReservation(data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.GET_RESERVATIONS],
      });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut crea rezervarea.");
    },
  });
}

export function useUpdateReservation() {
  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: number;
      data: UpdateReservationData;
    }) => updateReservation(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.GET_RESERVATIONS],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.GET_RESERVATIONS_BY_EVENT],
      });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut actualiza rezervarea.");
    },
  });
}

export function useDeleteReservation() {
  return useMutation({
    mutationFn: async (id: number) => deleteReservation(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.GET_RESERVATIONS],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.GET_RESERVATIONS_BY_EVENT],
      });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut șterge rezervarea.");
    },
  });
}
