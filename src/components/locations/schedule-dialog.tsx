import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Trash2, Clock, Loader2, Plus } from "lucide-react";
import {
  useSchedulesByLocation,
  useCreateSchedule,
  useDeleteSchedule,
} from "@/api/queries/schedule";

const DAYS = [
  { value: 1, label: "Luni" },
  { value: 2, label: "Marți" },
  { value: 3, label: "Miercuri" },
  { value: 4, label: "Joi" },
  { value: 5, label: "Vineri" },
  { value: 6, label: "Sâmbătă" },
  { value: 7, label: "Duminică" },
];

const DAY_MAP: Record<string, number> = {
  MONDAY: 1,
  MON: 1,
  TUESDAY: 2,
  TUE: 2,
  WEDNESDAY: 3,
  WED: 3,
  THURSDAY: 4,
  THU: 4,
  FRIDAY: 5,
  FRI: 5,
  SATURDAY: 6,
  SAT: 6,
  SUNDAY: 7,
  SUN: 7,
};

function toDayNumber(day: string | number): number {
  if (typeof day === "number") return day;
  return DAY_MAP[day.toUpperCase()] ?? 1;
}

function toDayLabel(day: number): string {
  return DAYS.find((d) => d.value === day)?.label ?? `Ziua ${day}`;
}

interface ScheduleDialogProps {
  locationId: number;
}

export default function ScheduleDialog({ locationId }: ScheduleDialogProps) {
  const [open, setOpen] = useState(false);
  const { data: schedules, isLoading } = useSchedulesByLocation(locationId);
  const createMutation = useCreateSchedule();
  const deleteMutation = useDeleteSchedule();
  const [newDay, setNewDay] = useState(1);
  const [newStart, setNewStart] = useState("09:00");
  const [newEnd, setNewEnd] = useState("17:00");

  useEffect(() => {
    if (open) {
      setNewDay(1);
      setNewStart("09:00");
      setNewEnd("17:00");
    }
  }, [open]);

  const handleCreate = async () => {
    await createMutation.mutateAsync({
      locationId,
      dayOfWeek: newDay,
      startTime: newStart,
      endTime: newEnd,
    });
  };

  const handleDelete = async (id: number) => {
    await deleteMutation.mutateAsync(id);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
          <Clock className="h-3.5 w-3.5 mr-1.5" />
          Program
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Programul locației</DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="space-y-4 pt-2">
            {/* Existing schedule */}
            <div className="space-y-2">
              {(schedules ?? []).length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  Nu există program setat pentru această locație.
                </p>
              ) : (
                <div className="space-y-2">
                  {schedules
                    ?.slice()
                    .sort(
                      (a, b) =>
                        toDayNumber(a.dayOfWeek) - toDayNumber(b.dayOfWeek)
                    )
                    .map((s) => (
                      <div
                        key={s.id}
                        className="flex items-center gap-2 p-2 rounded border border-border"
                      >
                        <span className="text-sm font-medium w-24">
                          {toDayLabel(toDayNumber(s.dayOfWeek))}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {s.startTime} - {s.endTime}
                        </span>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="ml-auto"
                          onClick={() => handleDelete(s.id)}
                          disabled={deleteMutation.isPending}
                        >
                          <Trash2 className="h-3.5 w-3.5 text-destructive" />
                        </Button>
                      </div>
                    ))}
                </div>
              )}
            </div>

            {/* Add new */}
            <div className="border-t border-border pt-4 space-y-3">
              <p className="text-sm font-medium">Adaugă program</p>
              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <Label className="text-xs">Ziua</Label>
                  <select
                    className="w-full h-10 text-sm bg-background border border-border rounded-md px-3"
                    value={newDay}
                    onChange={(e) => setNewDay(Number(e.target.value))}
                  >
                    {DAYS.map((d) => (
                      <option key={d.value} value={d.value}>
                        {d.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Început</Label>
                  <Input
                    type="time"
                    value={newStart}
                    onChange={(e) => setNewStart(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Sfârșit</Label>
                  <Input
                    type="time"
                    value={newEnd}
                    onChange={(e) => setNewEnd(e.target.value)}
                  />
                </div>
              </div>
              <Button
                size="sm"
                onClick={handleCreate}
                disabled={createMutation.isPending}
              >
                {createMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4 mr-1" />
                )}
                Adaugă
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
