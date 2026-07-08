export interface Reservation {
  id: number;
  peopleCount: number;
  details?: string;
  status: "PENDING" | "CONFIRMED" | "CANCELLED";
  eventId?: number;
  locationId?: number;
  userId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateReservationData {
  peopleCount: number;
  details?: string;
  status?: "PENDING" | "CONFIRMED" | "CANCELLED";
  eventId?: number;
  locationId?: number;
}

export interface UpdateReservationData {
  peopleCount?: number;
  details?: string;
  status?: "PENDING" | "CONFIRMED" | "CANCELLED";
}
