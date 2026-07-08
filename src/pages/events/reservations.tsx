import { useParams, useNavigate } from "react-router-dom";
import { useEvents } from "@/api/queries/events";
import { useReservationsByEvent } from "@/api/queries/reservations";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Users } from "lucide-react";
import ReservationsTable from "@/components/reservations/reservations-table";

export default function ReservationsPage() {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();
  const { data: reservations, isLoading } = useReservationsByEvent(
    Number(eventId)
  );
  const { data: events } = useEvents();

  const currentEvent = events?.find((e) => e.id === Number(eventId));

  if (!eventId) {
    return (
      <div className="container mx-auto p-6 text-center py-12">
        <h3 className="text-xl font-semibold">ID eveniment invalid</h3>
        <p className="text-muted-foreground">
          Nu s-a specificat un ID valid pentru eveniment.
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
        <Button variant="ghost" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Înapoi
        </Button>
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Users className="h-6 w-6 text-primary" />
            Rezervări {currentEvent ? `"${currentEvent.name}"` : `#${eventId}`}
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
