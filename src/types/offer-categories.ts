export interface OfferCategory {
  id: number;
  name: string;
  offerCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOfferCategoryData {
  name: string;
}

export interface UpdateOfferCategoryData {
  name?: string;
}

export interface OfferCategoryStats {
  totalCategories: number;
  categoriesWithActiveOffers: number;
  categoryDistribution: Array<{
    category: string;
    totalOffers: number;
    activeOffers: number;
  }>;
}
