import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import type { Permission } from "@/types/permissions";

interface PermissionsTableProps {
  permissions: Permission[];
}

function parsePermissionName(name: string) {
  const [action, ...resourceParts] = name.split(":");
  const resource = resourceParts.join(":");
  return { action, resource };
}

const ACTION_COLORS: Record<string, string> = {
  read: "bg-blue-500/10 text-blue-600 border-blue-500",
  create: "bg-emerald-500/10 text-emerald-600 border-emerald-500",
  update: "bg-amber-500/10 text-amber-700 border-amber-500",
  delete: "bg-rose-500/10 text-rose-600 border-rose-500",
  manage: "bg-purple-500/10 text-purple-600 border-purple-500",
};

export default function PermissionsTable({
  permissions,
}: PermissionsTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-[120px]">Acțiune</TableHead>
          <TableHead>Resursă</TableHead>
          <TableHead>Nume complet</TableHead>
          <TableHead className="w-[110px]">Creat la</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {permissions.length === 0 ? (
          <TableRow>
            <TableCell
              colSpan={4}
              className="text-center text-muted-foreground py-8"
            >
              Nu există permisiuni încă.
            </TableCell>
          </TableRow>
        ) : (
          permissions.map((perm) => {
            const { action, resource } = parsePermissionName(perm.name);
            const colorClass =
              ACTION_COLORS[action] ??
              "bg-gray-500/10 text-gray-600 border-gray-500";

            return (
              <TableRow key={perm.id}>
                <TableCell>
                  <Badge variant="outline" className={`${colorClass}`}>
                    {action}
                  </Badge>
                </TableCell>
                <TableCell className="font-mono text-sm">
                  {resource || "—"}
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {perm.name}
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {new Date(perm.createdAt).toLocaleDateString("ro-RO")}
                </TableCell>
              </TableRow>
            );
          })
        )}
      </TableBody>
    </Table>
  );
}
