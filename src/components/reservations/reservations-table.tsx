import { useState, Fragment } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  ChevronDown,
  ChevronRight,
  Trash2,
  User,
  Users as UsersIcon,
  CheckCircle2,
  XCircle,
  Clock,
  Loader2,
} from "lucide-react";
import {
  useUpdateReservation,
  useDeleteReservation,
} from "@/api/queries/reservations";
import type { Reservation } from "@/types/reservations";

interface ReservationWithUser extends Reservation {
  user?: { name: string; email: string; phone: string };
}

interface ReservationsTableProps {
  reservations: ReservationWithUser[];
}

const STATUS_CONFIG = {
  PENDING: {
    label: "În așteptare",
    variant: "secondary" as const,
    icon: Clock,
  },
  CONFIRMED: {
    label: "Confirmată",
    variant: "default" as const,
    icon: CheckCircle2,
  },
  CANCELLED: {
    label: "Anulată",
    variant: "outline" as const,
    icon: XCircle,
  },
} as const;

const STATUS_ACTIONS: Record<
  string,
  { label: string; next: "PENDING" | "CONFIRMED" | "CANCELLED" } | null
> = {
  PENDING: { label: "Confirmă", next: "CONFIRMED" },
  CONFIRMED: { label: "Anulează", next: "CANCELLED" },
  CANCELLED: null,
};

export default function ReservationsTable({
  reservations,
}: ReservationsTableProps) {
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});
  const updateMutation = useUpdateReservation();
  const deleteMutation = useDeleteReservation();

  const toggle = (id: number) =>
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  const handleStatusChange = async (
    id: number,
    status: "PENDING" | "CONFIRMED" | "CANCELLED"
  ) => {
    const statusLabel = STATUS_CONFIG[status].label;
    await updateMutation.mutateAsync({ id, data: { status } });
    toast.success(`Rezervarea #${id} a fost ${statusLabel.toLowerCase()}`);
    setExpanded((prev) => ({ ...prev, [id]: false }));
  };

  const handleDelete = async (id: number) => {
    await deleteMutation.mutateAsync(id);
    toast.success(`Rezervarea #${id} a fost ștearsă`);
  };

  const getAction = (current: string) => {
    const action = STATUS_ACTIONS[current];
    return action ?? null;
  };

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-10" />
          <TableHead>ID</TableHead>
          <TableHead>Utilizator</TableHead>
          <TableHead>Persoane</TableHead>
          <TableHead>Data</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right w-[80px]">Acțiuni</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {reservations.length === 0 ? (
          <TableRow>
            <TableCell
              colSpan={7}
              className="text-center text-muted-foreground py-8"
            >
              Nu există rezervări pentru acest eveniment.
            </TableCell>
          </TableRow>
        ) : (
          reservations.map((reservation) => {
            const open = expanded[reservation.id];
            const statusKey = (reservation.status ||
              "PENDING") as keyof typeof STATUS_CONFIG;
            const config = STATUS_CONFIG[statusKey] ?? STATUS_CONFIG.PENDING;
            const action = getAction(reservation.status);

            return (
              <Fragment key={reservation.id}>
                <TableRow
                  className="cursor-pointer hover:bg-accent/50"
                  onClick={() => toggle(reservation.id)}
                >
                  <TableCell>
                    {open ? (
                      <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    )}
                  </TableCell>
                  <TableCell className="text-sm font-mono">
                    #{reservation.id}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-muted-foreground shrink-0" />
                      <span className="truncate">
                        {reservation.user?.name ||
                          reservation.user?.email ||
                          "—"}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <UsersIcon className="h-4 w-4 text-muted-foreground" />
                      <span>{reservation.peopleCount}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {new Date(reservation.createdAt).toLocaleDateString(
                      "ro-RO"
                    )}
                  </TableCell>
                  <TableCell>
                    <div
                      className="flex items-center gap-2"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Badge
                        variant={config.variant}
                        className="text-xs gap-1 whitespace-nowrap"
                      >
                        <config.icon className="h-3 w-3" />
                        {config.label}
                      </Badge>
                      {action && (
                        <Button
                          size="sm"
                          className={`h-7 text-xs font-medium whitespace-nowrap ${
                            action.next === "CONFIRMED"
                              ? "bg-green-600 hover:bg-green-700 text-white"
                              : "bg-red-600 hover:bg-red-700 text-white"
                          }`}
                          onClick={() =>
                            handleStatusChange(reservation.id, action.next)
                          }
                          disabled={updateMutation.isPending}
                        >
                          {updateMutation.isPending ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            action.label
                          )}
                        </Button>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div
                      className="flex items-center justify-end gap-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          if (
                            window.confirm(
                              `Ștergi rezervarea #${reservation.id}?`
                            )
                          ) {
                            handleDelete(reservation.id);
                          }
                        }}
                        disabled={deleteMutation.isPending}
                      >
                        <Trash2 className="h-3.5 w-3.5 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
                {open && (
                  <TableRow key={`${reservation.id}-details`}>
                    <TableCell colSpan={7} className="bg-muted/30 p-4">
                      <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                          <p className="text-sm font-medium text-muted-foreground">
                            Utilizator
                          </p>
                          <div className="text-sm space-y-1">
                            <p>Nume: {reservation.user?.name || "—"}</p>
                            <p>Email: {reservation.user?.email || "—"}</p>
                            <p>Telefon: {reservation.user?.phone || "—"}</p>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <p className="text-sm font-medium text-muted-foreground">
                            Detalii rezervare
                          </p>
                          <div className="text-sm space-y-1">
                            <p>
                              Data:{" "}
                              {new Date(reservation.createdAt).toLocaleString(
                                "ro-RO"
                              )}
                            </p>
                            <p>Persoane: {reservation.peopleCount}</p>
                            <p>Detalii: {reservation.details || "—"}</p>
                            <p>Status: {config.label}</p>
                          </div>
                        </div>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </Fragment>
            );
          })
        )}
      </TableBody>
    </Table>
  );
}
