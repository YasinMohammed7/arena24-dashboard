import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ResponsiveContainer,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import type { BusinessLocation } from "@/types/locations";

const COLORS = [
  "hsl(var(--primary))",
  "#22c55e",
  "hsl(var(--muted-foreground))",
];

interface LocationTypesChartProps {
  locations: BusinessLocation[];
  selectedBusinessId: number | null;
}

export default function LocationTypesChart({
  locations,
  selectedBusinessId,
}: LocationTypesChartProps) {
  const data = useMemo(() => {
    const list = locations.filter(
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
    return [
      { name: "Restaurant", value: restaurant, color: COLORS[0] },
      { name: "Bar", value: bar, color: COLORS[1] },
      { name: "Altele", value: other, color: COLORS[2] },
    ].filter((d) => d.value > 0);
  }, [locations, selectedBusinessId]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Locații pe tip</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Tooltip />
              <Legend verticalAlign="bottom" height={24} />
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="45%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={2}
                label={({ name, value }) => `${name}: ${value}`}
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
