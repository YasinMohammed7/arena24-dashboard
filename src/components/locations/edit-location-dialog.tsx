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
import { Pencil, Loader2 } from "lucide-react";
import { useUpdateLocation } from "@/api/queries/locations";
import type { BusinessLocation } from "@/types/locations";

interface EditLocationDialogProps {
  location: BusinessLocation;
}

export default function EditLocationDialog({
  location,
}: EditLocationDialogProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(location.name);
  const [address, setAddress] = useState(location.address ?? "");
  const [contact, setContact] = useState(location.contact ?? "");
  const [capacity, setCapacity] = useState(location.capacity ?? 0);
  const [description, setDescription] = useState(location.description ?? "");
  const updateMutation = useUpdateLocation();

  const handleOpen = () => {
    setName(location.name);
    setAddress(location.address ?? "");
    setContact(location.contact ?? "");
    setCapacity(location.capacity ?? 0);
    setDescription(location.description ?? "");
    setOpen(true);
  };

  const handleSave = async () => {
    await updateMutation.mutateAsync({
      id: location.id,
      data: {
        name: name.trim(),
        address: address.trim() || undefined,
        contact: contact.trim() || undefined,
        capacity: capacity || undefined,
        description: description.trim() || undefined,
      },
    });
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" onClick={handleOpen}>
          <Pencil className="h-3.5 w-3.5" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Editează locația</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-2">
          <div className="space-y-2">
            <Label>Nume</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Adresă</Label>
            <Input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Contact</Label>
            <Input
              value={contact}
              onChange={(e) => setContact(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Capacitate</Label>
            <Input
              type="number"
              value={capacity || ""}
              onChange={(e) => setCapacity(Number(e.target.value))}
            />
          </div>
          <div className="space-y-2">
            <Label>Descriere</Label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Anulează
            </Button>
            <Button
              onClick={handleSave}
              disabled={updateMutation.isPending || !name.trim()}
            >
              {updateMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Salvează"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
