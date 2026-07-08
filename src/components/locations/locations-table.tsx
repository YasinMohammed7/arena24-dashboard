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
  MapPin,
  Trash2,
  ChevronDown,
  ChevronRight,
  Loader2,
  Calendar,
  ImageIcon,
} from "lucide-react";
import type { BusinessLocation } from "@/types/locations";
import EditLocationDialog from "./edit-location-dialog";
import ScheduleDialog from "./schedule-dialog";
import LocationGallery from "./location-gallery";

const toImageUrl = (path?: string | null) => {
  if (!path) return null;
  if (path.startsWith("http")) return path;
  const base = import.meta.env.VITE_API_BASE_URL || "";
  return `${base}${path}`;
};

interface LocationsTableProps {
  locations: BusinessLocation[];
  onDelete: (id: number) => void;
  isDeleting: boolean;
}

export default function LocationsTable({
  locations,
  onDelete,
  isDeleting,
}: LocationsTableProps) {
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});
  const navigate = useNavigate();

  const toggle = (id: number) =>
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-10" />
          <TableHead>Nume</TableHead>
          <TableHead>Adresă</TableHead>
          <TableHead>Contact</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Facilități</TableHead>
          <TableHead>Dotări</TableHead>
          <TableHead className="text-right w-[100px]">Acțiuni</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {locations.length === 0 ? (
          <TableRow>
            <TableCell
              colSpan={8}
              className="text-center text-muted-foreground py-8"
            >
              Nu există locații încă.
            </TableCell>
          </TableRow>
        ) : (
          locations.map((location) => {
            const isOpen = expanded[location.id];

            return (
              <Fragment key={location.id}>
                <TableRow
                  className="cursor-pointer hover:bg-accent/50"
                  onClick={() => toggle(location.id)}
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
                        {toImageUrl(location.imageUrl) ? (
                          <img
                            src={toImageUrl(location.imageUrl)!}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <ImageIcon className="h-5 w-5 text-muted-foreground" />
                          </div>
                        )}
                      </div>
                      <MapPin className="h-4 w-4 text-muted-foreground shrink-0" />
                      <span className="truncate">{location.name}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {location.address || "—"}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {location.contact || "—"}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={location.isActive ? "default" : "secondary"}
                      className="text-xs"
                    >
                      {location.isActive ? "Activ" : "Inactiv"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1 max-w-[200px]">
                      {location.locationFacilities &&
                      location.locationFacilities.length > 0 ? (
                        location.locationFacilities.slice(0, 3).map((lf) => (
                          <Badge
                            key={lf.id}
                            variant={
                              lf.isActive !== false ? "secondary" : "outline"
                            }
                            className="text-xs"
                          >
                            {lf.facility.name}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                      {(location.locationFacilities?.length ?? 0) > 3 && (
                        <span className="text-xs text-muted-foreground">
                          +{location.locationFacilities!.length - 3}
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1 max-w-[200px]">
                      {location.locationAmenities &&
                      location.locationAmenities.length > 0 ? (
                        location.locationAmenities.slice(0, 3).map((la) => (
                          <Badge
                            key={la.id}
                            variant={
                              la.isActive !== false ? "secondary" : "outline"
                            }
                            className="text-xs gap-1"
                          >
                            {la.amenity.iconUrl &&
                            toImageUrl(la.amenity.iconUrl) ? (
                              <img
                                src={toImageUrl(la.amenity.iconUrl)!}
                                alt=""
                                className="h-3.5 w-3.5"
                              />
                            ) : null}
                            {la.amenity.name}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                      {(location.locationAmenities?.length ?? 0) > 3 && (
                        <span className="text-xs text-muted-foreground">
                          +{location.locationAmenities!.length - 3}
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div
                      className="flex items-center justify-end gap-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <EditLocationDialog location={location} />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          if (
                            window.confirm(`Ștergi locația "${location.name}"?`)
                          ) {
                            onDelete(location.id);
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
                    </div>
                  </TableCell>
                </TableRow>
                {isOpen && (
                  <TableRow key={`${location.id}-details`}>
                    <TableCell colSpan={8} className="bg-muted/30 p-4">
                      <div className="space-y-4">
                        {location.description && (
                          <p className="text-sm text-muted-foreground">
                            {location.description}
                          </p>
                        )}

                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                          {location.capacity && (
                            <div>
                              <span className="text-muted-foreground">
                                Capacitate:
                              </span>{" "}
                              {location.capacity} persoane
                            </div>
                          )}
                          {location.latitude && location.longitude && (
                            <div>
                              <span className="text-muted-foreground">
                                Coordonate:
                              </span>{" "}
                              {location.latitude}, {location.longitude}
                            </div>
                          )}
                          <div>
                            <span className="text-muted-foreground">
                              Creat la:
                            </span>{" "}
                            {new Date(location.createdAt).toLocaleDateString(
                              "ro-RO"
                            )}
                          </div>
                        </div>

                        {location.locationFacilities &&
                          location.locationFacilities.length > 0 && (
                            <div>
                              <span className="text-xs font-medium text-muted-foreground">
                                Facilități
                              </span>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {location.locationFacilities.map((lf) => (
                                  <Badge
                                    key={lf.id}
                                    variant={
                                      lf.isActive !== false
                                        ? "secondary"
                                        : "outline"
                                    }
                                    className="text-xs"
                                  >
                                    {lf.facility.name}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}

                        {location.locationAmenities &&
                          location.locationAmenities.length > 0 && (
                            <div>
                              <span className="text-xs font-medium text-muted-foreground">
                                Dotări
                              </span>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {location.locationAmenities.map((la) => (
                                  <Badge
                                    key={la.id}
                                    variant={
                                      la.isActive !== false
                                        ? "secondary"
                                        : "outline"
                                    }
                                    className="text-xs gap-1"
                                  >
                                    {la.amenity.iconUrl &&
                                    toImageUrl(la.amenity.iconUrl) ? (
                                      <img
                                        src={toImageUrl(la.amenity.iconUrl)!}
                                        alt=""
                                        className="h-3.5 w-3.5"
                                      />
                                    ) : null}
                                    {la.amenity.name}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}

                        {location.schedules &&
                          location.schedules.length > 0 && (
                            <div>
                              <span className="text-xs font-medium text-muted-foreground">
                                Program
                              </span>
                              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1 mt-1">
                                {location.schedules.map(
                                  (s: {
                                    id: number;
                                    dayOfWeek: number;
                                    startTime: string;
                                    endTime: string;
                                  }) => {
                                    const dayNames = [
                                      "",
                                      "Luni",
                                      "Marți",
                                      "Miercuri",
                                      "Joi",
                                      "Vineri",
                                      "Sâmbătă",
                                      "Duminică",
                                    ];
                                    return (
                                      <div
                                        key={s.id}
                                        className="text-xs text-muted-foreground"
                                      >
                                        <span className="font-medium">
                                          {dayNames[s.dayOfWeek] ?? s.dayOfWeek}
                                          :
                                        </span>{" "}
                                        {s.startTime} - {s.endTime}
                                      </div>
                                    );
                                  }
                                )}
                              </div>
                            </div>
                          )}

                        {/* Gallery */}
                        <LocationGallery locationId={location.id} />

                        {/* Actions */}
                        <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
                          <div className="flex items-center gap-1 mr-auto">
                            <ScheduleDialog locationId={location.id} />
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(
                                `/locations/${location.id}/reservations`
                              );
                            }}
                          >
                            <Calendar className="h-3.5 w-3.5 mr-1" />
                            Rezervări
                          </Button>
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
