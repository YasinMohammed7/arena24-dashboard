import { useOffersByCategory } from "@/api/queries/offers";
import OffersTable from "./offers-table";

interface OffersListViewProps {
  locationId: number;
  categoryId: number;
}

export default function OffersListView({
  locationId,
  categoryId,
}: OffersListViewProps) {
  const { data: offersData, isLoading } = useOffersByCategory(categoryId, {
    locationId,
    activeOnly: false,
  });

  if (isLoading) {
    return <div className="p-6">Se încarcă ofertele...</div>;
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <OffersTable
        offers={offersData?.data ?? []}
        locationId={locationId}
        categoryId={categoryId}
      />
    </div>
  );
}
