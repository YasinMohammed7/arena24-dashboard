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
import { Plus, Loader2 } from "lucide-react";
import { useCreatePermission } from "@/api/queries/permissions";

export default function CreatePermissionDialog() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const createPermissionMutation = useCreatePermission();

  const handleCreate = async () => {
    if (!name.trim()) return;
    await createPermissionMutation.mutateAsync({ name: name.trim() });
    setName("");
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Permisiune nouă
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Creează permisiune nouă</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-2">
          <Input
            placeholder="Numele permisiunii (ex: read:users)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleCreate();
            }}
          />
          <p className="text-xs text-muted-foreground">
            Convenție: {": "}
            <code className="bg-muted px-1 rounded">
              acțiune:resursă
            </code> (ex:{" "}
            <code className="bg-muted px-1 rounded">read:users</code>,{" "}
            <code className="bg-muted px-1 rounded">create:events</code>)
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Anulează
            </Button>
            <Button
              onClick={handleCreate}
              disabled={createPermissionMutation.isPending || !name.trim()}
            >
              {createPermissionMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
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
