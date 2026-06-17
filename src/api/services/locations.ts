import api from '@/api/axios-config';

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
  schedule?: Array<{
    id: number;
    locationId: number;
    dayOfWeek: string;
    startTime: string;
    endTime: string;
    createdAt: string;
    updatedAt: string;
  }>;
  LocationFacility?: Array<{
    id: number;
    facilityId: number;
    locationId: number;
    createdAt: string;
    updatedAt: string;
    isActive?: boolean;
    facility: { id: number; name: string; isActive: boolean };
  }>;
  LocationAmenity?: Array<{
    id: number;
    amenityId: number;
    locationId: number;
    createdAt: string;
    updatedAt: string;
    isActive?: boolean;
    amenity: { id: number; name: string; description?: string; iconUrl?: string; isActive: boolean };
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

export interface Facility {
  id: number;
  name: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  _count: { locations: number };
}

export interface Amenity {
  id: number;
  name: string;
  description: string;
  iconUrl: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  _count: { locations: number };
}

export interface BusinessEventIncludedOption { id: number; name: string; eventId: number; }
export interface BusinessEventRequirement { id: number; name: string; eventId: number; }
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

export interface CreateLocationRequest {
  type: 'restaurant' | 'bar';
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
  meniuUrl?: string; // optional text link
}

export interface CreateFacilityRequest {
  name: string;
}

export interface CreateAmenityRequest {
  name: string;
  description: string;
  icon: File;
}

export interface Business {
  id: number;
  name: string;
  description: string;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBusinessRequest { name: string; description: string; }
export async function createBusiness(data: CreateBusinessRequest): Promise<Business> {
  const res = await api.post('/api/business', data);
  return res.data as Business;
}

export async function getLocations(): Promise<BusinessLocation[]> {
  const res = await api.get('/api/business/locations');
  console.log("Create location response:", res.data);
  return res.data as BusinessLocation[];
}

export async function getLocationById(id: number): Promise<BusinessLocation> {
  const res = await api.get(`/api/business/locations/${id}`);
  return res.data as BusinessLocation;
}

export async function uploadLocationGallery(id: number, images: File[]) {
  const form = new FormData();
  images.forEach(file => form.append('images', file, file.name));
  const res = await api.post(`/api/business/locations/${id}/gallery`, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
}

export async function getFacilities(): Promise<Facility[]> {
  const res = await api.get('/api/business/facility');
  return res.data as Facility[];
}

export async function getAmenities(): Promise<Amenity[]> {
  const res = await api.get('/api/business/amenity');
  return res.data as Amenity[];
}

export async function getEvents(): Promise<BusinessEvent[]> {
  const res = await api.get('/api/business/events');
  return res.data as BusinessEvent[];
}

export async function createLocation(data: CreateLocationRequest): Promise<BusinessLocation> {
  const formData = new FormData();
  formData.append('type', data.type);
  formData.append('name', data.name);
  formData.append('address', data.address);
  formData.append('contact', data.contact);
  formData.append('capacity', data.capacity.toString());
  formData.append('latitude', data.latitude.toString());
  formData.append('longitude', data.longitude.toString());
  formData.append('experience', data.experience);
  formData.append('cover_image', data.cover_image);
  formData.append('description', data.description);
  formData.append('businessId', data.businessId.toString());
  formData.append('ownerId', data.ownerId);
  if (data.meniuUrl) formData.append('meniuUrl', data.meniuUrl);
  data.facilityIds.forEach(id => formData.append('facilityIds[]', id.toString()));
  data.amenityIds.forEach(id => formData.append('amenityIds[]', id.toString()));

  const res = await api.post('/api/business/locations', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });

  return res.data as BusinessLocation;
}

export async function createFacility(data: CreateFacilityRequest): Promise<Facility> {
  const res = await api.post('/api/business/facility', data);
  return res.data as Facility;
}

export async function createAmenity(data: CreateAmenityRequest): Promise<Amenity> {
  const formData = new FormData();
  formData.append('name', data.name);
  formData.append('description', data.description);
  formData.append('icon', data.icon);

  const res = await api.post('/api/business/amenity', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return res.data as Amenity;
}

export async function getBusinesses(): Promise<Business[]> {
  try {
    // Try the user-specific endpoint first
    const res = await api.get('/api/business/my-businesses');
    console.log("Businesses response:", res.data);
    return Array.isArray(res.data) ? res.data : [];
  } catch (error) {
    console.error("Error fetching businesses from my-businesses:", error);

    // Fallback to general business endpoint
    try {
      const res = await api.get('/api/business');
      console.log("Fallback businesses response:", res.data);
      return Array.isArray(res.data) ? res.data : [];
    } catch (fallbackError) {
      console.error("Error fetching businesses from fallback:", fallbackError);
      return [];
    }
  }
}

export interface CreateScheduleRequest {
  locationId: number;
  dayOfWeek: string;
  startTime: string; // HH:mm
  endTime: string;   // HH:mm
}

export async function createSchedule(data: CreateScheduleRequest) {
  const res = await api.post('/api/business/schedule', data);
  return res.data;
}

export async function deleteLocation(id: number): Promise<void> {
  await api.delete(`/api/business/locations/${id}`);
}

export async function deleteBusiness(id: number): Promise<void> {
  await api.delete(`/api/business/business/${id}`);
}

export async function updateBusiness(id: number, data: { name: string; description: string }): Promise<Business> {
  const res = await api.patch(`/api/business/business/${id}`, data);
  return res.data as Business;
}

export interface UpdateLocationScheduleItem {
  dayOfWeek: string;
  startTime: string; // HH:mm
  endTime: string;   // HH:mm
}

export interface UpdateLocationScheduleRequest {
  schedule: UpdateLocationScheduleItem[];
}

export async function updateLocationSchedule(id: number, data: UpdateLocationScheduleRequest): Promise<void> {
  await api.patch(`/api/business/locations/${id}`, { schedules: data.schedule });
}

export async function toggleFacilityStatus(id: number): Promise<void> {
  await api.patch(`/api/business/facility/${id}/toggle-status`);
}

export async function toggleAmenityStatus(amenity: Amenity): Promise<Amenity> {
  const payload = { ...amenity, isActive: !amenity.isActive };
  const res = await api.patch(`/api/business/amenity/${amenity.id}/toggle-status`, payload);
  return res.data as Amenity;
}

// Add per-location toggle endpoints to avoid global status changes
export async function toggleLocationFacilityStatus(locationId: number, facilityId: number): Promise<void> {
  await api.patch(`/api/business/locations/${locationId}/facility/${facilityId}/toggle-status`);
}

export async function toggleLocationAmenityStatus(locationId: number, amenityId: number): Promise<void> {
  await api.patch(`/api/business/locations/${locationId}/amenity/${amenityId}/toggle-status`);
}

export async function updateFacility(id: number, data: { name: string }): Promise<Facility> {
  const res = await api.patch(`/api/business/facility/${id}`, data);
  return res.data as Facility;
}

export async function updateEventFacilities(id: number, facilities: string[]): Promise<BusinessEvent> {
  const res = await api.patch(`/api/business/events/${id}`, { facilities });
  return res.data as BusinessEvent;
}

export async function updateEvent(id: number, data: { name?: string; description?: string; date?: string; startHour?: string; endHour?: string; address?: string; price?: string; maxPeople?: number; cover?: File | null; locationId?: number; includedOptions?: string[]; requirements?: string[] }): Promise<BusinessEvent> {
  const form = new FormData();
  if (data.name !== undefined) form.append('name', data.name);
  if (data.description !== undefined) form.append('description', data.description);
  if (data.date !== undefined) form.append('date', data.date);
  if (data.startHour !== undefined) form.append('startHour', data.startHour);
  if (data.endHour !== undefined) form.append('endHour', data.endHour);
  if (data.address !== undefined) form.append('address', data.address);
  if (data.price !== undefined) form.append('price', data.price);
  if (data.maxPeople !== undefined) form.append('maxPeople', String(data.maxPeople));
  if (data.cover) form.append('cover', data.cover);
  if (data.locationId !== undefined) form.append('locationId', String(data.locationId));
  if (data.includedOptions) data.includedOptions.forEach(v => form.append('includedOptions[]', v));
  if (data.requirements) data.requirements.forEach(v => form.append('requirements[]', v));

  const res = await api.patch(`/api/business/events/${id}`, form, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return res.data as BusinessEvent;
}

export async function deleteEvent(id: number): Promise<void> {
  await api.delete(`/api/business/events/${id}`);
}

export async function getEventReservations(eventId: number): Promise<any[]> {
  const res = await api.get(`/api/business/reservation/by-event/${eventId}`);
  return res.data;
}

export async function createEvent(data: { name: string; description: string; date: string; startHour: string; endHour: string; address: string; price: string; maxPeople: number; cover: File; locationId?: number | null; locationName?: string; includedOptions: string[]; requirements: string[]; }): Promise<BusinessEvent> {
  const form = new FormData();
  form.append('name', data.name);
  form.append('description', data.description);
  form.append('date', data.date);
  form.append('startHour', data.startHour);
  form.append('endHour', data.endHour);
  form.append('address', data.address);
  form.append('price', data.price);
  form.append('maxPeople', String(data.maxPeople));
  form.append('cover', data.cover);
  if (data.locationId != null) {
    form.append('locationId', String(data.locationId));
  }
  if (data.locationName) {
    form.append('locationName', data.locationName);
  }
  data.includedOptions.forEach(v => form.append('includedOptions[]', v));
  data.requirements.forEach(v => form.append('requirements[]', v));
  const res = await api.post('/api/business/events', form, { headers: { 'Content-Type': 'multipart/form-data' } });
  return res.data as BusinessEvent;
}

export async function updateAmenity(id: number, data: { name: string; description: string; icon?: File | null }): Promise<Amenity> {
  const form = new FormData();
  form.append('name', data.name);
  form.append('description', data.description);
  if (data.icon) form.append('icon', data.icon);
  const res = await api.patch(`/api/business/amenity/${id}`, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data as Amenity;
}

export async function updateReservationStatus(id: number, status: 'pending' | 'confirmed' | 'cancelled') {
  const res = await api.patch(`/api/business/reservation/${id}`, { status });
  return res.data;
}

export interface CreateReservationRequest {
  peopleCount: number;
  eventId: number;
  details?: string;
}

export async function createReservation(data: CreateReservationRequest) {
  const res = await api.post('/api/business/reservation', data);
  return res.data;
}

export async function updateReservation(id: number, data: { peopleCount?: number; details?: string }) {
  const payload: any = {};
  if (typeof data.peopleCount === 'number') payload.peopleCount = data.peopleCount;
  if (typeof data.details === 'string') payload.details = data.details;
  const res = await api.patch(`/api/business/reservation/${id}`, payload);
  return res.data;
}

export async function deleteReservation(id: number): Promise<void> {
  await api.delete(`/api/business/reservation/${id}`);
}

export interface OfferCategory {
  id: number;
  name: string;
  offerCount: number;
  createdAt: string;
  updatedAt: string;
}

export async function getOfferCategories(): Promise<OfferCategory[]> {
  const res = await api.get('/api/business/offer-categories');
  const data = (res.data && Array.isArray(res.data.data)) ? res.data.data : (Array.isArray(res.data) ? res.data : []);
  return data as OfferCategory[];
}

export async function createOfferCategory(payload: { name: string }): Promise<OfferCategory> {
  const res = await api.post('/api/business/offer-categories', payload);
  // some backends wrap created resource, normalize
  return (res.data?.data ?? res.data) as OfferCategory;
}

export interface OfferSummary {
  id: number;
  name: string;
  description: string;
  image: string | null;
  startDate: string;
  endDate: string;
  discount: number;
  location: { id: number; name: string; type: string; address: string };
  category: { id: number; name: string };
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export async function getOffers(activeOnly?: boolean): Promise<OfferSummary[]> {
  const res = await api.get('/api/business/offers', { params: typeof activeOnly === 'boolean' ? { activeOnly } : undefined });
  const data = (res.data && Array.isArray(res.data.data)) ? res.data.data : (Array.isArray(res.data) ? res.data : []);
  return data as OfferSummary[];
}

export async function getOffersByCategory(categoryId: number, activeOnly?: boolean): Promise<OfferSummary[]> {
  const res = await api.get(`/api/business/offers/category/${categoryId}`, { params: typeof activeOnly === 'boolean' ? { activeOnly } : undefined });
  const data = (res.data && Array.isArray(res.data.data)) ? res.data.data : (Array.isArray(res.data) ? res.data : []);
  return data as OfferSummary[];
}

export async function getOffersByLocation(locationId: number, activeOnly?: boolean): Promise<OfferSummary[]> {
  const res = await api.get(`/api/business/offers/location/${locationId}`, { params: typeof activeOnly === 'boolean' ? { activeOnly } : undefined });
  const data = (res.data && Array.isArray(res.data.data)) ? res.data.data : (Array.isArray(res.data) ? res.data : []);
  return data as OfferSummary[];
}

export interface CreateOfferRequest {
  name: string;
  description: string;
  cover: File;
  startDate: string; // yyyy-mm-dd
  endDate: string;   // yyyy-mm-dd
  discount: number;
  locationId: number;
  categoryId: number;
}

export async function createOffer(data: CreateOfferRequest): Promise<OfferSummary> {
  const form = new FormData();
  form.append('name', data.name);
  form.append('description', data.description);
  form.append('cover', data.cover);
  form.append('startDate', data.startDate);
  form.append('endDate', data.endDate);
  form.append('discount', String(data.discount));
  form.append('locationId', String(data.locationId));
  form.append('categoryId', String(data.categoryId));
  const res = await api.post('/api/business/offers', form, { headers: { 'Content-Type': 'multipart/form-data' } });
  const payload = res.data?.data ?? res.data;
  return payload as OfferSummary;
}

export async function deleteOffer(id: number): Promise<void> {
  await api.delete(`/api/business/offers/${id}`);
}

export interface UpdateOfferRequest {
  name?: string;
  description?: string;
  image?: File | null;
  startDate?: string;
  endDate?: string;
  discount?: number;
  locationId?: number;
  categoryId?: number;
}

export async function updateOffer(id: number, data: UpdateOfferRequest): Promise<OfferSummary> {
  if (data.image) {
    const form = new FormData();
    if (data.name !== undefined) form.append('name', data.name);
    if (data.description !== undefined) form.append('description', data.description);
    form.append('cover', data.image);
    if (data.startDate !== undefined) form.append('startDate', data.startDate);
    if (data.endDate !== undefined) form.append('endDate', data.endDate);
    if (data.discount !== undefined) form.append('discount', String(data.discount));
    if (data.locationId !== undefined) form.append('locationId', String(data.locationId));
    if (data.categoryId !== undefined) form.append('categoryId', String(data.categoryId));
    const res = await api.patch(`/api/business/offers/${id}`, form, { headers: { 'Content-Type': 'multipart/form-data' } });
    const payload = res.data?.data ?? res.data;
    return payload as OfferSummary;
  } else {
    const jsonBody: any = {};
    if (data.name !== undefined) jsonBody.name = data.name;
    if (data.description !== undefined) jsonBody.description = data.description;
    if (data.startDate !== undefined) jsonBody.startDate = data.startDate;
    if (data.endDate !== undefined) jsonBody.endDate = data.endDate;
    if (data.discount !== undefined) jsonBody.discount = data.discount;
    if (data.locationId !== undefined) jsonBody.locationId = data.locationId;
    if (data.categoryId !== undefined) jsonBody.categoryId = data.categoryId;
    const res = await api.patch(`/api/business/offers/${id}`, jsonBody);
    const payload = res.data?.data ?? res.data;
    return payload as OfferSummary;
  }
}

export async function updateLocation(id: number, data: { meniuUrl?: string; name?: string; type?: string; address?: string; contact?: string; capacity?: number; latitude?: number; longitude?: number; experience?: string; description?: string; imageUrl?: string; facilityIds?: number[]; amenityIds?: number[]; }): Promise<BusinessLocation> {
  const res = await api.patch(`/api/business/locations/${id}`, data);
  return res.data as BusinessLocation;
} 