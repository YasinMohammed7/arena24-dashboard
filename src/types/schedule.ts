export interface Schedule {
  id: number;
  locationId: number;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateScheduleData {
  locationId: number;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
}

export interface UpdateScheduleData {
  dayOfWeek?: number;
  startTime?: string;
  endTime?: string;
}
