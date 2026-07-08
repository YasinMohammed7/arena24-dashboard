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
import { Pencil, Loader2 } from "lucide-react";
import { useUpdateBusiness } from "@/api/queries/business";
import type { Business } from "@/types/business";

interface EditBusinessDialogProps {
  business: Business;
}

export default function EditBusinessDialog({
  business,
}: EditBusinessDialogProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(business.name);
  const [description, setDescription] = useState(business.description ?? "");
  const updateMutation = useUpdateBusiness();

  const handleUpdate = async () => {
    if (!name.trim()) return;
    await updateMutation.mutateAsync({
      id: business.id,
      data: {
        name: name.trim(),
        description: description.trim() || undefined,
      },
    });
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setName(business.name);
            setDescription(business.description ?? "");
          }}
        >
          <Pencil className="h-3.5 w-3.5" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Editează Business</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-2">
          <Input
            placeholder="Numele business-ului"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Textarea
            placeholder="Descriere (opțional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Anulează
            </Button>
            <Button
              onClick={handleUpdate}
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
