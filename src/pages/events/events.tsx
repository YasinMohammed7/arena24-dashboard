import { Calendar } from "lucide-react";
import { useEvents, useDeleteEvent } from "@/api/queries/events";
import EventsTable from "@/components/events/events-table";
import EventFormDialog from "@/components/events/event-form-dialog";
import { useBusiness } from "@/hooks/use-business";

const toImageUrl = (path?: string | null) => {
  if (!path) return null;
  if (path.startsWith("http")) return path;
  const base = import.meta.env.VITE_API_BASE_URL || "";
  return `${base}${path}`;
};

export default function EventsPage() {
  const { data: eventsData, isLoading } = useEvents();
  const { selectedBusinessId } = useBusiness();
  const deleteMutation = useDeleteEvent();

  const filtered = !selectedBusinessId
    ? (eventsData ?? [])
    : (eventsData ?? []).filter((e) => {
        const loc = e.location;
        return loc?.id != null;
      });

  const handleDelete = async (id: number) => {
    await deleteMutation.mutateAsync(id);
  };

  if (isLoading) {
    return <div className="p-6">Se încarcă evenimentele...</div>;
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Calendar className="h-6 w-6 text-primary" />
            Evenimente
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Gestionează evenimentele business-ului tău
          </p>
        </div>
        <EventFormDialog />
      </div>

      <EventsTable
        events={filtered}
        onDelete={handleDelete}
        isDeleting={deleteMutation.isPending}
        toImageUrl={toImageUrl}
      />
    </div>
  );
}
