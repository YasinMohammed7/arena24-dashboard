export interface Facility {
  id: number;
  name: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: { locations: number };
}

export interface CreateFacilityData {
  name: string;
  isActive?: boolean;
}

export interface UpdateFacilityData {
  name?: string;
  isActive?: boolean;
}
