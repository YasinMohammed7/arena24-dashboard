import { useQuery, useMutation } from "@tanstack/react-query";
import { QUERY_KEYS } from "@/api/query-keys";
import {
  getSchedules,
  getSchedulesByLocation,
  getScheduleById,
  createSchedule,
  updateSchedule,
  deleteSchedule,
} from "@/api/services/schedule";
import type {
  Schedule,
  CreateScheduleData,
  UpdateScheduleData,
} from "@/types/schedule";
import { queryClient } from "@/lib/query-client";
import { showErrorToast } from "@/lib/toast-utils";

export function useSchedules(locationId?: number) {
  return useQuery<Schedule[]>({
    queryKey: [QUERY_KEYS.GET_SCHEDULES, { locationId }],
    queryFn: () => getSchedules(locationId),
  });
}

export function useSchedulesByLocation(locationId: number | undefined) {
  return useQuery<Schedule[]>({
    queryKey: [QUERY_KEYS.GET_SCHEDULES, "location", locationId],
    queryFn: () => getSchedulesByLocation(locationId!),
    enabled: !!locationId,
  });
}

export function useScheduleById(id: number | undefined) {
  return useQuery<Schedule>({
    queryKey: [QUERY_KEYS.GET_SCHEDULES, id],
    queryFn: () => getScheduleById(id!),
    enabled: !!id,
  });
}

export function useCreateSchedule() {
  return useMutation({
    mutationFn: async (data: CreateScheduleData) => createSchedule(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_SCHEDULES] });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut crea programul.");
    },
  });
}

export function useUpdateSchedule() {
  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: number;
      data: UpdateScheduleData;
    }) => updateSchedule(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_SCHEDULES] });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut actualiza programul.");
    },
  });
}

export function useDeleteSchedule() {
  return useMutation({
    mutationFn: async (id: number) => deleteSchedule(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GET_SCHEDULES] });
    },
    onError: (error) => {
      showErrorToast(error, "Nu s-a putut șterge programul.");
    },
  });
}
