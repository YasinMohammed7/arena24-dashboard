import { useParams, useNavigate } from "react-router-dom";
import { useLocations } from "@/api/queries/locations";
import { useReservationsByLocation } from "@/api/queries/reservations";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Calendar } from "lucide-react";
import ReservationsTable from "@/components/reservations/reservations-table";

export default function LocationReservationsPage() {
  const { locationId } = useParams<{ locationId: string }>();
  const navigate = useNavigate();
  const { data: reservations, isLoading } = useReservationsByLocation(
    Number(locationId)
  );
  const { data: locations } = useLocations();

  const location = locations?.find((l) => l.id === Number(locationId));

  if (!locationId) {
    return (
      <div className="container mx-auto p-6 text-center py-12">
        <h3 className="text-xl font-semibold">ID locație invalid</h3>
        <p className="text-muted-foreground">
          Nu s-a specificat un ID valid pentru locație.
        </p>
      </div>
    );
  }

  if (isLoading) {
    return <div className="p-6">Se încarcă rezervările...</div>;
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" onClick={() => navigate(`/locations`)}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Înapoi
        </Button>
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Calendar className="h-6 w-6 text-primary" />
            Rezervări {location ? `"${location.name}"` : `#${locationId}`}
          </h1>
          <p className="text-sm text-muted-foreground">
            {reservations?.length ?? 0} rezervări
          </p>
        </div>
      </div>

      <div className="rounded-md border">
        <ReservationsTable reservations={reservations ?? []} />
      </div>
    </div>
  );
}
