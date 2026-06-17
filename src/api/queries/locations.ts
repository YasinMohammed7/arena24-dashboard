import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getLocations,
  getFacilities,
  getAmenities,
  getBusinesses,
  createLocation,
  createFacility,
  createAmenity,
  createBusiness,
  createSchedule,
  type BusinessLocation,
  type Facility,
  type Amenity,
  type Business,
  type CreateScheduleRequest,
  deleteLocation,
  deleteBusiness,
  updateLocationSchedule,
  type UpdateLocationScheduleRequest,
  toggleFacilityStatus,
  toggleAmenityStatus,
  updateBusiness,
  updateFacility,
  updateAmenity,
  toggleLocationFacilityStatus,
  toggleLocationAmenityStatus,
  getEvents,
  type BusinessEvent,
  updateEventFacilities,
  updateEvent,
  deleteEvent,
  getEventReservations,
  createEvent,
  updateReservationStatus,
  createReservation,
  type CreateReservationRequest,
  updateReservation,
  deleteReservation,
  getOfferCategories,
  type OfferCategory,
  createOfferCategory,
  getOffers,
  type OfferSummary,
  getOffersByCategory,
  getOffersByLocation,
  createOffer,
  type CreateOfferRequest,
  deleteOffer,
  updateOffer,
  type UpdateOfferRequest,
  updateLocation,
  getLocationById,
  uploadLocationGallery,
} from '@/api/services/locations';

export function useLocations() {
  return useQuery<BusinessLocation[]>({
    queryKey: ['locations'],
    queryFn: getLocations,
  });
}

export function useFacilities() {
  return useQuery<Facility[]>({
    queryKey: ['facilities'],
    queryFn: getFacilities,
  });
}

export function useAmenities() {
  return useQuery<Amenity[]>({
    queryKey: ['amenities'],
    queryFn: getAmenities,
  });
}

export function useEvents() {
  return useQuery<BusinessEvent[]>({
    queryKey: ['events'],
    queryFn: getEvents,
  });
}

export function useUpdateEventFacilities() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vars: { id: number; facilities: string[] }) => updateEventFacilities(vars.id, vars.facilities),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
    },
  });
}

export function useCreateEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
    },
  });
}

export function useUpdateEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Parameters<typeof updateEvent>[1] }) => updateEvent(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
    },
  });
}

export function useDeleteEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
    },
  });
}

export function useEventReservations(eventId: number) {
  return useQuery({
    queryKey: ['event-reservations', eventId],
    queryFn: () => getEventReservations(eventId),
    enabled: !!eventId,
  });
}

export function useBusinesses(options?: { enabled?: boolean }) {
  return useQuery<Business[]>({
    queryKey: ['businesses'],
    queryFn: getBusinesses,
    enabled: options?.enabled ?? true,
  });
}

export function useCreateLocation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createLocation,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['locations'] });
    },
  });
}

export function useCreateFacility() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createFacility,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['facilities'] });
    },
  });
}

export function useCreateAmenity() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createAmenity,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['amenities'] });
    },
  });
}

export function useCreateBusiness() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createBusiness,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['businesses'] });
    },
  });
}

export function useCreateSchedule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateScheduleRequest) => createSchedule(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['locations'] });
    },
  });
}

export function useDeleteLocation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteLocation(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['locations'] });
    },
  });
}

export function useDeleteBusiness() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteBusiness(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['businesses'] });
    },
  });
}

export function useUpdateBusiness() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vars: { id: number; data: { name: string; description: string } }) => updateBusiness(vars.id, vars.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['businesses'] });
    },
  });
}

export function useUpdateLocationSchedule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vars: { id: number; data: UpdateLocationScheduleRequest }) => updateLocationSchedule(vars.id, vars.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['locations'] });
    },
  });
}

export function useToggleFacilityStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => toggleFacilityStatus(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['locations'] });
      queryClient.invalidateQueries({ queryKey: ['facilities'] });
    },
  });
}

export function useToggleAmenityStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (amenity: { id: number; name: string; description: string; iconUrl: string; isActive: boolean; createdAt: string; updatedAt: string; _count: { locations: number } }) => toggleAmenityStatus(amenity as any),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['locations'] });
      queryClient.invalidateQueries({ queryKey: ['amenities'] });
    },
  });
}

// New per-location toggle hooks
export function useToggleLocationFacilityStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vars: { locationId: number; facilityId: number }) => toggleLocationFacilityStatus(vars.locationId, vars.facilityId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['locations'] });
      queryClient.invalidateQueries({ queryKey: ['facilities'] });
    },
  });
}

export function useToggleLocationAmenityStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vars: { locationId: number; amenityId: number }) => toggleLocationAmenityStatus(vars.locationId, vars.amenityId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['locations'] });
      queryClient.invalidateQueries({ queryKey: ['amenities'] });
    },
  });
}


export function useUpdateFacility() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vars: { id: number; data: { name: string } }) => updateFacility(vars.id, vars.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['locations'] });
      queryClient.invalidateQueries({ queryKey: ['facilities'] });
    },
  });
}

export function useUpdateAmenity() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vars: { id: number; data: { name: string; description: string; icon?: File | null } }) => updateAmenity(vars.id, vars.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['locations'] });
      queryClient.invalidateQueries({ queryKey: ['amenities'] });
    },
  });
}

export function useUpdateReservationStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: 'pending' | 'confirmed' | 'cancelled' }) => updateReservationStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['event-reservations'] });
    },
  });
}

export function useCreateReservation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateReservationRequest) => createReservation(data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      if ((variables as any).eventId) {
        queryClient.invalidateQueries({ queryKey: ['event-reservations', (variables as any).eventId] });
      }
    },
  });
}

export function useOfferCategories() {
  return useQuery<OfferCategory[]>({
    queryKey: ['offer-categories'],
    queryFn: getOfferCategories,
  });
}

export function useCreateOfferCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { name: string }) => createOfferCategory(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['offer-categories'] });
    },
  });
}

export function useOffers() {
  return useQuery<OfferSummary[]>({
    queryKey: ['offers'],
    queryFn: () => getOffers(),
  });
}

export function useOffersByCategory(categoryId: number) {
  return useQuery<OfferSummary[]>({
    queryKey: ['offers-by-category', categoryId],
    queryFn: () => getOffersByCategory(categoryId),
    enabled: !!categoryId,
  });
}

export function useOffersWithInactive() {
  return useQuery<OfferSummary[]>({
    queryKey: ['offers', { activeOnly: false }],
    queryFn: () => getOffers(false),
  });
}

export function useOffersByCategoryWithInactive(categoryId: number) {
  return useQuery<OfferSummary[]>({
    queryKey: ['offers-by-category', categoryId, { activeOnly: false }],
    queryFn: () => getOffersByCategory(categoryId, false),
    enabled: !!categoryId,
  });
}

export function useOffersByLocation(locationId: number) {
  return useQuery<OfferSummary[]>({
    queryKey: ['offers-by-location', locationId],
    queryFn: () => getOffersByLocation(locationId, true),
    enabled: !!locationId,
  });
}

export function useOffersByLocationWithInactive(locationId: number) {
  return useQuery<OfferSummary[]>({
    queryKey: ['offers-by-location', locationId, { activeOnly: false }],
    queryFn: () => getOffersByLocation(locationId, false),
    enabled: !!locationId,
  });
}

export function useCreateOffer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateOfferRequest) => createOffer(data),
    onSuccess: (_created, vars) => {
      const v = vars as CreateOfferRequest;
      queryClient.invalidateQueries({ queryKey: ['offers-by-category', v.categoryId] });
      queryClient.invalidateQueries({ queryKey: ['offers-by-category', v.categoryId, { activeOnly: false }] });
      queryClient.invalidateQueries({ queryKey: ['offers-by-location', v.locationId] });
      queryClient.invalidateQueries({ queryKey: ['offers-by-location', v.locationId, { activeOnly: false }] });
    },
  });
}

export function useDeleteOffer(locationId?: number, categoryId?: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteOffer(id),
    onSuccess: () => {
      if (categoryId) {
        queryClient.invalidateQueries({ queryKey: ['offers-by-category', categoryId] });
        queryClient.invalidateQueries({ queryKey: ['offers-by-category', categoryId, { activeOnly: false }] });
      }
      if (locationId) {
        queryClient.invalidateQueries({ queryKey: ['offers-by-location', locationId] });
        queryClient.invalidateQueries({ queryKey: ['offers-by-location', locationId, { activeOnly: false }] });
      }
    },
  });
}

export function useUpdateOffer(locationId?: number, categoryId?: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vars: { id: number; data: UpdateOfferRequest }) => updateOffer(vars.id, vars.data),
    onSuccess: () => {
      if (categoryId) {
        queryClient.invalidateQueries({ queryKey: ['offers-by-category', categoryId] });
        queryClient.invalidateQueries({ queryKey: ['offers-by-category', categoryId, { activeOnly: false }] });
      }
      if (locationId) {
        queryClient.invalidateQueries({ queryKey: ['offers-by-location', locationId] });
        queryClient.invalidateQueries({ queryKey: ['offers-by-location', locationId, { activeOnly: false }] });
      }
    },
  });
}

export function useUpdateReservation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vars: { id: number; data: { peopleCount?: number; details?: string } }) => updateReservation(vars.id, vars.data),
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: ['event-reservations'] });
      if ((vars as any).id) {
        queryClient.invalidateQueries({ queryKey: ['events'] });
      }
    },
  });
}

export function useDeleteReservation(eventId?: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteReservation(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['event-reservations', eventId] });
      queryClient.invalidateQueries({ queryKey: ['events'] });
    },
  });
}

export function useUpdateLocation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vars: { id: number; data: { meniuUrl?: string; name?: string; type?: string; address?: string; contact?: string; capacity?: number; latitude?: number; longitude?: number; experience?: string; description?: string; imageUrl?: string; facilityIds?: number[]; amenityIds?: number[]; } }) => updateLocation(vars.id, vars.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['locations'] });
    },
  });
}

export function useLocation(id?: number) {
  return useQuery<BusinessLocation>({
    queryKey: ['location', id],
    queryFn: () => getLocationById(id as number),
    enabled: !!id,
  });
}

export function useUploadLocationGallery() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vars: { id: number; images: File[] }) => uploadLocationGallery(vars.id, vars.images),
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: ['location', vars.id] });
      queryClient.invalidateQueries({ queryKey: ['locations'] });
    },
  });
} 