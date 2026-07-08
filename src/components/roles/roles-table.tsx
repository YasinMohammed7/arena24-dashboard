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
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Trash2, Loader2 } from "lucide-react";
import type { Role } from "@/types/roles";
import RolePermissionsDialog from "./role-permissions-dialog";

interface RolesTableProps {
  roles: Role[];
  onDelete: (id: string) => void;
  isDeleting: boolean;
}

export default function RolesTable({
  roles,
  onDelete,
  isDeleting,
}: RolesTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-[200px]">Nume</TableHead>
          <TableHead>Permisiuni</TableHead>
          <TableHead>Creat la</TableHead>
          <TableHead className="w-[120px] text-right">Acțiuni</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {roles.length === 0 ? (
          <TableRow>
            <TableCell
              colSpan={4}
              className="text-center text-muted-foreground py-8"
            >
              Nu există roluri încă.
            </TableCell>
          </TableRow>
        ) : (
          roles.map((role) => (
            <TableRow key={role.id}>
              <TableCell className="font-medium">{role.name}</TableCell>
              <TableCell>
                <div className="flex flex-wrap gap-1">
                  {role.rolePermissions.length === 0 ? (
                    <span className="text-xs text-muted-foreground">
                      Fără permisiuni
                    </span>
                  ) : (
                    <>
                      {role.rolePermissions.slice(0, 5).map((rp) => (
                        <Badge
                          key={rp.permission.name}
                          variant="outline"
                          className="text-xs"
                        >
                          {rp.permission.name}
                        </Badge>
                      ))}
                      {role.rolePermissions.length > 5 && (
                        <Tooltip>
                          <TooltipTrigger className="text-xs text-muted-foreground self-center underline decoration-dotted cursor-pointer">
                            +{role.rolePermissions.length - 5}
                          </TooltipTrigger>
                          <TooltipContent
                            side="bottom"
                            sideOffset={4}
                            className="max-w-64"
                          >
                            <div className="flex flex-wrap gap-1 max-h-48 overflow-y-auto">
                              {role.rolePermissions.slice(5).map((rp) => (
                                <span
                                  key={rp.permission.name}
                                  className="text-xs px-1.5 py-0.5 rounded border border-background/20"
                                >
                                  {rp.permission.name}
                                </span>
                              ))}
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      )}
                    </>
                  )}
                </div>
              </TableCell>
              <TableCell className="text-sm text-muted-foreground">-</TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-1">
                  <RolePermissionsDialog
                    roleId={role.id}
                    roleName={role.name}
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      if (window.confirm(`Ștergi rolul "${role.name}"?`)) {
                        onDelete(role.id);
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
          ))
        )}
      </TableBody>
    </Table>
  );
}
