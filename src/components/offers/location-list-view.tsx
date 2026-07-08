import { useLocations } from "@/api/queries/locations";
import { useBusiness } from "@/hooks/use-business";
import { MapPin } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function LocationListView() {
  const { data: locations, isLoading } = useLocations();
  const { selectedBusinessId } = useBusiness();
  const navigate = useNavigate();

  const filtered = !selectedBusinessId
    ? (locations ?? [])
    : (locations ?? []).filter((l) => l.businessId === selectedBusinessId);

  return (
    <div className="container mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-bold">Oferte</h1>
      <p className="text-sm text-muted-foreground">
        Alege o locație pentru a gestiona ofertele
      </p>

      {isLoading ? (
        <p className="text-muted-foreground">Se încarcă locațiile...</p>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          Nu există locații pentru business-ul selectat.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((loc) => (
            <button
              key={loc.id}
              className="p-4 rounded-lg border border-border text-left hover:bg-accent/50 transition-colors"
              onClick={() => navigate(`/offers/${loc.id}`)}
            >
              <div className="font-medium">{loc.name}</div>
              <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                <MapPin className="h-4 w-4" />
                {loc.address || "Adresă indisponibilă"}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
