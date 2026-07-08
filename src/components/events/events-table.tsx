import { useState, Fragment } from "react";
import { useNavigate } from "react-router-dom";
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
import {
  Calendar,
  Trash2,
  ArrowRight,
  ChevronDown,
  ChevronRight,
  Loader2,
} from "lucide-react";
import type { BusinessEvent } from "@/types/events";
import EventFormDialog from "./event-form-dialog";

interface EventsTableProps {
  events: BusinessEvent[];
  onDelete: (id: number) => void;
  isDeleting: boolean;
  toImageUrl: (path?: string | null) => string | null;
}

export default function EventsTable({
  events,
  onDelete,
  isDeleting,
  toImageUrl,
}: EventsTableProps) {
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});

  const toggle = (id: number) =>
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-10" />
          <TableHead>Nume</TableHead>
          <TableHead>Data</TableHead>
          <TableHead>Locație</TableHead>
          <TableHead>Preț</TableHead>
          <TableHead className="text-center">Rezervări</TableHead>
          <TableHead className="text-right w-[140px]">Acțiuni</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {events.length === 0 ? (
          <TableRow>
            <TableCell
              colSpan={7}
              className="text-center text-muted-foreground py-8"
            >
              Nu există evenimente încă.
            </TableCell>
          </TableRow>
        ) : (
          events.map((event) => {
            const isOpen = expanded[event.id];
            const reservationCount = event._count?.reservations ?? 0;

            return (
              <Fragment key={event.id}>
                <TableRow
                  className="cursor-pointer hover:bg-accent/50"
                  onClick={() => toggle(event.id)}
                >
                  <TableCell>
                    {isOpen ? (
                      <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    )}
                  </TableCell>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 rounded overflow-hidden bg-muted shrink-0">
                        {toImageUrl(event.imageUrl) ? (
                          <img
                            src={toImageUrl(event.imageUrl)!}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Calendar className="h-5 w-5 text-muted-foreground" />
                          </div>
                        )}
                      </div>
                      <span className="truncate">{event.name}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm">
                    {new Date(event.date).toLocaleDateString("ro-RO")}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {event.location?.name || event.address || "—"}
                  </TableCell>
                  <TableCell className="font-medium">
                    {event.price
                      ? `${Number(event.price).toLocaleString("ro-RO")} RON`
                      : "Gratuit"}
                  </TableCell>
                  <TableCell className="text-center text-sm">
                    {reservationCount}
                  </TableCell>
                  <TableCell className="text-right">
                    <div
                      className="flex items-center justify-end gap-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <EventFormDialog event={event} />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          if (
                            window.confirm(
                              `Ștergi evenimentul "${event.name}"?`
                            )
                          ) {
                            onDelete(event.id);
                          }
                        }}
                        disabled={isDeleting}
                      >
                        {isDeleting ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="h-3.5 w-3.5 text-destructive" />
                        )}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          navigate(`/events/${event.id}/reservations`)
                        }
                      >
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
                {isOpen && (
                  <TableRow key={`${event.id}-details`}>
                    <TableCell colSpan={7} className="bg-muted/30 p-4">
                      <div className="space-y-3">
                        {event.description && (
                          <p className="text-sm text-muted-foreground">
                            {event.description}
                          </p>
                        )}
                        <div className="grid grid-cols-3 gap-3 text-sm">
                          <div>
                            <span className="text-muted-foreground">
                              Început:
                            </span>{" "}
                            {new Date(event.startHour).toLocaleString("ro-RO")}
                          </div>
                          <div>
                            <span className="text-muted-foreground">
                              Sfârșit:
                            </span>{" "}
                            {new Date(event.endHour).toLocaleString("ro-RO")}
                          </div>
                          <div>
                            <span className="text-muted-foreground">
                              Capacitate:
                            </span>{" "}
                            {event.maxPeople} persoane
                          </div>
                        </div>
                        {event.includedOptions?.length > 0 && (
                          <div>
                            <span className="text-xs text-muted-foreground">
                              Include:
                            </span>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {event.includedOptions.map((opt) => (
                                <Badge
                                  key={opt.id}
                                  variant="secondary"
                                  className="text-xs"
                                >
                                  {opt.name}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                        {event.requirements?.length > 0 && (
                          <div>
                            <span className="text-xs text-muted-foreground">
                              Cerințe:
                            </span>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {event.requirements.map((req) => (
                                <Badge
                                  key={req.id}
                                  variant="outline"
                                  className="text-xs"
                                >
                                  {req.name}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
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
