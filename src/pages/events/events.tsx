import {
  Calendar,
  ChevronDown,
  ChevronRight,
  MapPin,
  Users as UsersIcon,
  Edit,
  Trash2,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import DataTable from "@/components/ui/datatable";
import { useMemo, useState } from "react";
import {
  useEvents,
  useLocations,
  useUpdateEventFacilities,
  useCreateEvent,
  useUpdateEvent,
  useDeleteEvent,
  useCreateReservation,
} from "@/api/queries/locations";
import type { BusinessEvent } from "@/api/services/locations";
import { useBusiness } from "@/context/business-context";
import AddLocationForm from "@/components/forms/add-location-form";
import { useNavigate } from "react-router-dom";

export default function Evenimente() {
  const { data: eventsData, isLoading } = useEvents();
  const { data: locationsData } = useLocations();
  const { selectedBusinessId } = useBusiness();
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});
  const [editFacilitiesFor, setEditFacilitiesFor] = useState<number | null>(
    null
  );
  const [facilitiesInput, setFacilitiesInput] = useState<string>("");
  const updateEventFacilities = useUpdateEventFacilities();
  const createEvent = useCreateEvent();
  const updateEventMutation = useUpdateEvent();
  const deleteEventMutation = useDeleteEvent();
  const [showAdd, setShowAdd] = useState(false);
  const [showAddLocation, setShowAddLocation] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [editingEventId, setEditingEventId] = useState<number | null>(null);
  const [form, setForm] = useState<{
    name: string;
    description: string;
    date: string;
    startHour: string;
    endHour: string;
    address: string;
    price: string;
    maxPeople: number;
    cover: File | null;
    locationId: number | null;
    includedOptions: string;
    requirements: string;
    externalLocation: boolean;
    locationName: string;
  }>({
    name: "",
    description: "",
    date: "",
    startHour: "",
    endHour: "",
    address: "",
    price: "",
    maxPeople: 0,
    cover: null,
    locationId: null,
    includedOptions: "",
    requirements: "",
    externalLocation: false,
    locationName: "",
  });
  const createReservation = useCreateReservation();
  const [showAddReservation, setShowAddReservation] = useState(false);
  const [reservationForm, setReservationForm] = useState<{
    eventId: number | null;
    peopleCount: number;
    details: string;
  }>({ eventId: null, peopleCount: 1, details: "" });

  const events: BusinessEvent[] = eventsData ?? [];
  const locationsById = useMemo(() => {
    const map = new Map<
      number,
      {
        id: number;
        businessId: number;
        name: string;
        address: string;
        LocationFacility?: any[];
      }
    >();
    (locationsData ?? []).forEach((l) =>
      map.set(l.id, {
        id: l.id,
        businessId: l.businessId,
        name: l.name,
        address: l.address ?? "",
        LocationFacility: l.LocationFacility,
      })
    );
    return map;
  }, [locationsData]);

  const businessLocations = useMemo(
    () =>
      (locationsData ?? []).filter(
        (l) => !selectedBusinessId || l.businessId === selectedBusinessId
      ),
    [locationsData, selectedBusinessId]
  );

  const filtered = useMemo(() => {
    if (!selectedBusinessId) return events;
    return events.filter((e) => {
      const loc = locationsById.get(e.locationId);
      return loc?.businessId === selectedBusinessId;
    });
  }, [events, selectedBusinessId, locationsById]);

  const toImageUrl = (path?: string | null) => {
    if (!path) return null;
    if (path.startsWith("http")) return path;
    const base = import.meta.env.VITE_API_BASE_URL || "";
    return `${base}${path}`;
  };

  const formatTime = (iso?: string | null) => {
    if (!iso) return "-";
    const hasZ = iso.endsWith("Z");
    const d = new Date(iso);
    const opts: Intl.DateTimeFormatOptions = {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    };
    return d.toLocaleTimeString(
      "ro-RO",
      hasZ ? { ...opts, timeZone: "UTC" } : opts
    );
  };

  const toDateTimeLocal = (iso?: string | null) => {
    if (!iso) return "";
    const hasZ = iso.endsWith("Z");
    const d = new Date(iso);
    const pad = (n: number) => String(n).padStart(2, "0");
    const year = hasZ ? d.getUTCFullYear() : d.getFullYear();
    const month = pad((hasZ ? d.getUTCMonth() : d.getMonth()) + 1);
    const day = pad(hasZ ? d.getUTCDate() : d.getDate());
    const hours = pad(hasZ ? d.getUTCHours() : d.getHours());
    const minutes = pad(hasZ ? d.getUTCMinutes() : d.getMinutes());
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  const isFormValid = useMemo(() => {
    const hasBasics =
      form.name.trim() &&
      form.date &&
      form.startHour &&
      form.endHour &&
      form.price.trim() &&
      form.maxPeople > 0 &&
      form.cover;
    const hasLocation = !!form.locationId; // require a concrete locationId; for 'Locație nouă' user must create first
    return !!hasBasics && !!hasLocation;
  }, [form]);

  const toggle = (id: number) =>
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  const handleEditEvent = (event: BusinessEvent) => {
    setForm({
      name: event.name,
      description: event.description,
      date: event.date,
      startHour: toDateTimeLocal(event.startHour),
      endHour: toDateTimeLocal(event.endHour),
      address: event.address,
      price: event.price,
      maxPeople: event.maxPeople,
      cover: null, // We don't have the original file, so set to null
      locationId: event.locationId,
      includedOptions:
        event.includedOptions?.map((io) => io.name).join(", ") || "",
      requirements: event.requirements?.map((r) => r.name).join(", ") || "",
      externalLocation: false,
      locationName: "",
    });
    setEditingEventId(event.id);
    setShowEdit(true);
  };

  return (
    <div className="container mx-auto p-6">
      <div className="space-y-6">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
            <Calendar className="h-8 w-8 text-primary" />
            Evenimente
          </h1>
          <p className="text-muted-foreground">
            Descoperă evenimentele din businessul selectat
          </p>
        </div>

        {/* Add Event Button */}
        <div className="flex justify-end">
          <Button onClick={() => setShowAdd(true)}>Adaugă eveniment</Button>
        </div>

        {/* Add Event Modal */}
        {showAdd && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-background rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Adaugă eveniment</h3>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAdd(false)}
                >
                  ✕
                </Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs text-foreground/70">Nume</label>
                  <input
                    className="w-full text-sm bg-background border border-border rounded-md p-2"
                    placeholder="Nume"
                    value={form.name}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, name: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-foreground/70">Data</label>
                  <input
                    type="date"
                    className="w-full text-sm bg-background border border-border rounded-md p-2"
                    value={form.date}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, date: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-foreground/70">Început</label>
                  <input
                    type="datetime-local"
                    className="w-full text-sm bg-background border border-border rounded-md p-2"
                    value={form.startHour}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, startHour: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-foreground/70">Sfârșit</label>
                  <input
                    type="datetime-local"
                    className="w-full text-sm bg-background border border-border rounded-md p-2"
                    value={form.endHour}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, endHour: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-foreground/70">Adresă</label>
                  <input
                    className="w-full text-sm bg-background border border-border rounded-md p-2"
                    placeholder="Adresă"
                    value={form.address}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, address: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-foreground/70">
                    Preț (RON)
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    className="w-full text-sm bg-background border border-border rounded-md p-2"
                    placeholder="Preț (RON)"
                    value={form.price}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        price: e.target.value.replace(/\D/g, ""),
                      }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-foreground/70">
                    Capacitate maximă
                  </label>
                  <input
                    type="number"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    className="w-full text-sm bg-background border border-border rounded-md p-2"
                    placeholder="Maxim persoane"
                    value={form.maxPeople}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        maxPeople: Number(e.target.value.replace(/\D/g, "")),
                      }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-foreground/70">Locație</label>
                  {!form.externalLocation ? (
                    <select
                      className="w-full text-sm bg-background border border-border rounded-md p-2"
                      value={form.locationId ?? ""}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          locationId: Number(e.target.value),
                        }))
                      }
                    >
                      <option value="">Alege locația</option>
                      {businessLocations.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.name}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowAddLocation(true)}
                      >
                        Adaugă locație
                      </Button>
                      {form.locationId ? (
                        <span className="text-xs text-foreground/70">
                          Locație selectată ID #{form.locationId}
                        </span>
                      ) : null}
                    </div>
                  )}
                  <div className="flex items-center gap-2 mt-1">
                    <input
                      id="externalLocation"
                      type="checkbox"
                      checked={form.externalLocation}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          externalLocation: e.target.checked,
                          locationId: e.target.checked ? null : f.locationId,
                        }))
                      }
                    />
                    <label
                      htmlFor="externalLocation"
                      className="text-xs text-foreground/70"
                    >
                      Locație nouă
                    </label>
                  </div>
                </div>
                <div className="space-y-1 md:col-span-2">
                  <label className="text-xs text-foreground/70">
                    Imagine (cover)
                  </label>
                  <input
                    type="file"
                    className="w-full text-sm"
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        cover: e.target.files?.[0] ?? null,
                      }))
                    }
                  />
                </div>
                <div className="space-y-1 md:col-span-2">
                  <label className="text-xs text-foreground/70">
                    Descriere
                  </label>
                  <textarea
                    className="w-full text-sm bg-background border border-border rounded-md p-2"
                    placeholder="Descriere"
                    value={form.description}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, description: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-1 md:col-span-2">
                  <label className="text-xs text-foreground/70">
                    Include opțiuni (separate prin virgulă)
                  </label>
                  <textarea
                    className="w-full text-sm bg-background border border-border rounded-md p-2"
                    placeholder="Include opțiuni"
                    value={form.includedOptions}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        includedOptions: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="space-y-1 md:col-span-2">
                  <label className="text-xs text-foreground/70">
                    Cerințe (separate prin virgulă)
                  </label>
                  <textarea
                    className="w-full text-sm bg-background border border-border rounded-md p-2"
                    placeholder="Cerințe"
                    value={form.requirements}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, requirements: e.target.value }))
                    }
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 mt-4">
                <Button variant="outline" onClick={() => setShowAdd(false)}>
                  Anulează
                </Button>
                <Button
                  onClick={async () => {
                    if (!isFormValid) {
                      window.alert(
                        "Completează câmpurile obligatorii și selectează locația."
                      );
                      return;
                    }
                    try {
                      await createEvent.mutateAsync({
                        name: form.name,
                        description: form.description,
                        date: form.date,
                        startHour: form.startHour,
                        endHour: form.endHour,
                        address: form.address,
                        price: form.price,
                        maxPeople: form.maxPeople,
                        cover: form.cover!,
                        locationId: form.locationId!,
                        includedOptions: form.includedOptions
                          .split(",")
                          .map((s) => s.trim())
                          .filter(Boolean),
                        requirements: form.requirements
                          .split(",")
                          .map((s) => s.trim())
                          .filter(Boolean),
                      });
                      setShowAdd(false);
                      setForm({
                        name: "",
                        description: "",
                        date: "",
                        startHour: "",
                        endHour: "",
                        address: "",
                        price: "",
                        maxPeople: 0,
                        cover: null,
                        locationId: null,
                        includedOptions: "",
                        requirements: "",
                        externalLocation: false,
                        locationName: "",
                      });
                    } catch (err: any) {
                      const msg =
                        err?.response?.data?.message ||
                        err?.message ||
                        "Nu s-a putut crea evenimentul.";
                      window.alert(msg);
                    }
                  }}
                  disabled={createEvent.isPending || !isFormValid}
                >
                  {createEvent.isPending ? "Se adaugă..." : "Adaugă"}
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Edit Event Modal */}
        {showEdit && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-background rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Modifică eveniment</h3>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setShowEdit(false);
                    setEditingEventId(null);
                  }}
                >
                  ✕
                </Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs text-foreground/70">Nume</label>
                  <input
                    className="w-full text-sm bg-background border border-border rounded-md p-2"
                    placeholder="Nume"
                    value={form.name}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, name: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-foreground/70">Data</label>
                  <input
                    type="date"
                    className="w-full text-sm bg-background border border-border rounded-md p-2"
                    value={form.date}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, date: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-foreground/70">Început</label>
                  <input
                    type="datetime-local"
                    className="w-full text-sm bg-background border border-border rounded-md p-2"
                    value={form.startHour}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, startHour: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-foreground/70">Sfârșit</label>
                  <input
                    type="datetime-local"
                    className="w-full text-sm bg-background border border-border rounded-md p-2"
                    value={form.endHour}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, endHour: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-foreground/70">Adresă</label>
                  <input
                    className="w-full text-sm bg-background border border-border rounded-md p-2"
                    placeholder="Adresă"
                    value={form.address}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, address: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-foreground/70">
                    Preț (RON)
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    className="w-full text-sm bg-background border border-border rounded-md p-2"
                    placeholder="Preț (RON)"
                    value={form.price}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        price: e.target.value.replace(/\D/g, ""),
                      }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-foreground/70">
                    Capacitate maximă
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    className="w-full text-sm bg-background border border-border rounded-md p-2"
                    placeholder="Maxim persoane"
                    value={form.maxPeople}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        maxPeople: Number(e.target.value.replace(/\D/g, "")),
                      }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-foreground/70">Locație</label>
                  <select
                    className="w-full text-sm bg-background border border-border rounded-md p-2"
                    value={form.locationId ?? ""}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        locationId: Number(e.target.value),
                      }))
                    }
                  >
                    <option value="">Alege locația</option>
                    {businessLocations.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1 md:col-span-2">
                  <label className="text-xs text-foreground/70">
                    Imagine (cover) - opțional pentru modificare
                  </label>
                  <input
                    type="file"
                    className="w-full text-sm"
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        cover: e.target.files?.[0] ?? null,
                      }))
                    }
                  />
                </div>
                <div className="space-y-1 md:col-span-2">
                  <label className="text-xs text-foreground/70">
                    Descriere
                  </label>
                  <textarea
                    className="w-full text-sm bg-background border border-border rounded-md p-2"
                    placeholder="Descriere"
                    value={form.description}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, description: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-1 md:col-span-2">
                  <label className="text-xs text-foreground/70">
                    Include opțiuni (separate prin virgulă)
                  </label>
                  <textarea
                    className="w-full text-sm bg-background border border-border rounded-md p-2"
                    placeholder="Include opțiuni"
                    value={form.includedOptions}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        includedOptions: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="space-y-1 md:col-span-2">
                  <label className="text-xs text-foreground/70">
                    Cerințe (separate prin virgulă)
                  </label>
                  <textarea
                    className="w-full text-sm bg-background border border-border rounded-md p-2"
                    placeholder="Cerințe"
                    value={form.requirements}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, requirements: e.target.value }))
                    }
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 mt-4">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowEdit(false);
                    setEditingEventId(null);
                  }}
                >
                  Anulează
                </Button>
                <Button
                  onClick={async () => {
                    if (
                      !form.name.trim() ||
                      !form.date ||
                      !form.startHour ||
                      !form.endHour ||
                      !form.price.trim() ||
                      form.maxPeople <= 0 ||
                      !form.locationId
                    ) {
                      window.alert("Completează câmpurile obligatorii.");
                      return;
                    }
                    try {
                      const updateData: any = {
                        name: form.name,
                        description: form.description,
                        date: form.date,
                        startHour: form.startHour,
                        endHour: form.endHour,
                        address: form.address,
                        price: form.price,
                        maxPeople: form.maxPeople,
                        locationId: form.locationId,
                        includedOptions: form.includedOptions
                          .split(",")
                          .map((s) => s.trim())
                          .filter(Boolean),
                        requirements: form.requirements
                          .split(",")
                          .map((s) => s.trim())
                          .filter(Boolean),
                      };
                      if (form.cover) {
                        updateData.cover = form.cover;
                      }

                      await updateEventMutation.mutateAsync({
                        id: editingEventId!,
                        data: updateData,
                      });
                      setShowEdit(false);
                      setEditingEventId(null);
                      setForm({
                        name: "",
                        description: "",
                        date: "",
                        startHour: "",
                        endHour: "",
                        address: "",
                        price: "",
                        maxPeople: 0,
                        cover: null,
                        locationId: null,
                        includedOptions: "",
                        requirements: "",
                        externalLocation: false,
                        locationName: "",
                      });
                    } catch (err: any) {
                      const msg =
                        err?.response?.data?.message ||
                        err?.message ||
                        "Nu s-a putut modifica evenimentul.";
                      window.alert(msg);
                    }
                  }}
                  disabled={updateEventMutation.isPending}
                >
                  {updateEventMutation.isPending
                    ? "Se actualizează..."
                    : "Actualizează"}
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Add Location Modal (from Events) */}
        {showAddLocation && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-background rounded-lg p-6 w-full max-w-3xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Adaugă locație</h3>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAddLocation(false)}
                >
                  ✕
                </Button>
              </div>
              <AddLocationForm
                onSuccess={() => setShowAddLocation(false)}
                onCancel={() => setShowAddLocation(false)}
                onCreated={(id: number) => {
                  setForm((f) => ({
                    ...f,
                    externalLocation: false,
                    locationId: id,
                  }));
                  setShowAddLocation(false);
                }}
              />
            </div>
          </div>
        )}

        {/* Create Reservation Modal */}
        {showAddReservation && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-background rounded-lg p-6 w-full max-w-md">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Adaugă rezervare</h3>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAddReservation(false)}
                >
                  ✕
                </Button>
              </div>
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-xs text-foreground/70">
                    Număr persoane
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    className="w-full text-sm bg-background border border-border rounded-md p-2"
                    placeholder="Ex: 4"
                    value={reservationForm.peopleCount}
                    onChange={(e) => {
                      const v = Number(
                        (e.target.value || "").toString().replace(/\D/g, "") ||
                          "0"
                      );
                      setReservationForm((f) => ({ ...f, peopleCount: v }));
                    }}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-foreground/70">
                    Detalii (opțional)
                  </label>
                  <textarea
                    className="w-full text-sm bg-background border border-border rounded-md p-2"
                    placeholder="Preferințe, mențiuni..."
                    value={reservationForm.details}
                    onChange={(e) =>
                      setReservationForm((f) => ({
                        ...f,
                        details: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 mt-4">
                <Button
                  variant="outline"
                  onClick={() => setShowAddReservation(false)}
                >
                  Anulează
                </Button>
                <Button
                  onClick={async () => {
                    if (
                      !reservationForm.eventId ||
                      reservationForm.peopleCount <= 0
                    ) {
                      window.alert("Completează numărul de persoane.");
                      return;
                    }
                    try {
                      await createReservation.mutateAsync({
                        eventId: reservationForm.eventId,
                        peopleCount: reservationForm.peopleCount,
                        details: reservationForm.details?.trim()
                          ? reservationForm.details
                          : undefined,
                      });
                      setShowAddReservation(false);
                      setReservationForm({
                        eventId: null,
                        peopleCount: 1,
                        details: "",
                      });
                    } catch (err: any) {
                      const msg =
                        err?.response?.data?.message ||
                        err?.message ||
                        "Nu s-a putut crea rezervarea.";
                      window.alert(msg);
                    }
                  }}
                  disabled={createReservation.isPending}
                >
                  {createReservation.isPending ? "Se adaugă..." : "Adaugă"}
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Events Datatable */}
        {isLoading ? (
          <p className="text-muted-foreground">Se încarcă evenimentele...</p>
        ) : (
          <DataTable
            data={filtered}
            columns={[
              {
                header: "",
                accessor: "id",
                render: (_value, row) => (
                  <div className="flex items-center gap-2">
                    <button
                      className="p-1 rounded hover:bg-accent"
                      onClick={() => toggle(row.id)}
                      aria-label="Toggle details"
                    >
                      {expanded[row.id] ? (
                        <ChevronDown className="h-4 w-4" />
                      ) : (
                        <ChevronRight className="h-4 w-4" />
                      )}
                    </button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEditEvent(row)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => {
                        if (
                          window.confirm(
                            `Ești sigur că vrei să ștergi evenimentul "${row.name}"?`
                          )
                        ) {
                          deleteEventMutation.mutate(row.id);
                        }
                      }}
                      disabled={deleteEventMutation.isPending}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ),
              },
              {
                header: "Imagine",
                accessor: "imageUrl",
                render: (value) =>
                  value ? (
                    <img
                      src={toImageUrl(value) ?? undefined}
                      alt="Event"
                      className="h-12 w-12 object-cover rounded-md border border-border"
                    />
                  ) : (
                    <div className="h-12 w-12 rounded-md border border-dashed border-border" />
                  ),
              },
              { header: "Nume", accessor: "name" },
              {
                header: "Data",
                accessor: "date",
                render: (value, row) => {
                  const end = row?.endHour
                    ? new Date(row.endHour)
                    : row?.date
                    ? new Date(row.date)
                    : null;
                  const isPast = end ? end.getTime() < Date.now() : false;
                  return (
                    <div className="flex items-center gap-2">
                      <span>{new Date(value).toLocaleDateString("ro-RO")}</span>
                      <span
                        className={`text-xs px-2 py-0.5 rounded border ${
                          isPast
                            ? "bg-red-500/10 text-red-600 border-red-500/20"
                            : "bg-green-500/10 text-green-600 border-green-500/20"
                        }`}
                      >
                        {isPast ? "Trecut" : "Urmează"}
                      </span>
                    </div>
                  );
                },
              },
              {
                header: "Interval orar",
                accessor: "startHour",
                render: (_value, row) =>
                  `${formatTime(row.startHour)} - ${formatTime(row.endHour)}`,
              },
              {
                header: "Locație",
                accessor: "locationId",
                render: (value) => {
                  const loc = locationsById.get(value);
                  return (
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <span>{loc?.name ?? "-"}</span>
                    </div>
                  );
                },
              },
              {
                header: "Participanți",
                accessor: "maxPeople",
                render: (value) => (
                  <div className="flex items-center gap-2">
                    <UsersIcon className="h-4 w-4 text-muted-foreground" />
                    <span>{value ?? "-"}</span>
                  </div>
                ),
              },
            ]}
            rowExpansion={(ev) => {
              if (!expanded[ev.id]) return null;
              const loc = locationsById.get(ev.locationId);
              const isForeignLocation =
                selectedBusinessId && loc?.businessId !== selectedBusinessId;
              return (
                <div className="p-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">Descriere</p>
                      <p className="text-card-foreground">
                        {ev.description ?? "—"}
                      </p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">Preț</p>
                      <p className="text-card-foreground">
                        {ev.price ? `${ev.price} RON` : "—"}
                      </p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">
                        Capacitate maximă
                      </p>
                      <p className="text-card-foreground">
                        {ev.maxPeople ?? "—"}
                      </p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">Locație</p>
                      <div className="text-card-foreground space-y-1">
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-muted-foreground" />
                          <span>{loc?.name ?? ev.location?.name ?? "—"}</span>
                        </div>
                        <div className="text-sm text-foreground/70">
                          {ev.address || loc?.address || ev.location?.address}
                        </div>
                      </div>
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      {toImageUrl(ev.imageUrl) ? (
                        <img
                          src={toImageUrl(ev.imageUrl) ?? undefined}
                          alt={ev.name}
                          className="w-full max-w-xl rounded-lg border border-border object-cover"
                        />
                      ) : (
                        <div className="w-full max-w-xl h-40 rounded-lg border border-dashed border-border" />
                      )}
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <div className="flex items-center justify-between">
                        <p className="text-sm text-muted-foreground">
                          Facilități locație
                        </p>
                        {isForeignLocation ? (
                          editFacilitiesFor === ev.id ? (
                            <div className="flex items-center gap-2">
                              <input
                                className="w-72 text-sm bg-background border border-border rounded-md p-2"
                                placeholder="Introdu facilități separate prin virgulă"
                                value={facilitiesInput}
                                onChange={(e) =>
                                  setFacilitiesInput(e.target.value)
                                }
                              />
                              <Button
                                size="sm"
                                onClick={async () => {
                                  const facilities = facilitiesInput
                                    .split(",")
                                    .map((s) => s.trim())
                                    .filter(Boolean);
                                  await updateEventFacilities.mutateAsync({
                                    id: ev.id,
                                    facilities,
                                  });
                                  setEditFacilitiesFor(null);
                                  setFacilitiesInput("");
                                }}
                                disabled={updateEventFacilities.isPending}
                              >
                                {updateEventFacilities.isPending
                                  ? "Se salvează..."
                                  : "Salvează"}
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setEditFacilitiesFor(null);
                                  setFacilitiesInput("");
                                }}
                              >
                                Anulează
                              </Button>
                            </div>
                          ) : (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setEditFacilitiesFor(ev.id)}
                            >
                              Adaugă facilități
                            </Button>
                          )
                        ) : null}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {!isForeignLocation && loc?.LocationFacility?.length ? (
                          loc.LocationFacility.map((f: any) => (
                            <span
                              key={f.id}
                              className="text-xs px-2 py-1 rounded border border-border"
                            >
                              {f.facility?.name ?? "-"}
                            </span>
                          ))
                        ) : isForeignLocation ? (
                          <span className="text-sm text-foreground/70">
                            Locația nu aparține businessului selectat.
                          </span>
                        ) : (
                          "—"
                        )}
                      </div>
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <p className="text-sm text-muted-foreground">Include</p>
                      <div className="flex flex-wrap gap-2">
                        {ev.includedOptions?.length
                          ? ev.includedOptions.map((io: any) => (
                              <span
                                key={io.id}
                                className="text-xs px-2 py-1 rounded border border-border"
                              >
                                {io.name}
                              </span>
                            ))
                          : "—"}
                      </div>
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <p className="text-sm text-muted-foreground">Cerințe</p>
                      <div className="flex flex-wrap gap-2">
                        {ev.requirements?.length
                          ? ev.requirements.map((r: any) => (
                              <span
                                key={r.id}
                                className="text-xs px-2 py-1 rounded border border-border"
                              >
                                {r.name}
                              </span>
                            ))
                          : "—"}
                      </div>
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <p className="text-sm text-muted-foreground">Rezervări</p>
                      <div className="flex items-center gap-2">
                        <span className="text-sm">
                          {ev._count?.reservations ?? 0} rezervări
                        </span>
                        {(ev._count?.reservations ?? 0) === 0 ? (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setReservationForm({
                                eventId: ev.id,
                                peopleCount: 1,
                                details: "",
                              });
                              setShowAddReservation(true);
                            }}
                          >
                            Adaugă rezervare
                          </Button>
                        ) : (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                navigate(`/events/${ev.id}/reservations`)
                              }
                            >
                              <ArrowRight className="h-4 w-4 mr-1" />
                              Vezi rezervări
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => {
                                setReservationForm({
                                  eventId: ev.id,
                                  peopleCount: 1,
                                  details: "",
                                });
                                setShowAddReservation(true);
                              }}
                            >
                              Adaugă rezervare
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            }}
          />
        )}

        {/* Expanded rows */}
        {!isLoading && filtered.length > 0 && null}

        {/* Empty State */}
        {!isLoading && filtered.length === 0 && (
          <div className="text-center py-12 space-y-4">
            <Calendar className="h-16 w-16 text-muted-foreground mx-auto" />
            <div className="space-y-2">
              <h3 className="text-xl font-semibold">Nu există evenimente</h3>
              <p className="text-muted-foreground">Adaugă un eveniment!</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
