import { Home, Users, Calendar, UtensilsCrossed } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { useLocations } from "@/api/queries/locations";
import { useEvents } from "@/api/queries/events";
import { useBusiness } from "@/hooks/use-business";
import { useMemo, useEffect, useState } from "react";
import StatsCard from "@/components/dashboard/stats-card";
import EventsChart from "@/components/dashboard/events-chart";
import LocationTypesChart from "@/components/dashboard/location-types-chart";

export default function HomePage() {
  const navigate = useNavigate();
  const { selectedBusinessId } = useBusiness();
  const { data: locationsData, isLoading: loadingLocations } = useLocations();
  const { data: eventsData, isLoading: loadingEvents } = useEvents();

  const [nowTs, setNowTs] = useState<number>(Date.now());
  useEffect(() => {
    const now = new Date();
    const nextMonthStart = new Date(
      now.getFullYear(),
      now.getMonth() + 1,
      1
    ).getTime();
    const timeoutMs = Math.max(1000, nextMonthStart - Date.now());
    const t = setTimeout(() => setNowTs(Date.now()), timeoutMs);
    return () => clearTimeout(t);
  }, [nowTs]);

  const locationsCount = useMemo(() => {
    const list = locationsData ?? [];
    return selectedBusinessId
      ? list.filter((l) => l.businessId === selectedBusinessId).length
      : list.length;
  }, [locationsData, selectedBusinessId]);

  const eventsActiveCount = useMemo(() => {
    const events = eventsData ?? [];
    if (!selectedBusinessId) {
      const now = Date.now();
      return events.filter((e) => {
        const end = e?.endHour
          ? new Date(e.endHour).getTime()
          : e?.date
            ? new Date(e.date).getTime()
            : null;
        return end == null || end >= now;
      }).length;
    }
    const locById = new Map<number, number>();
    (locationsData ?? []).forEach((l) => locById.set(l.id, l.businessId));
    const now = Date.now();
    return events.filter((e) => {
      if (locById.get(e.locationId) !== selectedBusinessId) return false;
      const end = e?.endHour
        ? new Date(e.endHour).getTime()
        : e?.date
          ? new Date(e.date).getTime()
          : null;
      return end == null || end >= now;
    }).length;
  }, [eventsData, locationsData, selectedBusinessId]);

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <Home className="h-8 w-8 text-primary" />
          Acasă
        </h1>
        <p className="text-muted-foreground mt-1">
          Bine ai venit! O privire de ansamblu asupra platformei tale.
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2">
        <StatsCard
          title="Total Locații"
          value={loadingLocations ? "—" : String(locationsCount)}
          icon={<UtensilsCrossed className="h-6 w-6" />}
        />
        <StatsCard
          title="Evenimente Active"
          value={
            loadingEvents || loadingLocations ? "—" : String(eventsActiveCount)
          }
          icon={<Calendar className="h-6 w-6" />}
        />
      </div>

      {/* Charts */}
      <div className="grid gap-6 md:grid-cols-2">
        <EventsChart
          events={eventsData ?? []}
          locations={locationsData ?? []}
          selectedBusinessId={selectedBusinessId}
          nowTs={nowTs}
        />
        <LocationTypesChart
          locations={locationsData ?? []}
          selectedBusinessId={selectedBusinessId}
        />
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Acces rapid</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <Button
              variant="outline"
              className="flex items-center gap-3 h-16 justify-start"
              onClick={() => navigate("/users")}
            >
              <Users className="h-5 w-5 shrink-0" />
              <div className="text-left">
                <div className="font-medium">Utilizatori</div>
                <div className="text-sm text-muted-foreground">
                  Gestionează conturile
                </div>
              </div>
            </Button>
            <Button
              variant="outline"
              className="flex items-center gap-3 h-16 justify-start"
              onClick={() => navigate("/events")}
            >
              <Calendar className="h-5 w-5 shrink-0" />
              <div className="text-left">
                <div className="font-medium">Evenimente</div>
                <div className="text-sm text-muted-foreground">
                  Vezi și administrează
                </div>
              </div>
            </Button>
            <Button
              variant="outline"
              className="flex items-center gap-3 h-16 justify-start"
              onClick={() => navigate("/locations")}
            >
              <UtensilsCrossed className="h-5 w-5 shrink-0" />
              <div className="text-left">
                <div className="font-medium">Locații</div>
                <div className="text-sm text-muted-foreground">
                  Gestionează locațiile
                </div>
              </div>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
