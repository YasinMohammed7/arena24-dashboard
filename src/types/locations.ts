export interface BusinessLocation {
  id: number;
  type: string | null;
  name: string;
  address: string | null;
  contact: string | null;
  capacity: number | null;
  latitude: number | null;
  longitude: number | null;
  experience: string | null;
  amenities: any;
  imageUrl: string | null;
  description: string | null;
  isActive: boolean;
  deletedAt: string | null;
  openingHours: any;
  businessId: number;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
  business?: { id: number; name: string };
  owner?: { id: string; name: string; email: string };
  schedules?: Array<{
    id: number;
    locationId: number;
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    createdAt: string;
    updatedAt: string;
  }>;
  locationFacilities?: Array<{
    id: number;
    facilityId: number;
    locationId: number;
    createdAt: string;
    updatedAt: string;
    isActive?: boolean;
    facility: { id: number; name: string; isActive: boolean };
  }>;
  locationAmenities?: Array<{
    id: number;
    amenityId: number;
    locationId: number;
    createdAt: string;
    updatedAt: string;
    isActive?: boolean;
    amenity: {
      id: number;
      name: string;
      description?: string;
      iconUrl?: string;
      isActive: boolean;
    };
  }>;
  events?: Array<any>;
  Offer?: Array<any>;
  Review?: Array<any>;
  _count?: { managers: number };
  meniuUrl?: string | null;
  media?: Array<{
    id: string;
    url: string;
    altText?: string | null;
    fileName?: string;
    mimeType?: string;
    createdAt?: string;
  }>;
}

export interface CreateLocationData {
  name: string;
  description?: string;
  address?: string;
  phone?: string;
  email?: string;
  businessId: number;
  ownerId?: string;
  cover_image?: File;
}

export interface UpdateLocationData {
  name?: string;
  description?: string;
  address?: string;
  phone?: string;
  email?: string;
  isActive?: boolean;
  meniuUrl?: string;
  type?: string;
  capacity?: number;
  latitude?: number;
  longitude?: number;
  experience?: string;
  imageUrl?: string;
  facilityIds?: number[];
  amenityIds?: number[];
}

export interface LocationGalleryData {
  id: number;
  images: File[];
}
export interface CreateLocationRequest {
  type: "restaurant" | "bar";
  name: string;
  address: string;
  contact: string;
  capacity: number;
  latitude: number;
  longitude: number;
  experience: string;
  cover_image: File;
  description: string;
  businessId: number;
  ownerId: string;
  facilityIds: number[];
  amenityIds: number[];
  meniuUrl?: string;
}
