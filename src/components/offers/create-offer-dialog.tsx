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
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Plus, Loader2, Pencil } from "lucide-react";
import { useCreateOffer, useUpdateOffer } from "@/api/queries/offers";
import type { Offer } from "@/types/offers";

interface CreateOfferDialogProps {
  categoryId: number;
  locationId: number;
  offer?: Offer;
  triggerButton?: boolean;
}

export default function CreateOfferDialog({
  categoryId,
  locationId,
  offer,
  triggerButton = true,
}: CreateOfferDialogProps) {
  const isEdit = !!offer;
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [discount, setDiscount] = useState("");
  const [cover, setCover] = useState<File | null>(null);
  const createMutation = useCreateOffer();
  const updateMutation = useUpdateOffer();

  const isPending = createMutation.isPending || updateMutation.isPending;

  useEffect(() => {
    if (open && offer) {
      setName(offer.name);
      setDescription(offer.description ?? "");
      setStartDate(offer.startDate?.split("T")[0] ?? "");
      setEndDate(offer.endDate?.split("T")[0] ?? "");
      setDiscount(offer.discount != null ? String(offer.discount) : "");
      setCover(null);
    } else if (!open) {
      setName("");
      setDescription("");
      setStartDate("");
      setEndDate("");
      setDiscount("");
      setCover(null);
    }
  }, [open, offer]);

  const handleSubmit = async () => {
    const payload: {
      name: string;
      description?: string;
      startDate: string;
      endDate: string;
      discount?: number;
      cover?: File;
    } = {
      name: name.trim(),
      description: description.trim() || undefined,
      startDate,
      endDate,
      discount: discount ? Number(discount) : undefined,
    };

    if (cover) {
      payload.cover = cover;
    }

    if (isEdit && offer) {
      await updateMutation.mutateAsync({ id: offer.id, data: payload });
    } else {
      await createMutation.mutateAsync({
        ...payload,
        categoryId,
        locationId,
        cover: cover ?? undefined,
      });
    }
    setOpen(false);
  };

  const isValid = name.trim() && startDate && endDate;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {isEdit ? (
        <DialogTrigger asChild>
          <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>
            <Pencil className="h-3.5 w-3.5" />
          </Button>
        </DialogTrigger>
      ) : triggerButton ? (
        <DialogTrigger asChild>
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Ofertă nouă
          </Button>
        </DialogTrigger>
      ) : null}
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Modifică oferta" : "Creează ofertă nouă"}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-2">
          <div className="space-y-2">
            <Label>Nume</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Numele ofertei"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Început</Label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Sfârșit</Label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Reducere (%)</Label>
            <Input
              type="number"
              min={0}
              max={100}
              value={discount}
              onChange={(e) => setDiscount(e.target.value)}
              placeholder="Ex: 20"
            />
          </div>
          <div className="space-y-2">
            <Label>Descriere</Label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descrierea ofertei"
            />
          </div>
          <div className="space-y-2">
            <Label>Imagine</Label>
            <Input
              type="file"
              accept="image/*"
              onChange={(e) => setCover(e.target.files?.[0] ?? null)}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Anulează
            </Button>
            <Button onClick={handleSubmit} disabled={isPending || !isValid}>
              {isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : isEdit ? (
                "Salvează"
              ) : (
                "Creează"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
