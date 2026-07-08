import { useQuery, useMutation } from "@tanstack/react-query";
import { QUERY_KEYS } from "@/api/query-keys";
import {
  getEvents,
  getEventsByLocation,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  toggleEventFacilityStatus,
} from "@/api/services/events";
import type {
  BusinessEvent,
  CreateEventData,
  UpdateEventData,
} from "@/types/events";
import { queryClient } from "@/lib/query-client";
import { showErrorToast } from "@/lib/toast-utils";

export function useEvents() {
  return useQuery<BusinessEvent[]>({
    queryKey: [QUERY_KEYS.GET_EVENTS],
    queryFn: getEvents,
  });
}

export function useEventsByLocation(locationId: number | undefined) {
  return useQuery<BusinessEvent[]>({
    queryKey: [QUERY_KEYS.GET_EVENTS_BY_LOCATION, locationId],
    queryFn: () => getEventsByLocation(locationId!),
    enabled: !!locationId,
  });
}

export function useEventById(id: number | undefined) {
  return useQuery<BusinessEvent>({
    queryKey: [QUERY_KEYS.GET_EVENT_BY_ID, id],
    queryFn: () => getEventById(id!),
    enabled: !!id,
  });
}

export function useCreateEvent() {
  return useMutation({
    mutationFn: async (data: CreateEventData) => createEvent(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_EVENTS] });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut crea evenimentul.");
    },
  });
}

export function useUpdateEvent() {
  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: UpdateEventData }) =>
      updateEvent(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_EVENTS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_EVENT_BY_ID] });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut actualiza evenimentul.");
    },
  });
}

export function useDeleteEvent() {
  return useMutation({
    mutationFn: async (id: number) => deleteEvent(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_EVENTS] });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut șterge evenimentul.");
    },
  });
}

export function useToggleEventFacilityStatus() {
  return useMutation({
    mutationFn: async ({
      eventId,
      facilityId,
    }: {
      eventId: number;
      facilityId: number;
    }) => toggleEventFacilityStatus(eventId, facilityId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_EVENTS] });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut schimba statusul facilității.");
    },
  });
}
