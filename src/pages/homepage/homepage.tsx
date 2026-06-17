import {
  Home,
  TrendingUp,
  Users,
  Calendar,
  UtensilsCrossed,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useLocations } from "@/api/queries/locations";
import { useEvents } from "@/api/queries/locations";
import { useBusiness } from "@/context/business-context";
import { useMemo } from "react";
import { useEffect, useState } from "react";
// Recharts (asigură-te că ai instalat recharts)
// npm i recharts
import {
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

export default function HomePage() {
  const navigate = useNavigate();
  const { selectedBusinessId } = useBusiness();
  const { data: locationsData, isLoading: loadingLocations } = useLocations();
  const { data: eventsData, isLoading: loadingEvents } = useEvents();

  // Forțează re-randarea la schimbarea lunii, pentru a menține fereastra de 12 luni începând cu luna curentă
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
    // filtrăm după businessul locației evenimentului, dacă avem locațiile în memorie
    const locById = new Map<number, number>();
    (locationsData ?? []).forEach((l) => locById.set(l.id, l.businessId));
    const now = Date.now();
    return events.filter((e) => {
      const belongsToBusiness =
        (locById.get(e.locationId) ?? e.location?.id) &&
        locById.get(e.locationId) === selectedBusinessId;
      if (!belongsToBusiness) return false;
      const end = e?.endHour
        ? new Date(e.endHour).getTime()
        : e?.date
        ? new Date(e.date).getTime()
        : null;
      return end == null || end >= now;
    }).length;
  }, [eventsData, locationsData, selectedBusinessId]);

  // Helpers pentru agregări lunare (ultimele 12 luni, terminând cu luna curentă)
  const monthKey = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  const monthLabel = (key: string) => {
    const [y, m] = key.split("-").map(Number);
    return new Date(y, (m ?? 1) - 1, 1).toLocaleDateString("ro-RO", {
      month: "short",
      year: "numeric",
    });
  };
  const lastMonths = (() => {
    const arr: string[] = [];
    const base = new Date(nowTs);
    for (let i = 0; i < 12; i++) {
      const d = new Date(base.getFullYear(), base.getMonth() + i, 1);
      arr.push(monthKey(d));
    }
    return arr;
  })();

  const eventsMonthly = useMemo(() => {
    const events = eventsData ?? [];
    const locById = new Map<number, number>();
    (locationsData ?? []).forEach((l) => locById.set(l.id, l.businessId));
    const filtered = events.filter(
      (e) =>
        !selectedBusinessId || locById.get(e.locationId) === selectedBusinessId
    );
    const map = new Map<string, number>();
    lastMonths.forEach((k) => map.set(k, 0));
    // Window: from start of current month to end of last month in the sequence
    const base = new Date(nowTs);
    const windowStart = new Date(
      base.getFullYear(),
      base.getMonth(),
      1
    ).getTime();
    const windowEnd = new Date(
      base.getFullYear(),
      base.getMonth() + 12,
      0,
      23,
      59,
      59,
      999
    ).getTime();
    for (const ev of filtered) {
      const d = new Date(ev.date ?? ev.createdAt ?? Date.now());
      const t = d.getTime();
      if (Number.isNaN(t) || t < windowStart || t > windowEnd) continue;
      const k = monthKey(d);
      if (map.has(k)) map.set(k, (map.get(k) || 0) + 1);
    }
    return lastMonths.map((k) => ({
      month: monthLabel(k),
      count: map.get(k) || 0,
    }));
  }, [eventsData, locationsData, selectedBusinessId, nowTs]);

  // Locații pe tip (donut: restaurant vs bar vs altele)
  const locationsByType = useMemo(() => {
    const list = (locationsData ?? []).filter(
      (l) => !selectedBusinessId || l.businessId === selectedBusinessId
    );
    let restaurant = 0,
      bar = 0,
      other = 0;
    list.forEach((l) => {
      const t = String(l.type || "").toLowerCase();
      if (t.includes("restaurant")) restaurant++;
      else if (t.includes("bar")) bar++;
      else other++;
    });
    const data = [
      { name: "Restaurant", value: restaurant, color: "#6366f1" },
      { name: "Bar", value: bar, color: "#22c55e" },
    ];
    return data;
  }, [locationsData, selectedBusinessId]);

  // Sample dashboard data
  const stats = [
    {
      title: "Total Locații",
      value: loadingLocations ? "—" : String(locationsCount),
      change: "",
      icon: <UtensilsCrossed className="h-6 w-6" />,
      trend: "up",
    },
    {
      title: "Evenimente Active",
      value:
        loadingEvents || loadingLocations ? "—" : String(eventsActiveCount),
      change: "",
      icon: <Calendar className="h-6 w-6" />,
      trend: "up",
    },
  ];

  return (
    <div className="container mx-auto p-6">
      <div className="space-y-6">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
            <Home className="h-8 w-8 text-primary" />
            Acasă
          </h1>
          <p className="text-muted-foreground">
            Bine ai venit! Aici găsești o privire de ansamblu asupra platformei
            tale.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="bg-card border border-border rounded-lg p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                  <p className="text-2xl font-bold text-card-foreground">
                    {stat.value}
                  </p>
                  {stat.change ? (
                    <div className="flex items-center gap-1 text-sm">
                      <TrendingUp className="h-4 w-4 text-green-500" />
                      <span className="text-green-500 font-medium">
                        {stat.change}
                      </span>
                      <span className="text-muted-foreground">
                        vs luna trecută
                      </span>
                    </div>
                  ) : null}
                </div>
                <div className="text-primary">{stat.icon}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Charts */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2">
          <div className="bg-card border border-border rounded-lg p-6">
            <h2 className="text-xl font-semibold text-card-foreground mb-2">
              Evenimente active în timp
            </h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={eventsMonthly}
                  margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="count"
                    stroke="#6366f1"
                    strokeWidth={2}
                    dot={{ r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="bg-card border border-border rounded-lg p-6">
            <h2 className="text-xl font-semibold text-card-foreground mb-2">
              Locații pe tip
            </h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip />
                  <Legend verticalAlign="bottom" height={24} />
                  <Pie
                    data={locationsByType}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="45%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={2}
                    stroke="#0f172a"
                    strokeOpacity={0.2}
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {locationsByType.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-card border border-border rounded-lg p-6">
          <h2 className="text-xl font-semibold text-card-foreground mb-4">
            Gestionarea conturilor
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            <Button
              variant="outline"
              className="flex items-center gap-2 h-16"
              onClick={() => navigate("/users")}
            >
              <Users className="h-5 w-5" />
              <div className="text-left">
                <div className="font-medium">Gestionează Utilizatori</div>
                <div className="text-sm opacity-80">
                  Vezi și administrează conturile
                </div>
              </div>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
