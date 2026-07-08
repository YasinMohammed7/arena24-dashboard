export interface Business {
  id: number;
  name: string;
  description?: string;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBusinessData {
  name: string;
  description?: string;
}

export interface UpdateBusinessData {
  name?: string;
  description?: string;
}

export interface BusinessStats {
  totalLocations: number;
  activeLocations: number;
  totalStaff: number;
  businessAge: number;
}

export interface PaginatedBusinesses {
  data: Business[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
