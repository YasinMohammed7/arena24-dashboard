export interface Offer {
  id: number;
  name: string;
  description: string | null;
  image: string | null;
  startDate: string;
  endDate: string;
  discount: number | null;
  location: { id: number; name: string; type: string; address: string };
  category: { id: number; name: string };
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOfferData {
  name: string;
  description?: string;
  startDate: string;
  endDate: string;
  discount?: number;
  locationId?: number;
  categoryId: number;
  cover?: File;
}

export interface UpdateOfferData {
  name?: string;
  description?: string;
  startDate?: string;
  endDate?: string;
  discount?: number;
  locationId?: number;
  categoryId?: number;
  cover?: File | null;
}

export interface OfferStats {
  totalOffers: number;
  activeOffers: number;
  expiredOffers: number;
  upcomingOffers: number;
  offersByCategory: Array<{ category: string; count: number }>;
}
