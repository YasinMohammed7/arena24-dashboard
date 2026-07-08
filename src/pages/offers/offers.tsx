import { useParams } from "react-router-dom";
import LocationListView from "@/components/offers/location-list-view";
import CategoryListView from "@/components/offers/category-list-view";
import OffersListView from "@/components/offers/offers-list-view";

export default function OffersPage() {
  const { locationId, categoryId } = useParams<{
    locationId: string;
    categoryId: string;
  }>();

  if (locationId && categoryId) {
    return (
      <OffersListView
        locationId={Number(locationId)}
        categoryId={Number(categoryId)}
      />
    );
  }

  if (locationId) {
    return <CategoryListView locationId={Number(locationId)} />;
  }

  return <LocationListView />;
}
