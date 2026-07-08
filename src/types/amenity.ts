export interface Amenity {
  id: number;
  name: string;
  description?: string;
  iconUrl?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: { locations: number };
}

export interface CreateAmenityData {
  name: string;
  description?: string;
  isActive?: boolean;
  icon?: File;
}

export interface UpdateAmenityData {
  name?: string;
  description?: string;
  isActive?: boolean;
  icon?: File | null;
}
