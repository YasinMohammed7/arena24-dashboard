import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Shield, Loader2 } from "lucide-react";
import {
  usePermissions,
  useAssignPermissionToRole,
  useRemovePermissionFromRole,
} from "@/api/queries/permissions";
import { useRoleById } from "@/api/queries/roles";

interface RolePermissionsDialogProps {
  roleId: string;
  roleName: string;
}

export default function RolePermissionsDialog({
  roleId,
  roleName,
}: RolePermissionsDialogProps) {
  const [open, setOpen] = useState(false);
  const [selectedPermission, setSelectedPermission] = useState("");
  const { data: role } = useRoleById(open ? roleId : undefined);
  const { data: allPermissions } = usePermissions();
  const assignMutation = useAssignPermissionToRole();
  const removeMutation = useRemovePermissionFromRole();

  const rolePermissionEntries = role?.rolePermissions ?? [];
  const currentPermissionNames = rolePermissionEntries.map(
    (rp) => rp.permission.name
  );
  const availablePermissions = (allPermissions ?? []).filter(
    (perm) => !currentPermissionNames.includes(perm.name)
  );

  const handleAssign = async () => {
    if (!selectedPermission) return;
    await assignMutation.mutateAsync({
      roleId,
      permissionId: selectedPermission,
    });
    setSelectedPermission("");
  };

  const handleRemove = async (permissionId: string) => {
    await removeMutation.mutateAsync({ roleId, permissionId });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Shield className="h-3.5 w-3.5 mr-1.5" />
          Permisiuni
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Permisiuni pentru {roleName}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          {/* Current permissions */}
          <div>
            <p className="text-sm font-medium mb-2">Permisiuni curente</p>
            {rolePermissionEntries.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Nici o permisiune asignată
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {rolePermissionEntries.map((rp) => (
                  <Badge
                    key={rp.permission.name}
                    variant="secondary"
                    className="gap-1 pr-1"
                  >
                    {rp.permission.name}
                    <button
                      className="ml-1 hover:text-destructive text-muted-foreground"
                      onClick={() => handleRemove(rp.permissionId)}
                      disabled={removeMutation.isPending}
                    >
                      ×
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Assign new permission */}
          <div>
            <p className="text-sm font-medium mb-2">Adaugă permisiune</p>
            <div className="flex items-center gap-2">
              <Select
                value={selectedPermission}
                onValueChange={setSelectedPermission}
              >
                <SelectTrigger className="flex-1">
                  <SelectValue placeholder="Selectează permisiune" />
                </SelectTrigger>
                <SelectContent>
                  {availablePermissions.length === 0 ? (
                    <SelectItem value="none" disabled>
                      Nu mai sunt permisiuni disponibile
                    </SelectItem>
                  ) : (
                    availablePermissions.map((perm) => (
                      <SelectItem key={perm.id} value={perm.id}>
                        {perm.name}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
              <Button
                size="sm"
                onClick={handleAssign}
                disabled={!selectedPermission || assignMutation.isPending}
              >
                {assignMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Adaugă"
                )}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
