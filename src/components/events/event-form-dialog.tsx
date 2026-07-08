import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Plus, Loader2, Pencil } from "lucide-react";
import { useCreateEvent, useUpdateEvent } from "@/api/queries/events";
import { useLocations } from "@/api/queries/locations";
import { useBusiness } from "@/hooks/use-business";
import type { BusinessEvent } from "@/types/events";

interface EventFormDialogProps {
  event?: BusinessEvent;
}

type FormState = {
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
};

const emptyForm: FormState = {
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
};

function toTimeOnly(iso?: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function EventFormDialog({ event }: EventFormDialogProps) {
  const isEdit = !!event;
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);
  const createMutation = useCreateEvent();
  const updateMutation = useUpdateEvent();
  const { data: locations } = useLocations();
  const { selectedBusinessId } = useBusiness();

  const businessLocations = (locations ?? []).filter(
    (l) => !selectedBusinessId || l.businessId === selectedBusinessId
  );

  const handleOpen = () => {
    if (event) {
      setForm({
        name: event.name,
        description: event.description,
        date: event.date,
        startHour: toTimeOnly(event.startHour),
        endHour: toTimeOnly(event.endHour),
        address: event.address,
        price: event.price,
        maxPeople: event.maxPeople,
        cover: null,
        locationId: event.locationId,
        includedOptions:
          event.includedOptions?.map((io) => io.name).join(", ") || "",
        requirements: event.requirements?.map((r) => r.name).join(", ") || "",
      });
    } else {
      setForm(emptyForm);
    }
    setOpen(true);
  };

  const update = (field: keyof FormState, value: any) =>
    setForm((f) => ({ ...f, [field]: value }));

  const handleSubmit = async () => {
    const payload = {
      name: form.name,
      description: form.description,
      date: form.date,
      startHour: `${form.date}T${form.startHour}`,
      endHour: `${form.date}T${form.endHour}`,
      address: form.address,
      price: form.price,
      maxPeople: form.maxPeople,
      cover: form.cover ?? undefined,
      locationId: form.locationId ?? undefined,
      includedOptions: form.includedOptions
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      requirements: form.requirements
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    };

    if (isEdit && event) {
      await updateMutation.mutateAsync({ id: event.id, data: payload });
    } else {
      await createMutation.mutateAsync(payload);
    }
    setOpen(false);
  };

  const isPending = createMutation.isPending || updateMutation.isPending;
  const isValid =
    form.name.trim() &&
    form.date &&
    form.startHour &&
    form.endHour &&
    form.price.trim() &&
    form.maxPeople > 0 &&
    form.locationId != null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {isEdit ? (
          <Button variant="ghost" size="sm" onClick={handleOpen}>
            <Pencil className="h-3.5 w-3.5" />
          </Button>
        ) : (
          <Button onClick={handleOpen}>
            <Plus className="h-4 w-4 mr-2" />
            Eveniment nou
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Modifică eveniment" : "Eveniment nou"}
          </DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="space-y-2">
            <Label>Nume</Label>
            <Input
              placeholder="Numele evenimentului"
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Data</Label>
            <Input
              type="date"
              value={form.date}
              onChange={(e) => update("date", e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Început</Label>
            <Input
              type="time"
              value={form.startHour}
              onChange={(e) => update("startHour", e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Sfârșit</Label>
            <Input
              type="time"
              value={form.endHour}
              onChange={(e) => update("endHour", e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Adresă</Label>
            <Input
              placeholder="Adresă"
              value={form.address}
              readOnly={form.locationId != null}
              className={
                form.locationId != null ? "bg-muted cursor-not-allowed" : ""
              }
              onChange={(e) => update("address", e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Preț (RON)</Label>
            <Input
              type="text"
              inputMode="numeric"
              placeholder="Preț"
              value={form.price}
              onChange={(e) =>
                update("price", e.target.value.replace(/\D/g, ""))
              }
            />
          </div>
          <div className="space-y-2">
            <Label>Capacitate maximă</Label>
            <Input
              type="number"
              placeholder="Maxim persoane"
              value={form.maxPeople || ""}
              onChange={(e) => update("maxPeople", Number(e.target.value))}
            />
          </div>
          <div className="space-y-2">
            <Label>Locație</Label>
            <select
              className="w-full h-10 text-sm bg-background border border-border rounded-md px-3"
              value={form.locationId ?? ""}
              onChange={(e) => {
                const id = Number(e.target.value);
                update("locationId", id);
                const loc = businessLocations.find((l) => l.id === id);
                update("address", loc?.address ?? "");
              }}
            >
              <option value="">Alege locația</option>
              {businessLocations.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label>Imagine cover</Label>
            <Input
              type="file"
              accept="image/*"
              onChange={(e) => update("cover", e.target.files?.[0] ?? null)}
            />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label>Descriere</Label>
            <Textarea
              placeholder="Descriere"
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
            />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label>Opțiuni incluse (separate prin virgulă)</Label>
            <Textarea
              placeholder="ex: Muzică, Bucătărie, Curățenie"
              value={form.includedOptions}
              onChange={(e) => update("includedOptions", e.target.value)}
            />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label>Cerințe (separate prin virgulă)</Label>
            <Textarea
              placeholder="ex: Rochiță, Costum"
              value={form.requirements}
              onChange={(e) => update("requirements", e.target.value)}
            />
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-4">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Anulează
          </Button>
          <Button onClick={handleSubmit} disabled={isPending || !isValid}>
            {isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : isEdit ? (
              "Salvează"
            ) : (
              "Adaugă"
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
