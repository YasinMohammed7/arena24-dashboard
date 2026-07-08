import { MapPin } from "lucide-react";
import { useLocations, useDeleteLocation } from "@/api/queries/locations";
import LocationsTable from "@/components/locations/locations-table";
import CreateLocationDialog from "@/components/locations/create-location-dialog";
import { useBusiness } from "@/hooks/use-business";

export default function LocationsPage() {
  const { data: locations, isLoading } = useLocations();
  const { selectedBusinessId } = useBusiness();
  const deleteMutation = useDeleteLocation();

  const filtered = !selectedBusinessId
    ? (locations ?? [])
    : (locations ?? []).filter((l) => l.businessId === selectedBusinessId);

  const handleDelete = async (id: number) => {
    await deleteMutation.mutateAsync(id);
  };

  if (isLoading) {
    return <div className="p-6">Se încarcă locațiile...</div>;
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <MapPin className="h-6 w-6 text-primary" />
            Locații
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Gestionează locațiile business-ului tău
          </p>
        </div>
        <CreateLocationDialog />
      </div>

      <LocationsTable
        locations={filtered}
        onDelete={handleDelete}
        isDeleting={deleteMutation.isPending}
      />
    </div>
  );
}
