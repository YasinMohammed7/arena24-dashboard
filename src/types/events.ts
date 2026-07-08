export interface BusinessEventIncludedOption {
  id: number;
  name: string;
  eventId: number;
}

export interface BusinessEventRequirement {
  id: number;
  name: string;
  eventId: number;
}

export interface BusinessEvent {
  id: number;
  name: string;
  description: string;
  date: string;
  startHour: string;
  endHour: string;
  address: string;
  price: string;
  maxPeople: number;
  imageUrl: string | null;
  locationId: number;
  createdAt: string;
  updatedAt: string;
  location: { id: number; name: string; address: string };
  facilities: any[];
  includedOptions: BusinessEventIncludedOption[];
  requirements: BusinessEventRequirement[];
  _count: { reservations: number };
}

export interface CreateEventData {
  name: string;
  description: string;
  date: string;
  startHour: string;
  endHour: string;
  address: string;
  price: string;
  maxPeople: number;
  cover?: File;
  locationId?: number;
  facilityIds?: number[];
  includedOptions?: string[];
  requirements?: string[];
}

export interface UpdateEventData {
  name?: string;
  description?: string;
  date?: string;
  startHour?: string;
  endHour?: string;
  address?: string;
  price?: string;
  maxPeople?: number;
  cover?: File | null;
  locationId?: number;
  facilityIds?: number[];
  includedOptions?: string[];
  requirements?: string[];
}
