import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
} from "recharts";
import type { BusinessEvent } from "@/types/events";
import type { BusinessLocation } from "@/types/locations";

interface EventsChartProps {
  events: BusinessEvent[];
  locations: BusinessLocation[];
  selectedBusinessId: number | null;
  nowTs: number;
}

function monthKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function monthLabel(key: string) {
  const [y, m] = key.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, 1).toLocaleDateString("ro-RO", {
    month: "short",
    year: "numeric",
  });
}

export default function EventsChart({
  events,
  locations,
  selectedBusinessId,
  nowTs,
}: EventsChartProps) {
  const lastMonths = useMemo(() => {
    const arr: string[] = [];
    const base = new Date(nowTs);
    for (let i = 11; i >= 0; i--) {
      const d = new Date(base.getFullYear(), base.getMonth() - i, 1);
      arr.push(monthKey(d));
    }
    return arr;
  }, [nowTs]);

  const data = useMemo(() => {
    const locById = new Map<number, number>();
    locations.forEach((l) => locById.set(l.id, l.businessId));

    const filtered = events.filter(
      (e) =>
        !selectedBusinessId || locById.get(e.locationId) === selectedBusinessId
    );

    const map = new Map<string, number>();
    lastMonths.forEach((k) => map.set(k, 0));

    const base = new Date(nowTs);
    const windowStart = new Date(
      base.getFullYear(),
      base.getMonth() - 11,
      1
    ).getTime();
    const windowEnd = new Date(
      base.getFullYear(),
      base.getMonth() + 1,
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
  }, [events, locations, selectedBusinessId, lastMonths, nowTs]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Evenimente în timp</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
              margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="count"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                dot={{ r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
